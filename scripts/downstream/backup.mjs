// Offline, three-layer backup and verified restore. Callers must hold all writers stopped.
import { createHash } from "node:crypto";
import { constants, createReadStream } from "node:fs";
import {
	copyFile,
	lstat,
	mkdir,
	open,
	readdir,
	readFile,
	readlink,
	realpath,
	symlink,
	writeFile,
} from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual, parseArgs } from "node:util";

const layerNames = ["sessions", ".harness", "l3"];
const manifestName = "manifest.json";
const receiptName = "restore-receipt.json";
const excludedMachineFiles = new Set(["service.log", "web-access.json"]);
const blockedMachineFiles = new Set(["service.lock", "service.json", "migration-state.json", ".skills.seed-lock"]);
const uuid = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const seedEntity = new RegExp(`^\\.skills-library-${uuid}$`, "i");
const worktreeStorage = new RegExp(`^worktrees/${uuid}/(current-state\\.(?:format|sqlite)|index\\.sqlite)$`, "i");
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

function fail(message) {
	throw new Error(message);
}

async function statIfPresent(file) {
	try {
		return await lstat(file);
	} catch (error) {
		if (error.code === "ENOENT") return undefined;
		throw error;
	}
}

function within(parent, child) {
	const relative = path.relative(parent, child);
	return relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

async function canonicalBoundary(boundary) {
	if (!boundary) fail("An explicit boundary directory is required");
	const root = path.resolve(boundary);
	if (!(await lstat(root)).isDirectory() || path.relative(root, await realpath(root)) !== "") {
		fail("Boundary must be a canonical, ordinary directory");
	}
	return root;
}

// Validate each parent before inspecting children; never traverse a root alias or junction.
async function checkedRoot(boundary, requested, kind) {
	if (!requested) fail("An explicit layer or destination path is required");
	const root = path.resolve(boundary, requested);
	const relative = path.relative(boundary, root);
	if (!relative || !within(boundary, root)) fail("Path must be strictly inside the boundary");
	const parts = relative.split(path.sep);
	let current = boundary;
	for (const [index, part] of parts.entries()) {
		validateName(part);
		current = path.join(current, part);
		const info = await statIfPresent(current);
		if (kind === "new" && index === parts.length - 1) {
			if (info) fail("Destination already exists; overwrite is not supported");
		} else if (
			!info?.isDirectory() ||
			info.isSymbolicLink() ||
			path.relative(current, await realpath(current)) !== ""
		) {
			fail("Root and its parents must be existing ordinary directories");
		}
	}
	return root;
}

function requireDisjoint(roots) {
	for (const [index, root] of roots.entries()) {
		for (const other of roots.slice(index + 1)) {
			if (within(root, other) || within(other, root)) fail("Layer and destination roots must be disjoint");
		}
	}
}

function validateName(name) {
	// Use portable names even on POSIX, so alternate streams and device aliases cannot enter a Windows restore.
	if (
		/[<>:"/\\|?*\u0000-\u001f]/u.test(name) ||
		/[. ]$/.test(name) ||
		/^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(name)
	)
		fail("Non-portable path component");
	if (
		/^(?:\.git|node_modules|\.npmrc|\.ssh|\.aws|\.gnupg|auth\.json)$|^(?:\.env|credentials)(?:\.|$)/i.test(name) ||
		/(?:^|[._ -])(?:api[ _-]?key|secret|token|password|credential|private[ _-]?key)(?:[._ -]|$)/i.test(name) ||
		/\.(?:pem|key|pfx|p12)$/i.test(name)
	)
		fail("Credential-like or out-of-scope path component");
}

async function fileFingerprint(file) {
	const hash = createHash("sha256");
	let bytes = 0;
	for await (const chunk of createReadStream(file)) {
		hash.update(chunk);
		bytes += chunk.length;
	}
	return { bytes, sha256: hash.digest("hex") };
}

async function scanLayer(root, name, mode) {
	const entries = [];
	if (name === "l3") {
		for (const blocked of blockedMachineFiles) {
			if (await statIfPresent(path.join(root, blocked))) fail("L3 is not quiescent or has an unpublished operation");
		}
		const registry = await statIfPresent(path.join(root, "registry.json"));
		if (!registry?.isFile() || registry.nlink !== 1) fail("L3 registry is required and must be an ordinary file");
	}
	async function walk(prefix = "") {
		const directory = path.join(root, prefix);
		const names = (await readdir(directory)).sort();
		const folded = new Set();
		for (const basename of names) {
			const lower = basename.toLowerCase();
			if (folded.has(lower)) fail("Case-colliding paths are not portable");
			folded.add(lower);
			validateName(basename);
			const relative = prefix ? `${prefix}/${basename}` : basename;
			const file = path.join(root, relative);
			if (name === "l3") {
				if (excludedMachineFiles.has(lower)) {
					if (prefix) fail("Unexpected service metadata location");
					if (mode !== "source") fail("Service metadata must not appear in a backup");
					continue; // Never open the web signing key or operational log.
				}
				if (blockedMachineFiles.has(lower) || /\.sqlite-(?:wal|shm|journal)$/i.test(basename)) {
					fail("L3 is not quiescent or has an unpublished operation");
				}
			} else if (excludedMachineFiles.has(lower) || blockedMachineFiles.has(lower)) {
				fail("Service metadata belongs outside session and knowledge layers");
			}
			const info = await lstat(file);
			if (info.isSymbolicLink()) {
				// The pinned L3 seeder publishes only this internal directory link. Never follow other links.
				if (name !== "l3" || relative !== "skills") fail("Unexpected symbolic link");
				const target = path.resolve(path.dirname(file), await readlink(file));
				const mapped = path.relative(root, target);
				if (!seedEntity.test(mapped) || !(await statIfPresent(target))?.isDirectory())
					fail("Skills link must target a local seed entity");
				entries.push({ path: relative, kind: "link", target: mapped });
			} else if (info.isDirectory()) {
				if (path.relative(file, await realpath(file)) !== "") fail("Unexpected directory alias");
				entries.push({ path: relative, kind: "directory" });
				await walk(relative);
			} else {
				if (!info.isFile() || info.nlink !== 1 || path.relative(file, await realpath(file)) !== "")
					fail("Only ordinary, single-link files can be backed up");
				if (name === "sessions" && !basename.endsWith(".jsonl"))
					fail("Pi session roots may contain only JSONL files");
				const fingerprint = await fileFingerprint(file);
				const after = await lstat(file);
				if (
					after.ino !== info.ino ||
					after.dev !== info.dev ||
					after.size !== fingerprint.bytes ||
					after.mtimeMs !== info.mtimeMs ||
					after.ctimeMs !== info.ctimeMs
				) {
					fail("Source changed during fingerprinting");
				}
				entries.push({ path: relative, kind: "file", ...fingerprint });
			}
		}
	}
	await walk();
	return { name, entries, sha256: sha256(JSON.stringify(entries)) };
}

async function requireSQLite(root, entry) {
	const file = await open(path.join(root, entry), "r");
	try {
		const header = Buffer.alloc(16);
		await file.read(header, 0, header.length, 0);
		if (!header.equals(Buffer.from("SQLite format 3\0"))) fail("Invalid authoritative SQLite header");
	} finally {
		await file.close();
	}
}

async function storageDescription(root, layer) {
	const files = new Set();
	for (const entry of layer.entries) {
		const basename = path.posix.basename(entry.path);
		if (
			basename === entry.path &&
			/^(?:registry\.json|runtime-format\.json|runtime-archive\.sqlite)$/i.test(basename)
		) {
			if (entry.kind !== "file" || basename !== basename.toLowerCase()) fail("Invalid machine storage path");
		}
		if (/^(?:current-state\.(?:format|sqlite)|index\.sqlite)$/i.test(basename)) {
			if (entry.kind !== "file" || !worktreeStorage.test(entry.path) || basename !== basename.toLowerCase())
				fail("Invalid worktree storage path");
		}
		if (entry.kind === "file") files.add(entry.path);
	}
	if (!files.has("registry.json")) fail("L3 registry is required");
	const registry = JSON.parse(await readFile(path.join(root, "registry.json"), "utf8"));
	if (!Array.isArray(registry.projects) || !Array.isArray(registry.worktrees)) fail("Invalid L3 registry");
	const packed = files.has("runtime-format.json");
	const archive = [];
	if (packed) {
		const marker = JSON.parse(await readFile(path.join(root, "runtime-format.json"), "utf8"));
		if (
			registry.schemaVersion !== 2 ||
			!isDeepStrictEqual(marker, { schemaVersion: 1, format: "packed-sqlite/1" }) ||
			!files.has("runtime-archive.sqlite")
		) {
			fail("Packed marker, registry and archive must agree");
		}
		await requireSQLite(root, "runtime-archive.sqlite");
		archive.push("runtime-archive.sqlite");
	} else {
		if (registry.schemaVersion !== 1 || files.has("runtime-archive.sqlite"))
			fail("Unknown or unpublished L3 archive format");
		for (const file of files) {
			if (/^worktrees\/[^/]+\/(?:journal\.jsonl$|snapshots\/|skill-blobs\/)/.test(file)) archive.push(file);
		}
	}
	const currentState = [];
	const derivedIndex = [];
	for (const file of files) {
		const match = worktreeStorage.exec(file);
		if (!match) continue;
		if (match[1] === "index.sqlite") derivedIndex.push(file);
		else if (match[1] === "current-state.format") {
			const database = file.replace(/\.format$/, ".sqlite");
			if (!files.has(database) || (await readFile(path.join(root, file), "utf8")) !== "harnessl3-current-state/1\n")
				fail("Current-state marker requires its database");
			await requireSQLite(root, database);
			currentState.push(file, database);
		} else if (!files.has(file.replace(/\.sqlite$/, ".format"))) fail("Current-state database requires its marker");
	}
	return { format: packed ? "packed-sqlite/1" : "loose/1", archive, currentState, derivedIndex };
}

async function inventory(roots, mode) {
	const layers = [];
	for (const [index, name] of layerNames.entries()) layers.push(await scanLayer(roots[index], name, mode));
	return { schemaVersion: 1, layers, l3Storage: await storageDescription(roots[2], layers[2]) };
}

function requireEqual(actual, expected) {
	if (!isDeepStrictEqual(actual, expected)) fail("Backup integrity or source stability check failed");
}

async function copyLayers(source, target, manifest) {
	for (const [index, layer] of manifest.layers.entries()) {
		await mkdir(target[index], { mode: 0o700 });
		for (const entry of layer.entries) {
			const destination = path.join(target[index], entry.path);
			if (entry.kind === "directory") await mkdir(destination, { mode: 0o700 });
			else if (entry.kind === "file")
				await copyFile(path.join(source[index], entry.path), destination, constants.COPYFILE_EXCL);
		}
		// Create links only after copying their ordinary directory targets.
		for (const entry of layer.entries) {
			if (entry.kind !== "link") continue;
			await symlink(
				process.platform === "win32" ? path.join(target[index], entry.target) : entry.target,
				path.join(target[index], entry.path),
				process.platform === "win32" ? "junction" : "dir",
			);
		}
	}
}

function layerRoots(folder) {
	return layerNames.map((name) => path.join(folder, name));
}

/** Create a non-overwriting backup; publish its manifest only after all three layers match. */
export async function createBackup({ boundary, sessions, knowledge, machine, to, quiesced }) {
	if (quiesced !== true) fail("Stop Pi, L3 and project writers and explicitly confirm quiescence");
	const base = await canonicalBoundary(boundary);
	const source = [];
	for (const requested of [sessions, knowledge, machine]) source.push(await checkedRoot(base, requested, "existing"));
	if (path.basename(source[0]) !== "sessions" || path.basename(source[1]) !== ".harness")
		fail("Specify the sessions and .harness directories, not their parent roots");
	const destination = await checkedRoot(base, to, "new");
	requireDisjoint([...source, destination]);
	const manifest = await inventory(source, "source");
	await mkdir(destination, { mode: 0o700 });
	const target = layerRoots(destination);
	await copyLayers(source, target, manifest);
	requireEqual(await inventory(source, "source"), manifest);
	requireEqual(await inventory(target, "snapshot"), manifest);
	const bytes = `${JSON.stringify(manifest, null, 2)}\n`;
	await writeFile(path.join(destination, manifestName), bytes, { mode: 0o600, flag: "wx" });
	return { destination, manifestSha256: sha256(bytes), manifest };
}

/** Verify a sealed backup against its separately retained manifest digest and an actual tree scan. */
export async function verifyBackup({ boundary, from, manifestSha256 }) {
	const base = await canonicalBoundary(boundary);
	const source = await checkedRoot(base, from, "existing");
	if (typeof manifestSha256 !== "string" || !/^[a-f0-9]{64}$/.test(manifestSha256))
		fail("A pinned manifest SHA-256 is required");
	requireEqual((await readdir(source)).sort(), [...layerNames, manifestName].sort());
	const manifestFile = path.join(source, manifestName);
	const info = await lstat(manifestFile);
	if (!info.isFile() || info.nlink !== 1 || path.relative(manifestFile, await realpath(manifestFile)) !== "")
		fail("Manifest must be an ordinary file");
	const bytes = await readFile(manifestFile);
	if (sha256(bytes) !== manifestSha256) fail("Manifest SHA-256 mismatch");
	for (const root of layerRoots(source)) await checkedRoot(base, root, "existing");
	// Never use manifest-supplied paths for IO. Compare against a freshly scanned local tree.
	const actual = await inventory(layerRoots(source), "snapshot");
	requireEqual(actual, JSON.parse(bytes.toString("utf8")));
	return { source, manifestSha256, manifest: actual };
}

/** Restore into a brand-new root, leaving the backup and all original roots untouched. */
export async function restoreBackup({ boundary, from, to, manifestSha256 }) {
	const base = await canonicalBoundary(boundary);
	const source = await checkedRoot(base, from, "existing");
	const destination = await checkedRoot(base, to, "new");
	requireDisjoint([source, destination]);
	const { manifest } = await verifyBackup({ boundary: base, from: source, manifestSha256 });
	await mkdir(destination, { mode: 0o700 });
	await copyLayers(layerRoots(source), layerRoots(destination), manifest);
	requireEqual(await inventory(layerRoots(destination), "snapshot"), manifest);
	await verifyBackup({ boundary: base, from: source, manifestSha256 });
	const receipt = {
		schemaVersion: 1,
		manifestSha256,
		layers: manifest.layers.map(({ name, sha256 }) => ({ name, sha256 })),
	};
	await writeFile(path.join(destination, receiptName), `${JSON.stringify(receipt, null, 2)}\n`, {
		mode: 0o600,
		flag: "wx",
	});
	return { destination, manifest, receipt };
}

/** B-37 hook: do not start an upgrade/rollback action until its offline backup is verified. */
export async function backupBeforeChange(options, action) {
	const backup = await createBackup(options);
	await verifyBackup({ boundary: options.boundary, from: backup.destination, manifestSha256: backup.manifestSha256 });
	return action(backup);
}

async function main(args) {
	const [command, ...rest] = args;
	const usage =
		"Usage: backup --boundary DIR --sessions DIR --knowledge DIR --machine DIR --to NEW --quiesced | verify --boundary DIR --from BACKUP --sha256 HASH | restore --boundary DIR --from BACKUP --to NEW --sha256 HASH";
	const stringOption = { type: "string" };
	const common = { boundary: stringOption };
	const options =
		command === "backup"
			? {
					...common,
					sessions: stringOption,
					knowledge: stringOption,
					machine: stringOption,
					to: stringOption,
					quiesced: { type: "boolean" },
				}
			: command === "verify"
				? { ...common, from: stringOption, sha256: stringOption }
				: command === "restore"
					? { ...common, from: stringOption, to: stringOption, sha256: stringOption }
					: undefined;
	if (!options) fail(usage);
	const { values } = parseArgs({ args: rest, options });
	const result =
		command === "backup"
			? await createBackup(values)
			: command === "verify"
				? await verifyBackup({ ...values, manifestSha256: values.sha256 })
				: await restoreBackup({ ...values, manifestSha256: values.sha256 });
	console.log(JSON.stringify(result, null, 2));
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
	try {
		await main(process.argv.slice(2));
	} catch (error) {
		console.error(`Backup operation failed: ${error.message}`);
		process.exitCode = 1;
	}
}
