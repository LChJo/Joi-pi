// Execute UI tests with isolated home and no inherited provider credentials.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const evidence = join(root, "docs/downstream/b06-evidence");
mkdirSync(evidence, { recursive: true });
const frozen = ["docs/plan-b-baseline.md", "docs/plan-b-build-log.md", "docs/plan-b-gap-register.md", "docs/plan-b-tickets.md", "docs/plan-b-tickets-digest.md", "tools/l3/environment.mjs", "tools/l3/environment.test.mjs", "tools/l3/health.test.mjs", "tools/l3/manage.mjs"];
const hash = (file) => createHash("sha256").update(readFileSync(join(root, file))).digest("hex");
const before = Object.fromEntries(frozen.map((file) => [file, hash(file)]));
const sandbox = mkdtempSync(join(root, "poc/b06-tui-widgets/.sandbox-"));
const env = {};
for (const key of ["SystemRoot", "SYSTEMROOT", "WINDIR", "COMSPEC", "PATHEXT", "PATH", "Path"]) {
	if (process.env[key] !== undefined) env[key] = process.env[key];
}
Object.assign(env, { HOME: sandbox, USERPROFILE: sandbox, APPDATA: sandbox, LOCALAPPDATA: sandbox, TEMP: sandbox, TMP: sandbox, PI_CODING_AGENT_DIR: sandbox, PI_OFFLINE: "1", FORCE_COLOR: "3" });
const args = ["--import", "./packages/coding-agent/src/experimental/source-resolver.ts", "--test", "poc/b06-tui-widgets/widget.test.ts"];
let result;
try {
	result = spawnSync(process.execPath, args, { cwd: root, env, encoding: "utf8", timeout: 120000 });
	writeFileSync(join(evidence, "tests.txt"), `Command: node ${args.join(" ")}\n${result.stdout ?? ""}${result.stderr ?? ""}\nEXIT ${result.status}\n${result.error?.message ?? ""}\n`);
	process.stdout.write(result.stdout ?? "");
	process.stderr.write(result.stderr ?? "");
} finally {
	rmSync(sandbox, { recursive: true, force: true });
}
const after = Object.fromEntries(frozen.map((file) => [file, hash(file)]));
assert.deepEqual(after, before);
const sources = ["poc/b06-tui-widgets/widget.ts", "poc/b06-tui-widgets/widget.test.ts", "poc/b06-tui-widgets/run.mjs", "packages/coding-agent/src/modes/interactive/interactive-mode.ts", "packages/tui/test/virtual-terminal.ts"];
writeFileSync(join(evidence, "execution.json"), JSON.stringify({
	command: "node poc/b06-tui-widgets/run.mjs", at: new Date().toISOString(), platform: process.platform, node: process.version,
	stdinTTY: !!process.stdin.isTTY, stdoutTTY: !!process.stdout.isTTY, exitCode: result.status,
	error: result.error?.message ?? null, sandboxRemoved: true,
	environment: "allowlisted OS launch variables; isolated home/agent/temp; PI_OFFLINE=1; no inherited provider credentials",
	frozenBefore: before, frozenAfter: after, sources: Object.fromEntries(sources.map((file) => [file, hash(file)])),
}, null, 2) + "\n");
process.exitCode = result.status ?? 1;
