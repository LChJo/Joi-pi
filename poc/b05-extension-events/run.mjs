// Run the B-05 PoC tests with an allowlisted environment, isolated home/agent-dir/temp, and frozen-file checks.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const evidence = join(root, "docs/downstream/b05-evidence");
mkdirSync(evidence, { recursive: true });
const digest = (path) => createHash("sha256").update(readFileSync(join(root, path))).digest("hex");
const frozen = ["docs/plan-b-baseline.md", "docs/plan-b-build-log.md", "docs/plan-b-gap-register.md", "docs/plan-b-tickets.md", "docs/plan-b-tickets-digest.md", "tools/l3/environment.mjs", "tools/l3/environment.test.mjs", "tools/l3/health.test.mjs", "tools/l3/manage.mjs"];
const before = Object.fromEntries(frozen.map((path) => [path, digest(path)]));
const sandbox = mkdtempSync(join(root, "poc/b05-extension-events/.sandbox-"));
const env = {};
for (const key of ["SystemRoot", "SYSTEMROOT", "WINDIR", "COMSPEC", "PATHEXT", "PATH", "Path"]) {
	if (process.env[key] !== undefined) env[key] = process.env[key];
}
Object.assign(env, {
	HOME: sandbox, USERPROFILE: sandbox, APPDATA: sandbox, LOCALAPPDATA: sandbox,
	TEMP: sandbox, TMP: sandbox, PI_CODING_AGENT_DIR: sandbox, PI_OFFLINE: "1",
	B05_EVIDENCE_DIR: evidence,
});
const args = ["--import", "./packages/coding-agent/src/experimental/source-resolver.ts", "--test", "poc/b05-extension-events/events.test.ts"];
let result;
try {
	result = spawnSync(process.execPath, args, { cwd: root, env, encoding: "utf8", timeout: 180000 });
	writeFileSync(join(evidence, "tests.txt"), `Command: node ${args.join(" ")}\n${result.stdout ?? ""}${result.stderr ?? ""}\nEXIT ${result.status}\n${result.error?.message ?? ""}\n`);
	process.stdout.write(result.stdout ?? "");
	process.stderr.write(result.stderr ?? "");
} finally {
	rmSync(sandbox, { recursive: true, force: true });
}
const after = Object.fromEntries(frozen.map((path) => [path, digest(path)]));
assert.deepEqual(after, before);
const caseFile = join(evidence, "cases.json");
assert.ok(existsSync(caseFile), "cases.json must be written by the test run");
const cases = JSON.parse(readFileSync(caseFile, "utf8")).cases;
assert.equal(cases.length, 9, "all nine scenarios must leave a trace");
for (const item of cases) {
	assert.ok(existsSync(join(evidence, `trace-${item.name}.jsonl`)), `trace-${item.name}.jsonl`);
}
const sources = [
	"poc/b05-extension-events/harness-extension.ts",
	"poc/b05-extension-events/faults.ts",
	"poc/b05-extension-events/trace.ts",
	"poc/b05-extension-events/events.test.ts",
	"poc/b05-extension-events/run.mjs",
	"packages/coding-agent/src/core/extensions/runner.ts",
	"packages/coding-agent/src/core/extensions/types.ts",
	"packages/coding-agent/src/core/agent-session.ts",
	"packages/coding-agent/test/suite/harness.ts",
	"packages/ai/src/providers/faux.ts",
	"packages/agent/src/agent-loop.ts",
];
writeFileSync(join(evidence, "execution.json"), JSON.stringify({
	command: "node poc/b05-extension-events/run.mjs", node: process.version, platform: process.platform,
	at: new Date().toISOString(), exitCode: result.status, error: result.error?.message ?? null,
	environment: "allowlisted OS launch variables only; isolated HOME/agent-dir/TEMP; PI_OFFLINE=1; faux provider; no inherited provider credentials; no real data root",
	sandboxRemoved: true, frozenBefore: before, frozenAfter: after,
	scenarios: cases.map((item) => item.name),
	sources: Object.fromEntries(sources.map((path) => [path, digest(path)])),
}, null, 2) + "\n");
process.exitCode = result.status ?? 1;