// Read-only B-21 skills health command: verify the bundled seed manifest, then report an installed root.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { checkSkillsHealth, healthyInstallation, parseSeedManifest, verifySeedResource } from "../../packages/coding-agent/src/extensions/harness/b21-skills/index.ts";

const root = path.resolve(import.meta.dirname, "../..");
const moduleDir = path.join(root, "packages/coding-agent/src/extensions/harness/b21-skills");
const args = process.argv.slice(2);
const options = { json: false, seedRoot: path.join(moduleDir, "seed", "skills"), manifest: path.join(moduleDir, "seed", "manifest.json"), target: undefined };
for (let index = 0; index < args.length; index++) {
	const arg = args[index];
	if (arg === "--json") options.json = true;
	else if (arg === "--root" || arg === "--data-dir" || arg === "--seed-root" || arg === "--manifest") {
		const value = args[++index];
		if (!value) usage(`Missing value for ${arg}`);
		if (arg === "--root") options.target = path.resolve(value);
		else if (arg === "--data-dir") options.target = path.join(path.resolve(value), "skills");
		else if (arg === "--seed-root") options.seedRoot = path.resolve(value);
		else options.manifest = path.resolve(value);
	} else usage(`Unknown argument: ${arg}`);
}
if (!options.target) usage("Provide --root <skillsRoot> or --data-dir <dataRoot>");

let manifest;
try {
	manifest = parseSeedManifest(JSON.parse(await readFile(options.manifest, "utf8")));
} catch (error) {
	fail(`Manifest unavailable: ${error instanceof Error ? error.message : String(error)}`);
}
const resource = await verifySeedResource(options.seedRoot, manifest);
const health = await checkSkillsHealth(options.target, manifest);
const healthy = resource.kind === "verified" && healthyInstallation(health);
if (options.json) {
	console.log(
		JSON.stringify({
			healthy,
			resource,
			health,
			manifest: { skillCount: manifest.skillCount, groups: manifest.groups, catalogRevision: manifest.catalogRevision, source: manifest.source, license: manifest.license },
		}),
	);
} else {
	console.log("B-21 skills check");
	console.log(`resource: ${resource.kind}${resource.kind === "verified" ? ` (${resource.files} files)` : ""}`);
	if (resource.kind === "corrupt") for (const problem of resource.problems) console.log(`  problem: ${problem}`);
	console.log(`root: ${health.root}`);
	if (health.kind === "present")
		console.log(`health: present matched=${health.matched} modified=${health.modified.length} missing=${health.missing.length} extra=${health.extra.length} license=${health.license} upstream=${health.upstream}`);
	else console.log(`health: ${health.kind}${health.kind === "invalid" ? ` (${health.reason})` : ""}`);
	if (health.kind === "present") {
		for (const file of health.modified) console.log(`  modified: ${file}`);
		for (const file of health.missing) console.log(`  missing: ${file}`);
		for (const file of health.extra) console.log(`  extra: ${file}`);
	}
	console.log(`verdict: ${healthy ? "healthy" : "unhealthy"}`);
}
process.exit(healthy ? 0 : 1);

function usage(message) {
	console.error(`${message}\nusage: node scripts/downstream/b21-skills-check.mjs (--root <skillsRoot> | --data-dir <dataRoot>) [--seed-root <dir>] [--manifest <file>] [--json]`);
	process.exit(2);
}

function fail(message) {
	if (options.json) console.log(JSON.stringify({ healthy: false, resource: { kind: "corrupt", problems: [message] }, health: { root: options.target, kind: "invalid", reason: message } }));
	else console.error(message);
	process.exit(1);
}
