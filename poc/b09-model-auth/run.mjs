// Run the real source PoC with an allowlisted environment and isolated home.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const evidence = join(root, "docs/downstream/b09-evidence");
mkdirSync(evidence, { recursive: true });
const digest = (path) => createHash("sha256").update(readFileSync(join(root, path))).digest("hex");
const frozen = ["docs/plan-b-baseline.md", "docs/plan-b-build-log.md", "docs/plan-b-gap-register.md", "docs/plan-b-tickets.md", "docs/plan-b-tickets-digest.md", "tools/l3/environment.mjs", "tools/l3/environment.test.mjs", "tools/l3/health.test.mjs", "tools/l3/manage.mjs"];
const before = Object.fromEntries(frozen.map((path) => [path, digest(path)]));
const catalogPath = "docs/downstream/b02-path-a/catalog/";
const lock = JSON.parse(readFileSync(join(root, catalogPath, "lock.json"), "utf8"));
assert.equal(digest(`${catalogPath}models.all.json`), "85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21");
for (const [file, hash] of Object.entries(lock.manifest.files)) {
	assert.equal(digest(`packages/ai/src/providers/data/${file}`), hash, file);
}
const sandbox = mkdtempSync(join(root, "poc/b09-model-auth/.sandbox-"));
const env = {};
for (const key of ["SystemRoot", "SYSTEMROOT", "WINDIR", "COMSPEC", "PATHEXT", "PATH", "Path"]) {
	if (process.env[key] !== undefined) env[key] = process.env[key];
}
Object.assign(env, {
	HOME: sandbox, USERPROFILE: sandbox, APPDATA: sandbox, LOCALAPPDATA: sandbox,
	TEMP: sandbox, TMP: sandbox, PI_CODING_AGENT_DIR: sandbox, PI_OFFLINE: "1",
});
const args = ["--import", "./packages/coding-agent/src/experimental/source-resolver.ts", "--test", "poc/b09-model-auth/snapshot.test.ts"];
let result;
try {
	result = spawnSync(process.execPath, args, { cwd: root, env, encoding: "utf8", timeout: 120000 });
	writeFileSync(join(evidence, "tests.txt"), `Command: node ${args.join(" ")}\n${result.stdout ?? ""}${result.stderr ?? ""}\nEXIT ${result.status}\n${result.error?.message ?? ""}\n`);
	process.stdout.write(result.stdout ?? "");
	process.stderr.write(result.stderr ?? "");
} finally {
	rmSync(sandbox, { recursive: true, force: true });
}
const after = Object.fromEntries(frozen.map((path) => [path, digest(path)]));
assert.deepEqual(after, before);
const sources = ["packages/coding-agent/src/core/model-runtime.ts", "packages/ai/src/models.ts", "packages/coding-agent/src/core/model-registry.ts", "poc/b09-model-auth/snapshot.test.ts", "poc/b09-model-auth/run.mjs"];
writeFileSync(join(evidence, "execution.json"), JSON.stringify({
	command: "node poc/b09-model-auth/run.mjs", node: process.version, platform: process.platform,
	at: new Date().toISOString(), exitCode: result.status, error: result.error?.message ?? null,
	catalog: { package: lock.package, inputSha256: lock.inputSha256, verifiedShards: Object.keys(lock.manifest.files).length },
	environment: "allowlisted OS launch variables only; isolated HOME; PI_OFFLINE=1; no inherited provider credentials",
	sandboxRemoved: true, frozenBefore: before, frozenAfter: after,
	sources: Object.fromEntries(sources.map((path) => [path, digest(path)])),
}, null, 2) + "\n");
process.exitCode = result.status ?? 1;
