// Verify the real bundle without credentials, user configuration, or inference requests.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const cli = join(root, "packages/coding-agent/dist/bundle/cli.js");
const version = JSON.parse(readFileSync(join(root, "packages/coding-agent/package.json"), "utf8")).version;
mkdirSync(join(root, ".artifacts"), { recursive: true });
const scratch = mkdtempSync(join(root, ".artifacts/downstream-smoke-"));
// Allowlist OS essentials rather than inheriting provider keys or agent configuration.
const env = {};
for (const key of ["PATH", "Path", "SystemRoot", "SYSTEMROOT", "COMSPEC", "PATHEXT", "WINDIR", "TEMP", "TMP"]) {
	if (process.env[key] !== undefined) env[key] = process.env[key];
}
Object.assign(env, {
	HOME: scratch,
	USERPROFILE: scratch,
	PI_CODING_AGENT_DIR: join(scratch, "agent"),
	PI_OFFLINE: "1",
	NO_COLOR: "1",
});
try {
	for (const args of [["--version"], ["--help"], ["--list-models"], ["--mode", "rpc", "--no-session"]]) {
		const input = args.includes("rpc") ? '{"id":"b02","type":"get_state"}\n' : "";
		const result = spawnSync(process.execPath, [cli, ...args, "--no-extensions"], {
			cwd: scratch,
			env,
			input,
			encoding: "utf8",
			timeout: 30_000,
			maxBuffer: 4 * 1024 * 1024,
		});
		console.log(`COMMAND node packages/coding-agent/dist/bundle/cli.js ${args.join(" ")} --no-extensions`);
		console.log(`STDOUT\n${result.stdout}\nSTDERR\n${result.stderr}\nEXIT_CODE=${result.status}`);
		assert.ifError(result.error);
		assert.equal(result.status, 0);
		if (args.includes("--version")) assert.equal(result.stdout.trim(), version);
		if (args.includes("--help")) assert.match(result.stdout, /--mode/);
		if (args.includes("--list-models")) assert.match(result.stdout, /No models available/i);
		if (args.includes("rpc")) {
			// JSONL from the child is a wire boundary; assert the correlated response shape.
			const responses = result.stdout.trim().split("\n").map((line) => JSON.parse(line));
			assert.ok(responses.some((r) => r.id === "b02" && r.type === "response" && r.command === "get_state" && r.success === true));
		}
	}
	console.log("PASS: version, help, offline model list, RPC get_state and clean EOF shutdown");
} finally {
	rmSync(scratch, { recursive: true, force: true });
}
