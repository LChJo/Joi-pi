// B-23 backup contract tests. Every input is created below this work's evidence root.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { link, lstat, mkdir, mkdtemp, readdir, readFile, realpath, rm, symlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { backupBeforeChange, createBackup, restoreBackup, verifyBackup } from "./backup.mjs";

const evidence = path.resolve(import.meta.dirname, "../../.artifacts/b23/unit");
const id = "a1111111-1111-1111-1111-111111111111";
const seed = `.skills-library-${id}`;
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function directoryLink(target, destination) {
	await symlink(target, destination, process.platform === "win32" ? "junction" : "dir");
}

function sqlite(file) {
	const db = new DatabaseSync(file);
	try {
		db.exec("CREATE TABLE fixture (value TEXT); INSERT INTO fixture VALUES ('synthetic');");
	} finally {
		db.close();
	}
}

async function fixture(t) {
	await mkdir(evidence, { recursive: true });
	const boundary = await realpath(await mkdtemp(path.join(evidence, "case-")));
	t.after(() => rm(boundary, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }));
	const sessions = path.join(boundary, "pi", "sessions");
	const knowledge = path.join(boundary, "project", ".harness");
	const machine = path.join(boundary, "machine");
	const worktree = path.join(machine, "worktrees", id);
	await Promise.all([
		mkdir(path.join(sessions, "--synthetic--"), { recursive: true }),
		mkdir(path.join(knowledge, "model", "empty"), { recursive: true }),
		mkdir(worktree, { recursive: true }),
		mkdir(path.join(machine, seed), { recursive: true }),
	]);
	await writeFile(
		path.join(sessions, "--synthetic--", "branch.jsonl"),
		'{"type":"session","version":3}\r\n{"type":"custom","id":"1","parentId":null}\r\n',
	);
	await writeFile(path.join(knowledge, "model", "main.c4"), "// synthetic model\n");
	await writeFile(path.join(machine, "registry.json"), '{"schemaVersion":2,"projects":[],"worktrees":[]}\n');
	await writeFile(path.join(machine, "runtime-format.json"), '{"schemaVersion":1,"format":"packed-sqlite/1"}\n');
	sqlite(path.join(machine, "runtime-archive.sqlite"));
	sqlite(path.join(worktree, "current-state.sqlite"));
	await writeFile(path.join(worktree, "current-state.format"), "harnessl3-current-state/1\n");
	sqlite(path.join(worktree, "index.sqlite"));
	await writeFile(path.join(machine, seed, "SKILL.md"), "synthetic skill\n");
	await directoryLink(path.join(machine, seed), path.join(machine, "skills"));
	await writeFile(path.join(machine, "web-access.json"), "synthetic excluded metadata\n");
	await writeFile(path.join(machine, "service.log"), "synthetic excluded log\n");
	const options = { boundary, sessions, knowledge, machine, to: "backup", quiesced: true };
	return {
		...options,
		options,
		worktree,
		backup: path.join(boundary, "backup"),
		restored: path.join(boundary, "restored"),
	};
}

async function absent(file) {
	await assert.rejects(lstat(file), { code: "ENOENT" });
}

function restoreOptions(f, backup) {
	return { boundary: f.boundary, from: backup.destination, to: f.restored, manifestSha256: backup.manifestSha256 };
}

test("packed backup restores all three byte trees, empty directories, and remaps the internal skill link", async (t) => {
	const f = await fixture(t);
	const backup = await createBackup(f.options);
	const restored = await restoreBackup(restoreOptions(f, backup));
	assert.deepEqual(restored.manifest, backup.manifest);
	assert.deepEqual(
		(await verifyBackup({ boundary: f.boundary, from: f.backup, manifestSha256: backup.manifestSha256 })).manifest,
		backup.manifest,
	);
	assert.equal(hash(await readFile(path.join(f.backup, "manifest.json"))), backup.manifestSha256);
	assert.equal(backup.manifest.layers.length, 3);
	assert.equal(backup.manifest.l3Storage.format, "packed-sqlite/1");
	assert.deepEqual(backup.manifest.l3Storage.archive, ["runtime-archive.sqlite"]);
	assert.equal(backup.manifest.l3Storage.currentState.length, 2);
	assert.equal(backup.manifest.l3Storage.derivedIndex.length, 1);
	assert.equal(await realpath(path.join(f.restored, "l3", "skills")), path.join(f.restored, "l3", seed));
	assert.deepEqual(await readdir(path.join(f.restored, ".harness", "model", "empty")), []);
	for (const name of ["service.log", "web-access.json"]) {
		await absent(path.join(f.restored, "l3", name));
		await absent(path.join(f.backup, "l3", name));
		assert.ok((await lstat(path.join(f.machine, name))).isFile());
	}
	const receipt = JSON.parse(await readFile(path.join(f.restored, "restore-receipt.json"), "utf8"));
	assert.equal(receipt.manifestSha256, backup.manifestSha256);
	assert.deepEqual(
		receipt.layers,
		backup.manifest.layers.map(({ name, sha256 }) => ({ name, sha256 })),
	);
});

test("legacy loose journal and captured bodies are copied without converting the registry", async (t) => {
	const f = await fixture(t);
	await rm(path.join(f.machine, "runtime-format.json"));
	await rm(path.join(f.machine, "runtime-archive.sqlite"));
	await writeFile(path.join(f.machine, "registry.json"), '{"schemaVersion":1,"projects":[],"worktrees":[]}\n');
	await mkdir(path.join(f.worktree, "snapshots"));
	await writeFile(path.join(f.worktree, "journal.jsonl"), '{"fixture":true}\n');
	await writeFile(path.join(f.worktree, "snapshots", "body.json"), '{"fixture":true}\n');
	const backup = await createBackup(f.options);
	assert.equal(backup.manifest.l3Storage.format, "loose/1");
	assert.equal(backup.manifest.l3Storage.archive.length, 2);
	await restoreBackup(restoreOptions(f, backup));
	await absent(path.join(f.restored, "l3", "runtime-format.json"));
	assert.equal(JSON.parse(await readFile(path.join(f.restored, "l3", "registry.json"), "utf8")).schemaVersion, 1);
});

test("quiescence is explicitly required and the before-change hook runs only after a verified backup", async (t) => {
	const f = await fixture(t);
	let called = 0;
	const action = async (backup) => {
		called++;
		await verifyBackup({ boundary: f.boundary, from: backup.destination, manifestSha256: backup.manifestSha256 });
		return "action completed";
	};
	await assert.rejects(backupBeforeChange({ ...f.options, quiesced: false }, action), /quiescence/);
	assert.equal(called, 0);
	await absent(f.backup);
	assert.equal(await backupBeforeChange(f.options, action), "action completed");
	assert.equal(called, 1);
	await assert.rejects(backupBeforeChange(f.options, action), /already exists/);
	assert.equal(called, 1);
});

test("backup and restore refuse existing or overlapping destinations, including empty directories", async (t) => {
	const f = await fixture(t);
	await assert.rejects(createBackup({ ...f.options, to: path.join(f.machine, "nested") }), /disjoint/);
	await assert.rejects(createBackup({ ...f.options, machine: path.dirname(f.sessions) }), /disjoint/);
	await mkdir(f.restored);
	await assert.rejects(createBackup({ ...f.options, to: f.restored }), /already exists/);
	const backup = await createBackup(f.options);
	await assert.rejects(restoreBackup(restoreOptions(f, backup)), /already exists/);
	await assert.rejects(restoreBackup({ ...restoreOptions(f, backup), to: path.join(f.backup, "nested") }), /disjoint/);
	assert.deepEqual(await readdir(f.restored), []);
});

test("boundary escape, same-root input, and aliases of source or destination parents are rejected", async (t) => {
	const f = await fixture(t);
	await assert.rejects(createBackup({ ...f.options, to: "../outside" }), /inside the boundary/);
	await assert.rejects(createBackup({ ...f.options, machine: f.boundary }), /inside the boundary/);
	const alias = path.join(f.boundary, "alias");
	await directoryLink(path.dirname(f.sessions), alias);
	await assert.rejects(createBackup({ ...f.options, sessions: path.join(alias, "sessions") }), /ordinary directories/);
	await assert.rejects(createBackup({ ...f.options, to: path.join(alias, "target") }), /ordinary directories/);
	await assert.rejects(createBackup({ ...f.options, boundary: alias }), /canonical/);
	await absent(f.backup);
});

test("wrong source roots and non-session files cannot accidentally back up a Pi agent root", async (t) => {
	const f = await fixture(t);
	await assert.rejects(createBackup({ ...f.options, sessions: path.dirname(f.sessions) }), /sessions and .harness/);
	await writeFile(path.join(f.sessions, "settings.json"), "{}");
	await assert.rejects(createBackup(f.options), /only JSONL/);
	await absent(f.backup);
});

test("credential-like files and misplaced service metadata are rejected before payload copying", async (t) => {
	const f = await fixture(t);
	const candidate = path.join(f.knowledge, "provider-token.txt");
	await writeFile(candidate, "synthetic marker");
	await assert.rejects(createBackup(f.options), /Credential-like/);
	await rm(candidate);
	await writeFile(path.join(f.knowledge, "web-access.json"), "synthetic marker");
	await assert.rejects(createBackup(f.options), /Service metadata belongs outside/);
	await absent(f.backup);
});

test("missing derived index is acceptable without deleting or synthesizing authoritative state", async (t) => {
	const f = await fixture(t);
	await rm(path.join(f.worktree, "index.sqlite"));
	const backup = await createBackup(f.options);
	assert.deepEqual(backup.manifest.l3Storage.derivedIndex, []);
	assert.equal(backup.manifest.l3Storage.currentState.length, 2);
	await restoreBackup(restoreOptions(f, backup));
	await absent(path.join(f.restored, "l3", "worktrees", id, "index.sqlite"));
});

test("hard links, external skill links and unexpected internal links are refused", async (t) => {
	const f = await fixture(t);
	const extra = path.join(f.knowledge, "duplicate.c4");
	await link(path.join(f.knowledge, "model", "main.c4"), extra);
	await assert.rejects(createBackup(f.options), /single-link/);
	await rm(extra);
	const external = path.join(f.boundary, seed);
	await mkdir(external);
	await rm(path.join(f.machine, "skills"));
	await directoryLink(external, path.join(f.machine, "skills"));
	await assert.rejects(createBackup(f.options), /local seed entity/);
	await rm(path.join(f.machine, "skills"));
	await directoryLink(path.join(f.machine, seed), path.join(f.machine, "skills"));
	const alias = path.join(f.machine, "other");
	await directoryLink(path.join(f.machine, seed), alias);
	await assert.rejects(createBackup(f.options), /Unexpected symbolic link/);
	await absent(f.backup);
});

for (const file of [
	"service.lock",
	"service.json",
	"migration-state.json",
	".skills.seed-lock",
	"runtime-archive.sqlite-wal",
	"runtime-archive.sqlite-shm",
	"runtime-archive.sqlite-journal",
]) {
	test(`refuse non-quiescent state: ${file}`, async (t) => {
		const f = await fixture(t);
		await writeFile(path.join(f.machine, file), "synthetic lock or sidecar");
		await assert.rejects(createBackup(f.options), /not quiescent/);
		await absent(f.backup);
	});
}

test("packed marker missing archive and missing marker with packed registry both fail closed", async (t) => {
	const f = await fixture(t);
	await rm(path.join(f.machine, "runtime-archive.sqlite"));
	await assert.rejects(createBackup(f.options), /marker, registry and archive/);
	await rm(path.join(f.machine, "runtime-format.json"));
	await assert.rejects(createBackup(f.options), /Unknown or unpublished/);
	await absent(f.backup);
});

test("current-state marker requires actual database, and a database requires a marker", async (t) => {
	const f = await fixture(t);
	await rm(path.join(f.worktree, "current-state.sqlite"));
	await assert.rejects(createBackup(f.options), /marker requires its database/);
	await absent(path.join(f.worktree, "current-state.sqlite"));
	sqlite(path.join(f.worktree, "current-state.sqlite"));
	await rm(path.join(f.worktree, "current-state.format"));
	await assert.rejects(createBackup(f.options), /database requires its marker/);
	await absent(f.backup);
});

test("invalid authoritative SQLite header and unknown format are rejected", async (t) => {
	const f = await fixture(t);
	await writeFile(path.join(f.machine, "runtime-archive.sqlite"), "not sqlite");
	await assert.rejects(createBackup(f.options), /Invalid authoritative SQLite header/);
	await writeFile(path.join(f.machine, "runtime-format.json"), '{"schemaVersion":9,"format":"unknown"}');
	await assert.rejects(createBackup(f.options), /marker, registry and archive/);
	await absent(f.backup);
});

test("wrong machine root and marker directory are rejected", async (t) => {
	const f = await fixture(t);
	await mkdir(path.join(f.boundary, "not-machine"));
	await assert.rejects(createBackup({ ...f.options, machine: "not-machine" }), /registry is required/);
	await rm(path.join(f.machine, "runtime-format.json"));
	await mkdir(path.join(f.machine, "runtime-format.json"));
	await assert.rejects(createBackup(f.options), /Invalid machine storage path/);
	await absent(f.backup);
});

test("unsealed or incomplete backups cannot be restored", async (t) => {
	const f = await fixture(t);
	const backup = await createBackup(f.options);
	await rm(path.join(f.backup, "manifest.json"));
	await assert.rejects(restoreBackup(restoreOptions(f, backup)), /integrity/);
	await absent(f.restored);
	await writeFile(path.join(f.backup, "manifest.json"), `${JSON.stringify(backup.manifest, null, 2)}\n`);
	await rm(path.join(f.backup, "sessions"), { recursive: true });
	await assert.rejects(restoreBackup(restoreOptions(f, backup)), /integrity/);
	await absent(f.restored);
});

test("an incorrect manifest pin or a changed manifest is rejected before creating the restore root", async (t) => {
	const f = await fixture(t);
	const backup = await createBackup(f.options);
	await assert.rejects(
		restoreBackup({ ...restoreOptions(f, backup), manifestSha256: "0".repeat(64) }),
		/SHA-256 mismatch/,
	);
	const manifest = path.join(f.backup, "manifest.json");
	await writeFile(manifest, Buffer.concat([await readFile(manifest), Buffer.from("\n")]));
	await assert.rejects(restoreBackup(restoreOptions(f, backup)), /SHA-256 mismatch/);
	await absent(f.restored);
});

test("same-sized changes, missing files, and unexpected files invalidate the stored inventory", async (t) => {
	const f = await fixture(t);
	const backup = await createBackup(f.options);
	const file = path.join(f.backup, ".harness", "model", "main.c4");
	const before = await readFile(file);
	await writeFile(file, Buffer.alloc(before.length, 120));
	await assert.rejects(restoreBackup(restoreOptions(f, backup)), /integrity/);
	await rm(file);
	await assert.rejects(restoreBackup(restoreOptions(f, backup)), /integrity/);
	await writeFile(file, before);
	await writeFile(path.join(f.backup, ".harness", "extra.json"), "{}");
	await assert.rejects(restoreBackup(restoreOptions(f, backup)), /integrity/);
	await absent(f.restored);
});

test("a repinned malicious manifest path is compared as data and cannot select an output path", async (t) => {
	const f = await fixture(t);
	const backup = await createBackup(f.options);
	backup.manifest.layers[0].entries[0].path = "../../outside";
	const bytes = JSON.stringify(backup.manifest);
	await writeFile(path.join(f.backup, "manifest.json"), bytes);
	await assert.rejects(restoreBackup({ ...restoreOptions(f, backup), manifestSha256: hash(bytes) }), /integrity/);
	await absent(f.restored);
});

test("CLI rejects missing and unknown arguments and performs an explicit backup and restore", async (t) => {
	const f = await fixture(t);
	const script = path.join(import.meta.dirname, "backup.mjs");
	const run = (...args) =>
		spawnSync(process.execPath, [script, ...args], { cwd: f.boundary, encoding: "utf8", windowsHide: true });
	assert.equal(run("backup").status, 1);
	assert.equal(run("restore", "--force").status, 1);
	const made = run(
		"backup",
		"--boundary",
		f.boundary,
		"--sessions",
		f.sessions,
		"--knowledge",
		f.knowledge,
		"--machine",
		f.machine,
		"--to",
		f.backup,
		"--quiesced",
	);
	assert.equal(made.status, 0, made.stderr);
	const pin = JSON.parse(made.stdout).manifestSha256;
	assert.equal(run("verify", "--boundary", f.boundary, "--from", f.backup, "--sha256", pin).status, 0);
	const restored = run("restore", "--boundary", f.boundary, "--from", f.backup, "--to", f.restored, "--sha256", pin);
	assert.equal(restored.status, 0, restored.stderr);
	assert.equal(JSON.parse(restored.stdout).receipt.manifestSha256, pin);
});
