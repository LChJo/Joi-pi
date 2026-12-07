// Verify installation health reporting and the read-only skills check command exit codes.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { checkSkillsHealth, healthyInstallation, parseSeedManifest, seedBuiltinSkills } from "./index.ts";

const moduleDir = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = path.resolve(moduleDir, "../../../../../..");
const seedRoot = path.join(moduleDir, "seed", "skills");
const manifestPath = path.join(moduleDir, "seed", "manifest.json");
const checkScript = path.join(repoRoot, "scripts/downstream/b21-skills-check.mjs");
const parent = path.join(repoRoot, ".artifacts/b21");
await mkdir(parent, { recursive: true });

const manifest = parseSeedManifest(JSON.parse(await readFile(manifestPath, "utf8")));

async function fixture(t) {
	const root = await mkdtemp(path.join(parent, "health-"));
	t.after(() => rm(root, { recursive: true, force: true }));
	return root;
}

function runCheck(args) {
	return spawnSync(process.execPath, [checkScript, ...args], { cwd: repoRoot, encoding: "utf8", windowsHide: true });
}

test("absent and empty roots are reported distinctly and never written", async (t) => {
	const root = await fixture(t);
	const absent = await checkSkillsHealth(path.join(root, "missing"), manifest);
	assert.deepEqual(absent, { root: path.join(root, "missing"), kind: "absent" });
	assert.equal(healthyInstallation(absent), false);
	const empty = path.join(root, "empty");
	await mkdir(empty);
	const reported = await checkSkillsHealth(empty, manifest);
	assert.deepEqual(reported, { root: empty, kind: "empty" });
	assert.equal(healthyInstallation(reported), false);
	assert.deepEqual(await readdir(empty), []);
});

test("a seeded root reports every builtin file matched with license and provenance present", async (t) => {
	const root = await fixture(t);
	const target = path.join(root, "library");
	assert.equal(await seedBuiltinSkills(seedRoot, target), "created");
	const health = await checkSkillsHealth(target, manifest);
	assert.equal(health.kind, "present");
	assert.equal(health.matched, 55);
	assert.deepEqual(health.modified, []);
	assert.deepEqual(health.missing, []);
	assert.deepEqual(health.extra, []);
	assert.equal(health.license, true);
	assert.equal(health.upstream, true);
	assert.equal(healthyInstallation(health), true);
});

test("user edits, additions and deletions are reported without being overwritten", async (t) => {
	const root = await fixture(t);
	const target = path.join(root, "library");
	await seedBuiltinSkills(seedRoot, target);
	await writeFile(path.join(target, "quality/tdd/SKILL.md"), "user edited method");
	await writeFile(path.join(target, "custom.md"), "user addition");
	await rm(path.join(target, "development/wizard/template.sh"));
	const health = await checkSkillsHealth(target, manifest);
	assert.equal(health.kind, "present");
	assert.deepEqual(health.modified, ["quality/tdd/SKILL.md"]);
	assert.deepEqual(health.extra, ["custom.md"]);
	assert.deepEqual(health.missing, ["development/wizard/template.sh"]);
	assert.equal(health.matched, 53);
	assert.equal(healthyInstallation(health), false);
	assert.equal(await readFile(path.join(target, "quality/tdd/SKILL.md"), "utf8"), "user edited method");
});

test("a non-directory root reports invalid with a reason", async (t) => {
	const root = await fixture(t);
	const file = path.join(root, "file-root");
	await writeFile(file, "not a directory");
	const health = await checkSkillsHealth(file, manifest);
	assert.equal(health.kind, "invalid");
	assert.match(health.reason, /directory/i);
	assert.equal(healthyInstallation(health), false);
});

test("the check command exits 0 for a healthy root and 1 for absent or corrupt resources", async (t) => {
	const root = await fixture(t);
	const target = path.join(root, "library");
	await seedBuiltinSkills(seedRoot, target);
	const healthy = runCheck(["--root", target, "--json"]);
	assert.equal(healthy.status, 0, healthy.stdout + healthy.stderr);
	const report = JSON.parse(healthy.stdout);
	assert.equal(report.healthy, true);
	assert.equal(report.resource.kind, "verified");
	assert.equal(report.health.kind, "present");
	assert.equal(report.health.matched, 55);

	const dataDir = path.join(root, "machine-data");
	await seedBuiltinSkills(seedRoot, path.join(dataDir, "skills"));
	const viaDataDir = runCheck(["--data-dir", dataDir, "--json"]);
	assert.equal(viaDataDir.status, 0, viaDataDir.stdout + viaDataDir.stderr);
	assert.equal(JSON.parse(viaDataDir.stdout).healthy, true);

	const absent = runCheck(["--root", path.join(root, "missing"), "--json"]);
	assert.equal(absent.status, 1);
	assert.equal(JSON.parse(absent.stdout).healthy, false);
	assert.equal(JSON.parse(absent.stdout).health.kind, "absent");

	const human = runCheck(["--root", target]);
	assert.equal(human.status, 0);
	assert.match(human.stdout, /healthy|present/i);

	const usage = runCheck([]);
	assert.equal(usage.status, 2);
});
