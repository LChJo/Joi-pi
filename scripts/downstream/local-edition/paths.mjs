import { closeSync, constants, fstatSync, fsyncSync, lstatSync, openSync, opendirSync, readSync, realpathSync, writeFileSync } from "node:fs";
import { isAbsolute, join, normalize, parse, resolve, sep } from "node:path";

const windows = process.platform === "win32";
const decoder = new TextDecoder("utf-8", { fatal: true });

function safePart(part) {
	return part.length > 0 && part.length <= 255 && part !== "." && part !== ".." &&
		!/[\\/:*?"<>|\p{Cc}\p{Cf}]/u.test(part) && !/[. ]$/.test(part) &&
		!/^(?:con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³]|conin\$|conout\$)(?:\.|$)/i.test(part);
}

function localPath(input) {
	if (input.length > 2048 || !isAbsolute(input) || (windows && !/^[a-z]:[\\/]/i.test(input))) {
		throw new Error("Choose an absolute local path (no UNC or device paths)");
	}
	const root = parse(input).root;
	const parts = input.slice(root.length).split(windows ? /[\\/]/ : /\//);
	if (parts.at(-1) === "") parts.pop();
	if (!parts.every(safePart)) throw new Error("Invalid path component");
	return normalize(input);
}

function samePath(a, b) {
	return windows ? a.toLowerCase() === b.toLowerCase() : a === b;
}

// Each existing ancestor must be a real directory, not a junction or symlink.
function checkedPath(input, kind) {
	const path = localPath(input);
	const root = parse(path).root;
	const parts = path.slice(root.length).split(sep).filter(Boolean);
	let current = root;
	let stat = lstatSync(current);
	if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error("Invalid volume root");
	for (let i = 0; i < parts.length; i++) {
		current = join(current, parts[i]);
		stat = lstatSync(current);
		const file = i === parts.length - 1 && kind === "file";
		if (stat.isSymbolicLink() || (file ? !stat.isFile() || stat.nlink !== 1 : !stat.isDirectory())) {
			throw new Error("Non-regular file, linked file or linked directory rejected");
		}
	}
	if (kind === "file" && !stat.isFile()) throw new Error("Expected a regular file");
	if (!samePath(realpathSync.native(path), resolve(path))) throw new Error("Path redirects or aliases another location");
	return { path, stat };
}

export function checkedDirectory(input) {
	return checkedPath(input, "directory").path;
}

export function childPath(directory, name) {
	if (!safePart(name) || name.startsWith(".")) throw new Error("Invalid file name");
	return join(checkedDirectory(directory), name);
}

// Inspect names only. No recursive walk, and no content read without a selection.
export function listFiles(directory, matches) {
	const root = checkedDirectory(directory);
	const handle = opendirSync(root);
	const names = [];
	try {
		let count = 0;
		for (let entry = handle.readSync(); entry; entry = handle.readSync()) {
			if (++count > 2000) throw new Error("Directory exceeds 2000 entries; choose a smaller folder");
			if (entry.name.startsWith(".") || !safePart(entry.name) || !matches(entry.name) || !entry.isFile()) continue;
			const stat = lstatSync(join(root, entry.name));
			if (stat.isFile() && !stat.isSymbolicLink() && stat.nlink === 1) names.push(entry.name);
		}
	} finally {
		handle.closeSync();
	}
	return names.sort();
}

function sameFile(a, b) {
	return b.isFile() && b.nlink === 1 && a.dev === b.dev && a.ino === b.ino &&
		a.size === b.size && a.mtimeMs === b.mtimeMs && a.ctimeMs === b.ctimeMs;
}

export function readBytes(input, limit) {
	const { path, stat } = checkedPath(input, "file");
	if (stat.size > limit) throw new Error(`File exceeds ${limit} bytes`);
	const fd = openSync(path, constants.O_RDONLY | (windows ? 0 : constants.O_NOFOLLOW));
	try {
		if (!sameFile(stat, fstatSync(fd))) throw new Error("File changed before open");
		const buffer = Buffer.alloc(stat.size + 1);
		let total = 0;
		while (total < buffer.length) {
			const count = readSync(fd, buffer, total, buffer.length - total, null);
			if (!count) break;
			total += count;
		}
		if (total !== stat.size || !sameFile(stat, fstatSync(fd)) || !sameFile(stat, checkedPath(path, "file").stat)) {
			throw new Error("File changed while reading");
		}
		return { bytes: buffer.subarray(0, total), modified: new Date(stat.mtimeMs).toISOString() };
	} finally {
		closeSync(fd);
	}
}

export function decodeUtf8(bytes) {
	return decoder.decode(bytes);
}

// Exclusive creation is the commit point. No existing file is ever replaced.
export function writeNew(directory, name, bytes) {
	const path = childPath(directory, name);
	const fd = openSync(path, "wx", 0o600);
	try {
		writeFileSync(fd, bytes);
		fsyncSync(fd);
	} finally {
		closeSync(fd);
	}
	return path;
}
