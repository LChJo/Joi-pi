// Cross-validate the bundled b21 seed against the real pinned L3 catalog scanner and seeder.
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { scanSkills, seedSkills } from "../../.artifacts/b04/dist/source/build/core/skills.js";
import { checkSkillsHealth, healthyInstallation, parseSeedManifest, seedBuiltinSkills, verifySeedResource } from "../../packages/coding-agent/src/extensions/harness/b21-skills/index.ts";
import { initialize, layout } from "../../tools/l3/environment.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const moduleDir = path.join(root, "packages/coding-agent/src/extensions/harness/b21-skills");
const seedRoot = path.join(moduleDir, "seed", "skills");
const manifest = parseSeedManifest(JSON.parse(await readFile(path.join(moduleDir, "seed", "manifest.json"), "utf8")));
assert.deepEqual(await verifySeedResource(seedRoot, manifest), { kind: "verified", files: 55 });

// The authoritative L3 catalog scanner must accept the bundled bytes and derive the locked revision.
const catalog = await scanSkills(seedRoot);
assert.equal(catalog.valid, true, JSON.stringify(catalog.diagnostics));
assert.equal(catalog.skills.length, 27);
assert.equal(new Set(catalog.skills.map((skill) => skill.group)).size, 7);
assert.equal(catalog.revision, manifest.catalogRevision);
for (const skill of manifest.skills) assert.ok(catalog.skills.some((item) => item.id === skill.id), skill.id);
console.log(`real L3 scanSkills(bundled): valid 27/7 revision ${catalog.revision}`);

const paths = layout(path.join(root, ".artifacts/b21/cross"));
await initialize(paths);
const base = await mkdtemp(path.join(paths.temp, "cross-"));
try {
	// The real L3 seeder publishes the bundled resource; downstream health must accept the result.
	const l3Target = path.join(base, "l3-seeded");
	assert.equal(await seedSkills(seedRoot, l3Target), "created");
	assert.equal((await scanSkills(l3Target)).skills.length, 27);
	const l3Health = await checkSkillsHealth(l3Target, manifest);
	assert.equal(l3Health.kind, "present");
	assert.equal(l3Health.matched, 55);
	assert.equal(healthyInstallation(l3Health), true);
	console.log("real L3 seedSkills(bundled) -> created; downstream health present matched=55 healthy");

	const empty = path.join(base, "empty");
	await mkdir(empty);
	assert.equal(await seedSkills(seedRoot, empty), "already-present");
	assert.deepEqual(await readdir(empty), []);
	console.log("real L3 seedSkills(bundled, empty root) -> already-present; root stays empty");

	// The downstream seeder must produce a root the real L3 catalog scanner also accepts.
	const b21Target = path.join(base, "b21-seeded");
	assert.equal(await seedBuiltinSkills(seedRoot, b21Target), "created");
	const downstreamCatalog = await scanSkills(b21Target);
	assert.equal(downstreamCatalog.valid, true, JSON.stringify(downstreamCatalog.diagnostics));
	assert.equal(downstreamCatalog.skills.length, 27);
	assert.equal(downstreamCatalog.revision, manifest.catalogRevision);
	assert.equal(healthyInstallation(await checkSkillsHealth(b21Target, manifest)), true);
	console.log("downstream seedBuiltinSkills(bundled) -> created; real L3 scanSkills accepts 27/7 with locked revision");
} finally {
	await rm(base, { recursive: true, force: true });
}
