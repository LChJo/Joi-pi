// Record scoped regression and the unmodified full repository check with frozen-file verification.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const evidence = join(root, "docs/downstream/b06-evidence");
const frozen = ["docs/plan-b-baseline.md", "docs/plan-b-build-log.md", "docs/plan-b-gap-register.md", "docs/plan-b-tickets.md", "docs/plan-b-tickets-digest.md", "tools/l3/environment.mjs", "tools/l3/environment.test.mjs", "tools/l3/health.test.mjs", "tools/l3/manage.mjs"];
const hash = (file) => createHash("sha256").update(readFileSync(join(root, file))).digest("hex");
const before = Object.fromEntries(frozen.map((file) => [file, hash(file)]));
const sandbox = mkdtempSync(join(root, ".artifacts/b06-verify-"));
const env = {};
for (const key of ["SystemRoot", "SYSTEMROOT", "WINDIR", "COMSPEC", "PATHEXT", "PATH", "Path"]) {
	if (process.env[key] !== undefined) env[key] = process.env[key];
}
Object.assign(env, { HOME: sandbox, USERPROFILE: sandbox, APPDATA: sandbox, LOCALAPPDATA: sandbox, TEMP: sandbox, TMP: sandbox, PI_CODING_AGENT_DIR: sandbox, PI_OFFLINE: "1", FORCE_COLOR: "3" });
const results = [];
try {
	for (const [name, command, args] of [
		["regression", process.execPath, ["--import", "./packages/coding-agent/src/experimental/source-resolver.ts", "--test", "poc/b06-tui-widgets/widget.test.ts"]],
		["check", process.env.COMSPEC ?? "cmd.exe", ["/d", "/s", "/c", "npm run check"]],
	]) {
		const result = spawnSync(command, args, { cwd: root, env, encoding: "utf8", timeout: 600000, maxBuffer: 32 * 1024 * 1024 });
		const log = `Command: ${command} ${args.join(" ")}\n${result.stdout ?? ""}${result.stderr ?? ""}\nEXIT ${result.status}\n${result.error?.stack ?? ""}\n`;
		writeFileSync(join(evidence, `real-${name}.txt`), log);
		process.stdout.write(log);
		results.push({ name, command, args, exitCode: result.status, error: result.error?.message ?? null });
	}
} finally {
	rmSync(sandbox, { recursive: true, force: true });
}
const after = Object.fromEntries(frozen.map((file) => [file, hash(file)]));
const sources = ["poc/b06-tui-widgets/real-pty.mjs", "poc/b06-tui-widgets/pty-extension.ts", "poc/b06-tui-widgets/package.json", "poc/b06-tui-widgets/package-lock.json", "poc/b06-tui-widgets/verify-real-pty.mjs", "packages/coding-agent/dist/cli.js", "packages/coding-agent/dist/modes/interactive/interactive-mode.js"];
writeFileSync(join(evidence, "real-validation.json"), JSON.stringify({ at: new Date().toISOString(), results, frozenBefore: before, frozenAfter: after, sources: Object.fromEntries(sources.map((file) => [file, hash(file)])) }, null, 2) + "\n");
assert.deepEqual(before, after);
assert.ok(results.every((result) => result.exitCode === 0));
