// Synchronize from a reviewed checkout only on request. All other operations use the tracked package.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const archive = join(here, "harnessl3.tgz");
const manifestFile = join(here, "package.json");
const json = file => JSON.parse(readFileSync(file, "utf8"));
const hash = file => createHash("sha256").update(readFileSync(file)).digest("hex");

function verify(root, joi) {
	const manifest = json(join(root, "package.json"));
	const info = json(join(root, "build/build-info.json"));
	assert.equal(manifest.name, "harnessl3");
	assert.equal(manifest.version, joi.dependencies.harnessl3);
	assert.equal(info.packageVersion, manifest.version);
	assert.match(joi.joiHarnessCommit, /^[0-9a-f]{40}$/);
	assert.equal(info.sourceCommit, joi.joiHarnessCommit);
	assert.equal(info.sourceDirty, false);
	assert.equal(info.lockHash, hash(join(root, "package-lock.json")));
	const fingerprint = createHash("sha256");
	for (const directory of ["cli", "core", "service"]) {
		const files = readdirSync(join(root, "build", directory)).filter(file => file.endsWith(".js")).sort();
		assert(files.length);
		for (const file of files) {
			fingerprint.update(directory + "/" + file + "\0");
			fingerprint.update(readFileSync(join(root, "build", directory, file)));
			fingerprint.update("\0");
		}
	}
	assert.equal(info.runtimeHash, fingerprint.digest("hex"));
	assert(existsSync(join(root, "bin/harnessl3.mjs")) && existsSync(join(root, "build/web/index.html")));
	return info;
}

export function extractHarness(destination, joi = json(manifestFile), file = archive) {
	const bytes = readFileSync(file);
	assert.equal(createHash("sha256").update(bytes).digest("hex"), joi.joiHarnessSha256, "HarnessL3 archive checksum mismatch");
	assert(!existsSync(destination), "Use a fresh HarnessL3 destination");
	mkdirSync(destination, { recursive: true });
	execFileSync("tar", ["-xzf", "-", "--strip-components=1"], { cwd: destination, input: bytes });
	return verify(destination, joi);
}

function sync(scratch) {
	const source = resolve(process.env.JOI_HARNESS_SOURCE ?? join(here, "../../../../HarnessL3"));
	const git = (...args) => execFileSync("git", args, { cwd: source, encoding: "utf8" }).trim();
	const cleanHead = () => {
		assert.equal(git("status", "--porcelain", "--untracked-files=normal"), "", "Commit HarnessL3 changes before synchronization");
		return git("rev-parse", "HEAD");
	};
	const commit = cleanHead();
	const manifest = json(join(source, "package.json"));
	assert.equal(manifest.name, "harnessl3");
	assert.match(manifest.version, /^\d+\.\d+\.\d+(?:-[\w.-]+)?$/);
	const joi = json(manifestFile);
	joi.joiHarnessCommit = commit;
	joi.dependencies.harnessl3 = manifest.version;
	execFileSync(process.execPath, [process.env.npm_execpath, "run", "build"], { cwd: source, stdio: "inherit" });
	verify(source, joi);
	const stage = join(scratch, "package");
	mkdirSync(stage);
	for (const item of [...manifest.files, "package.json", "package-lock.json"]) {
		assert(/^[\w./-]+$/.test(item) && !item.startsWith("/") && !item.split("/").includes(".."));
		cpSync(join(source, item), join(stage, item), { recursive: true });
	}
	// Ignored files inside skills or obsolete compiler output are not part of a clean commit.
	const tracked = new Set(git("ls-files", "-z").split("\0"));
	for (const entry of readdirSync(stage, { recursive: true, withFileTypes: true })) {
		assert(entry.isFile() || entry.isDirectory(), "HarnessL3 package must contain only regular files and directories");
		if (entry.isDirectory()) continue;
		const file = relative(stage, join(entry.parentPath, entry.name)).split(sep).join("/");
		if (file === "build/build-info.json" || file.startsWith("build/web/")) continue;
		const sourceFile = file.replace(/^build\/(cli|core|service)\/(.+)\.(?:d\.ts|js)$/, "$1/$2.ts");
		assert(tracked.has(sourceFile), "Unexpected package file " + file);
	}
	assert.equal(cleanHead(), commit, "HarnessL3 HEAD changed during build");
	const temp = archive + "." + randomUUID();
	try {
		execFileSync("tar", ["-czf", temp, "package"], { cwd: scratch });
		joi.joiHarnessSha256 = hash(temp);
		const info = extractHarness(join(scratch, "readback"), joi, temp);
		const old = json(manifestFile);
		if (old.joiHarnessCommit === commit && existsSync(archive) && old.joiHarnessSha256 === hash(archive)) {
			const prior = extractHarness(join(scratch, "prior"), old);
			assert.equal(prior.runtimeHash, info.runtimeHash, "Same commit produced a different runtime");
			return prior;
		}
		const updated = readFileSync(manifestFile, "utf8")
			.replace(/"joiHarnessCommit": "[^"]+",(?:\s*"joiHarnessSha256": "[^"]+",)?/, '"joiHarnessCommit": "' + commit + '",\n\t"joiHarnessSha256": "' + joi.joiHarnessSha256 + '",')
			.replace(/"harnessl3": "[^"]+"/, '"harnessl3": "' + manifest.version + '"');
		assert.deepEqual(JSON.parse(updated), joi);
		const next = manifestFile + "." + randomUUID();
		try {
			writeFileSync(next, updated);
			renameSync(temp, archive);
			renameSync(next, manifestFile);
		} finally {
			rmSync(next, { force: true });
		}
		return info;
	} finally {
		rmSync(temp, { force: true });
	}
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const action = process.argv[2];
	assert(["check", "sync"].includes(action), "Use npm run harness:check or npm run harness:sync");
	const scratch = mkdtempSync(join(tmpdir(), "joi-harness-"));
	try {
		const info = action === "sync" ? sync(scratch) : extractHarness(join(scratch, "check"));
		console.log({ archive, sha256: hash(archive), ...info });
	} finally {
		rmSync(scratch, { recursive: true, force: true, maxRetries: 3 });
	}
}
