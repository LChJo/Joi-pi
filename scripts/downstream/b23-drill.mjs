// Run the offline B-23 drill on the installed B-04 source and Pi SDK; never discover user roots.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstat, mkdir, mkdtemp, readFile, realpath, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { SessionManager } from "../../packages/coding-agent/dist/core/session-manager.js";
import { initialize, isolatedEnvironment, layout } from "../../tools/l3/environment.mjs";
import { backupBeforeChange, verifyBackup } from "./backup.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const evidence = path.join(root, ".artifacts/b23");
await mkdir(evidence, { recursive: true });
const boundary = await realpath(await mkdtemp(path.join(evidence, "drill-")));
const logs = path.join(boundary, "logs");
await mkdir(logs);
const paths = layout(boundary);
await initialize(paths);
const env = isolatedEnvironment(paths);
env.PI_CODING_AGENT_DIR = path.join(boundary, "pi");
const source = path.join(root, ".artifacts/b04/dist/source");
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const hashFile = async (file) => sha(await readFile(file));
const save = (name, value) =>
	writeFile(path.join(logs, `${name}.json`), `${JSON.stringify(value, null, 2)}\n`, { flag: "wx" });
console.log(`B-23 drill root: ${boundary}`);

// Use the historical archive and its exact file manifest, not a floating checkout or a newly downloaded package.
const pinned = JSON.parse(await readFile(path.join(root, "docs/downstream/b04-evidence/source-manifest.json"), "utf8"));
assert.equal(pinned.commit, "a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23");
assert.equal(pinned.version, "0.1.10");
assert.equal(pinned.archiveSha256, "e789dda61e9515ddce488b3ba1b7631cda46da76d883ffabf255b4e8ef5e045c");
let archiveVerified = false;
try {
	assert.equal(await hashFile(path.join(root, ".artifacts/b04/harnessl3-source.tar")), pinned.archiveSha256);
	archiveVerified = true;
} catch (error) {
	if (error.code !== "ENOENT") throw error;
	// The retained installed copy can still be verified against every pinned source-file hash.
	console.log("B-04 source tar not retained; verify the installed source byte manifest instead");
}
for (const { file, sha256 } of pinned.files) {
	const absolute = path.resolve(source, file);
	assert.ok(absolute.startsWith(source + path.sep));
	assert.equal(await hashFile(absolute), sha256, file);
}
const implementationFiles = [
	"build/core/runtime.js",
	"build/core/archive.js",
	"build/core/current-state.js",
	"build/core/index-worker.js",
	"build/cli/main.js",
	"bin/harnessl3.mjs",
	"tests/v1/history-recovery.test.mjs",
	"tests/v1/helpers.mjs",
];
const fixed = Object.fromEntries(
	await Promise.all(implementationFiles.map(async (file) => [file, await hashFile(path.join(source, file))])),
);
await save("pinned-source", {
	commit: pinned.commit,
	historicalArchiveSha256: pinned.archiveSha256,
	archiveVerified,
	filesVerified: pinned.files.length,
	implementationFiles: fixed,
	node: process.version,
	platform: process.platform,
});

async function run(label, args, cwd = paths.worktree, expected = 0) {
	const result = spawnSync(process.execPath, args, {
		cwd,
		env,
		encoding: "utf8",
		timeout: 600_000,
		maxBuffer: 64 * 1024 * 1024,
		windowsHide: true,
	});
	await save(label, {
		command: process.execPath,
		args,
		cwd,
		exit: result.status,
		signal: result.signal,
		error: result.error?.message,
	});
	await writeFile(path.join(logs, `${label}.log`), `${result.stdout ?? ""}\nSTDERR\n${result.stderr ?? ""}`, {
		flag: "wx",
	});
	console.log(`${label}: exit ${result.status}`);
	assert.ifError(result.error);
	assert.equal(result.status, expected, `${label}; inspect ${logs}`);
	return result.stdout;
}

async function cli(label, data, args, expected = 0) {
	return JSON.parse(
		await run(
			label,
			[path.join(source, "bin/harnessl3.mjs"), ...args, "--data-dir", data, "--json", "--quiet-progress"],
			paths.worktree,
			expected,
		),
	);
}

const activeRoots = new Set();
async function startUsing(data, label, args, expected) {
	activeRoots.add(data);
	return cli(label, data, args, expected);
}
async function stop(data, label) {
	await cli(label, data, ["serve", "stop"]);
	for (const file of ["service.json", "service.lock"])
		await assert.rejects(lstat(path.join(data, file)), { code: "ENOENT" });
	activeRoots.delete(data);
}

const sessions = path.join(boundary, "pi", "sessions");
const sessionDir = path.join(sessions, "--b23-fixture--");
const knowledge = path.join(paths.worktree, ".harness");
const machine = paths.data;
const restore = path.join(boundary, "restored");
const backupScript = path.join(import.meta.dirname, "backup.mjs");
await mkdir(sessionDir, { recursive: true });
await writeFile(path.join(paths.worktree, "README.md"), "B-23 synthetic project only\n");
const session = SessionManager.create(paths.worktree, sessionDir);
const parent = session.appendMessage({ role: "user", content: "B-23 synthetic session", timestamp: Date.now() });
session.appendCustomEntry("b23-fixture", { branch: "first" });
session.branch(parent);
session.appendCustomEntry("b23-fixture", { branch: "second" });
const sessionPath = session.getSessionFile();
assert.ok(sessionPath);
const sessionEntries = session.getEntries();
assert.equal(sessionEntries.length, 3);

try {
	const initialized = await startUsing(machine, "init", ["init"]);
	const started = await cli("start-task", machine, ["task", "start", "--title", "B23 archived fixture"]);
	const task = started.data.taskId;
	const worktree = initialized.target.worktreeId;
	await cli("select-task", machine, ["task", "select", task]);
	const handoff = await cli("before-handoff", machine, ["task", "handoff", task]);
	await cli("before-sync", machine, ["sync", "status"]);
	const listed = await cli("before-index", machine, ["task", "list"]);
	assert.ok(listed.data.result.items.some((item) => item.id === task));
	await cli("before-audit", machine, ["archive", "audit"]);
	await stop(machine, "source-stop");

	const created = JSON.parse(
		await run("create-backup", [
			backupScript,
			"backup",
			"--boundary",
			boundary,
			"--sessions",
			sessions,
			"--knowledge",
			knowledge,
			"--machine",
			machine,
			"--to",
			"backup",
			"--quiesced",
		]),
	);
	const pin = created.manifestSha256;
	const backup = created.destination;
	const manifest = created.manifest;
	assert.equal(manifest.l3Storage.format, "packed-sqlite/1");
	assert.equal(manifest.l3Storage.currentState.length, 2);
	assert.equal(manifest.l3Storage.derivedIndex.length, 1);
	await save("manifest-digest", {
		manifestSha256: pin,
		layers: manifest.layers.map(({ name, sha256, entries }) => ({
			name,
			sha256,
			files: entries.filter((entry) => entry.kind === "file").length,
		})),
	});
	await run("verify-backup", [backupScript, "verify", "--boundary", boundary, "--from", backup, "--sha256", pin]);
	const restored = JSON.parse(
		await run("restore-backup", [
			backupScript,
			"restore",
			"--boundary",
			boundary,
			"--from",
			backup,
			"--to",
			restore,
			"--sha256",
			pin,
		]),
	);
	assert.deepEqual(restored.manifest, manifest);

	const restoredSession = path.join(restore, "sessions", path.relative(sessions, sessionPath));
	const opened = SessionManager.open(restoredSession, path.dirname(restoredSession));
	assert.deepEqual(opened.getEntries(), sessionEntries);
	assert.deepEqual(opened.getTree(), session.getTree());
	assert.equal(await hashFile(restoredSession), await hashFile(sessionPath));
	const restoredMachine = path.join(restore, "l3");
	const archivePath = "runtime-archive.sqlite";
	const statePath = `worktrees/${worktree}/current-state.sqlite`;
	const markerPath = `worktrees/${worktree}/current-state.format`;
	const indexPath = `worktrees/${worktree}/index.sqlite`;
	const authorityFiles = [archivePath, statePath, markerPath];
	const authorityHashes = Object.fromEntries(
		await Promise.all(authorityFiles.map(async (file) => [file, await hashFile(path.join(restoredMachine, file))])),
	);
	for (const name of ["web-access.json", "service.log", "service.json", "service.lock"])
		await assert.rejects(lstat(path.join(restoredMachine, name)), { code: "ENOENT" });
	const after = await startUsing(restoredMachine, "restored-handoff", ["task", "handoff", task]);
	assert.deepEqual(after.target, handoff.target);
	assert.deepEqual(after.data.packet, handoff.data.packet);
	const audit = await cli("restored-audit", restoredMachine, ["archive", "audit"]);
	assert.equal(audit.ok, true);
	const sync = await cli("restored-sync", restoredMachine, ["sync", "status"]);
	assert.equal(sync.ok, true);
	await stop(restoredMachine, "restored-stop");

	// Keep the sealed backup intact; use a second restore for the index-only failure drill.
	const indexDrill = path.join(boundary, "index-drill");
	await run("restore-index-drill", [
		backupScript,
		"restore",
		"--boundary",
		boundary,
		"--from",
		backup,
		"--to",
		indexDrill,
		"--sha256",
		pin,
	]);
	const indexMachine = path.join(indexDrill, "l3");
	await rename(path.join(indexMachine, indexPath), path.join(logs, "original-derived-index.sqlite"));
	const rebuilt = await startUsing(indexMachine, "index-rebuild", ["task", "list"]);
	assert.ok(rebuilt.data.result.items.some((item) => item.id === task));
	await stop(indexMachine, "index-stop");
	assert.ok((await lstat(path.join(indexMachine, indexPath))).isFile());
	for (const file of authorityFiles)
		assert.equal(await hashFile(path.join(indexMachine, file)), authorityHashes[file], file);

	// B-08's missing-current-state negative case must fail closed, not restore empty synchronization bindings.
	const markerDrill = path.join(boundary, "marker-drill");
	await run("restore-marker-drill", [
		backupScript,
		"restore",
		"--boundary",
		boundary,
		"--from",
		backup,
		"--to",
		markerDrill,
		"--sha256",
		pin,
	]);
	const markerMachine = path.join(markerDrill, "l3");
	await rename(path.join(markerMachine, statePath), path.join(logs, "original-current-state.sqlite"));
	const rejected = await startUsing(markerMachine, "marker-negative", ["sync", "status"], 1);
	assert.equal(rejected.error.code, "ARCHIVE_CORRUPT");
	await assert.rejects(lstat(path.join(markerMachine, statePath)), { code: "ENOENT" });
	await stop(markerMachine, "marker-stop");

	// Execute the exact pinned formal recovery suite AFTER the real restore, with only new temp/home/data roots.
	await run(
		"formal-history-recovery",
		["--test", "--test-reporter=tap", "tests/v1/history-recovery.test.mjs"],
		source,
	);
	const verified = await verifyBackup({ boundary, from: backup, manifestSha256: pin });
	assert.deepEqual(verified.manifest, manifest);
	const hook = await backupBeforeChange(
		{ boundary, sessions, knowledge, machine, to: "before-change", quiesced: true },
		(result) => ({ manifestSha256: result.manifestSha256, callbackRan: true }),
	);
	assert.equal(hook.manifestSha256, pin, "original layers must remain unchanged throughout the drill");
	for (const [file, expected] of Object.entries(fixed))
		assert.equal(await hashFile(path.join(source, file)), expected);
	await save("summary", {
		node: process.version,
		platform: process.platform,
		task,
		worktree,
		piSessionEntries: sessionEntries.length,
		treeEqual: true,
		manifestSha256: pin,
		layers: manifest.layers.map(({ name, sha256 }) => ({ name, sha256 })),
		authorityHashes,
		handoffEqual: true,
		audit: audit.ok,
		sync: sync.ok,
		derivedIndexRecreated: true,
		authorityUnchangedByIndexRebuild: true,
		currentStateMissingRejected: rejected.error.code,
		sourceAndBackupUnchanged: true,
		hook,
		formalHistoryRecoveryExit: 0,
	});
	console.log("B-23 drill passed");
} finally {
	// Stop only services started by this process, never a discovered or shared service.
	const stops = await Promise.allSettled([...activeRoots].map((data, index) => stop(data, `finally-stop-${index}`)));
	for (const result of stops) {
		if (result.status === "rejected") {
			console.error("Isolated service stop failed", result.reason);
			process.exitCode = 1;
		}
	}
}
