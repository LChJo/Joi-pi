// Run B-21 commands with isolated writable roots and verify protected delivery bytes stay unchanged.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const evidence = path.join(root, "docs/downstream/b21-evidence");
mkdirSync(evidence, { recursive: true });

// Nine frozen B-03 exception files plus every bound harness, governance and predecessor-report path.
const protectedFiles = [
	"docs/plan-b-baseline.md",
	"docs/plan-b-build-log.md",
	"docs/plan-b-gap-register.md",
	"docs/plan-b-tickets.md",
	"docs/plan-b-tickets-digest.md",
	"tools/l3/environment.mjs",
	"tools/l3/environment.test.mjs",
	"tools/l3/health.test.mjs",
	"tools/l3/manage.mjs",
	"packages/coding-agent/src/extensions/harness/index.ts",
	"packages/coding-agent/src/extensions/harness/downstream/index.ts",
	"packages/coding-agent/src/extensions/harness/downstream/package.json",
	"packages/coding-agent/src/extensions/harness/downstream/binding.ts",
	"packages/coding-agent/src/extensions/harness/downstream/binding.test.mjs",
	"packages/coding-agent/src/extensions/harness/downstream/ask-user.ts",
	"packages/coding-agent/src/extensions/harness/l3-client/index.ts",
	"packages/coding-agent/src/extensions/harness/l3-client/package.json",
	"packages/coding-agent/src/extensions/harness/l3-client/client.test.mjs",
	"packages/coding-agent/src/extensions/harness/l3-client/README.md",
	"packages/coding-agent/test/harness-ask-user.test.ts",
	"packages/coding-agent/test/harness-extension.test.ts",
	"docs/downstream/patch-ledger.md",
	"docs/downstream/plan-b-status.md",
	"docs/downstream/gap-register-2026-12-03.md",
	"docs/downstream/gap-register-2026-12-02.md",
	"docs/downstream/b03-harness-test-exception-v4.md",
	"docs/downstream/b13-implementation-report.md",
	"docs/downstream/b13-closure-report.md",
	"docs/downstream/reviews/B-13-review.md",
	"docs/downstream/b10-implementation-report.md",
	"docs/downstream/b11-implementation-report.md",
	"docs/downstream/b12-implementation-report.md",
	"docs/downstream/b04-report.md",
	"docs/downstream/l3-baseline.md",
	"scripts/downstream/diff-guard.mjs",
	"scripts/downstream/verify-patch-ledger.mjs",
	"scripts/downstream/verify-patch-ledger.test.mjs",
	"scripts/downstream/b10-run.mjs",
	"scripts/downstream/b10-config.mjs",
	"scripts/downstream/build.mjs",
	"scripts/downstream/hydrate-catalog.mjs",
	"scripts/downstream/smoke.mjs",
	"package.json",
	"packages/coding-agent/src/extensions/index.ts",
	"scripts/build-coding-agent-bundle.mjs",
	".github/workflows/downstream-ci.yml",
];

function snapshot() {
	return Object.fromEntries(
		protectedFiles.map((file) => {
			const bytes = readFileSync(path.join(root, file));
			return [file, { bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") }];
		}),
	);
}

const args = process.argv.slice(2);
const label = args.shift();
if (!label || args.length === 0) {
	console.error("usage: node scripts/downstream/b21-run.mjs <label> [--cwd <dir>] <command> [args...]");
	process.exit(2);
}
let cwd = root;
if (args[0] === "--cwd") {
	args.shift();
	cwd = path.resolve(root, args.shift());
}
const [command, ...commandArgs] = args;
const before = snapshot();
const sandbox = path.join(root, ".artifacts/b21");
mkdirSync(path.join(sandbox, "home"), { recursive: true });
mkdirSync(path.join(sandbox, "temp"), { recursive: true });
const env = Object.fromEntries(
	["SystemRoot", "WINDIR", "COMSPEC", "PATH", "PATHEXT", "SYSTEMDRIVE"].filter((key) => process.env[key]).map((key) => [key, process.env[key]]),
);
Object.assign(env, {
	HOME: path.join(sandbox, "home"),
	USERPROFILE: path.join(sandbox, "home"),
	APPDATA: path.join(sandbox, "home"),
	LOCALAPPDATA: path.join(sandbox, "home"),
	TEMP: path.join(sandbox, "temp"),
	TMP: path.join(sandbox, "temp"),
	TMPDIR: path.join(sandbox, "temp"),
	NO_COLOR: "1",
});
const result = spawnSync(command, commandArgs, { cwd, env, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, windowsHide: true });
const after = snapshot();
const changed = protectedFiles.filter((file) => before[file].sha256 !== after[file].sha256 || before[file].bytes !== after[file].bytes);
const log = `COMMAND ${command} ${commandArgs.join(" ")}\nCWD ${cwd}\nNODE ${process.version} PLATFORM ${process.platform}\n${result.stdout ?? ""}${result.stderr ?? ""}\nERROR ${result.error?.message ?? "none"}\nEXIT ${result.status}\nPROTECTED_CHANGED ${changed.length}\n`;
writeFileSync(path.join(evidence, `${label}.txt`), log);
writeFileSync(
	path.join(evidence, `${label}.json`),
	JSON.stringify({ command, args: commandArgs, cwd, node: process.version, platform: process.platform, exitCode: result.status, before, after, changed }, null, 2),
);
console.log(log);
process.exit(changed.length === 0 ? (result.status ?? 1) : 1);
