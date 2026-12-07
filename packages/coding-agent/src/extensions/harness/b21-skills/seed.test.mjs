// Verify single-root seed publication: existing roots, including empty ones, are never overwritten.
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, readdir, realpath, rm, lstat, symlink, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { seedBuiltinSkills, verifySeedResource, parseSeedManifest } from "./index.ts";

const moduleDir = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = path.resolve(moduleDir, "../../../../../..");
const seedRoot = path.join(moduleDir, "seed", "skills");
const parent = path.join(repoRoot, ".artifacts/b21");
await mkdir(parent, { recursive: true });

async function fixture(t) {
	const root = await mkdtemp(path.join(parent, "seed-"));
	t.after(() => rm(root, { recursive: true, force: true }));
	return root;
}

async function countSkillFiles(root) {
	let count = 0;
	async function walk(dir) {
		for (const entry of await readdir(dir, { withFileTypes: true })) {
			if (entry.isDirectory()) await walk(path.join(dir, entry.name));
			else if (entry.name === "SKILL.md") count += 1;
		}
	}
	await walk(root);
	return count;
}

test("seed publishes the bundled library once and preserves any existing root, including empty", async (t) => {
	const root = await fixture(t);
	const target = path.join(root, "library");
	assert.equal(await seedBuiltinSkills(seedRoot, target), "created");
	assert.equal((await lstat(target)).isSymbolicLink(), true);
	assert.equal(await countSkillFiles(target), 27);
	assert.deepEqual(await readFile(path.join(target, "LICENSE")), await readFile(path.join(seedRoot, "LICENSE")));
	const manifest = parseSeedManifest(JSON.parse(await readFile(path.join(moduleDir, "seed", "manifest.json"), "utf8")));
	assert.deepEqual(await verifySeedResource(target, manifest), { kind: "verified", files: 55 });

	await writeFile(path.join(target, "quality/tdd/SKILL.md"), "user edits");
	assert.equal(await seedBuiltinSkills(seedRoot, target), "already-present");
	assert.equal(await readFile(path.join(target, "quality/tdd/SKILL.md"), "utf8"), "user edits");

	const empty = path.join(root, "empty");
	await mkdir(empty);
	assert.equal(await seedBuiltinSkills(seedRoot, empty), "already-present");
	assert.deepEqual(await readdir(empty), []);
});

test("concurrent seeds leave one complete library and no partially merged destination", async (t) => {
	const root = await fixture(t);
	const target = path.join(root, "seeded");
	const results = await Promise.all([seedBuiltinSkills(seedRoot, target), seedBuiltinSkills(seedRoot, target)]);
	assert.deepEqual(results.sort(), ["already-present", "created"]);
	assert.equal(await countSkillFiles(target), 27);
	assert.deepEqual((await readdir(root)).sort(), [path.basename(await realpath(target)), "seeded"].sort());
});

test("a missing seed source rejects and leaves no incomplete destination or lock", async (t) => {
	const root = await fixture(t);
	await assert.rejects(seedBuiltinSkills(path.join(root, "missing-seed"), path.join(root, "seeded")));
	assert.deepEqual(await readdir(root), []);
});

test("a verified dead owner lock is recovered and a symbolic lock is rejected", async (t) => {
	const root = await fixture(t);
	const target = path.join(root, "seeded");
	const lock = path.join(root, ".seeded.seed-lock");
	await mkdir(lock);
	await writeFile(path.join(lock, "owner.json"), JSON.stringify({ version: 1, token: randomUUID(), pid: 2147483647, target }));
	assert.equal(await seedBuiltinSkills(seedRoot, target), "created");
	assert.deepEqual((await readdir(root)).sort(), [path.basename(await realpath(target)), "seeded"].sort());

	const other = path.join(root, "blocked");
	const otherLock = path.join(root, ".blocked.seed-lock");
	try {
		await symlink(seedRoot, otherLock, "junction");
	} catch (error) {
		if (error.code === "EPERM") return t.skip("OS does not grant symlink creation");
		throw error;
	}
	await assert.rejects(seedBuiltinSkills(seedRoot, other), /lock|BUSY/i);
});

test("seed source and target directories must not overlap", async (t) => {
	const root = await fixture(t);
	await assert.rejects(seedBuiltinSkills(seedRoot, path.join(seedRoot, "nested")), /overlap/i);
	assert.equal(await seedBuiltinSkills(seedRoot, seedRoot), "already-present");
	assert.deepEqual(await verifySeedResource(seedRoot, parseSeedManifest(JSON.parse(await readFile(path.join(moduleDir, "seed", "manifest.json"), "utf8")))), { kind: "verified", files: 55 });
	assert.ok(root);
});
