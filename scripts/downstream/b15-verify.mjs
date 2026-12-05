// Record B-15 local-increment evidence without touching shared assembly, guards, ledger or other lanes.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const moduleDir = "packages/coding-agent/src/extensions/harness/b15-gate";
const evidence = path.join(root, ".artifacts/b15-local");
const scratch = path.join(root, ".artifacts/b15-candidate");
const assembly = "packages/coding-agent/src/extensions/harness/downstream/index.ts";
const require = createRequire(import.meta.url);
const phase = process.argv[2];
const fingerprint = (name) => {
	const bytes = readFileSync(path.join(root, name));
	return { path: name, bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") };
};
const write = (dir, name, data) => writeFileSync(path.join(dir, name), data, { flag: "wx" });
const json = (dir, name, data) => write(dir, name, `${JSON.stringify(data, null, 2)}\n`);
const protectedPaths = [
	...Object.keys(JSON.parse(readFileSync(path.join(root, "docs/downstream/b03-exception.md"), "utf8").split("```json\n")[1].split("\n```")[0])),
	assembly, "packages/coding-agent/src/extensions/harness/index.ts", "packages/coding-agent/src/extensions/index.ts",
	"packages/coding-agent/src/extensions/harness/downstream/ask-user.ts", "packages/coding-agent/src/extensions/harness/downstream/binding.ts",
	"packages/coding-agent/test/harness-ask-user.test.ts", "packages/coding-agent/test/harness-extension.test.ts",
	"package.json", "package-lock.json", "packages/coding-agent/package.json", "packages/coding-agent/install-lock/package-lock.json",
	"packages/coding-agent/install-lock/package.json", "scripts/build-coding-agent-bundle.mjs", "biome.json", "tsconfig.json", "tsconfig.base.json",
	"scripts/downstream/diff-guard.mjs", "scripts/downstream/verify-patch-ledger.mjs", "scripts/downstream/verify-patch-ledger.test.mjs",
	"docs/downstream/patch-ledger.md", "docs/downstream/plan-b-status.md", "docs/downstream/gap-register-2026-12-03.md",
	"docs/downstream/decisions/B-05.md", "docs/downstream/decisions/B-07.md", "docs/downstream/b13-closure-report.md",
	"docs/downstream/b03-poc-exception-v1.md", "docs/downstream/b03-poc-exception-v2.md",
	"docs/downstream/b03-harness-test-exception-v3.md", "docs/downstream/b03-harness-test-exception-v4.md",
	"docs/downstream/b14-implementation-report.md", "docs/downstream/b15-implementation-report.md", "docs/downstream/b16-implementation-report.md",
	"docs/downstream/b21-implementation-report.md", "docs/downstream/b23-implementation-report.md",
	"docs/downstream/b25-implementation-report.md", "docs/downstream/b33-implementation-report.md",
];
function run(name, command, args) {
	const result = spawnSync(command, args, { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 16 * 1024 * 1024 });
	const exit = result.status;
	write(evidence, `${name}.txt`, `${result.stdout ?? ""}${result.stderr ?? ""}\n${result.error?.message ?? ""}\nEXIT ${exit}\n`);
	json(evidence, `${name}.json`, { command, args, cwd: root, exit, signal: result.signal });
	console.log(`${name}: exit ${exit}`);
	if (exit !== 0) process.exitCode = 1;
}
if (phase === "start") {
	if (existsSync(evidence) || existsSync(scratch) || existsSync(path.join(root, moduleDir))) throw new Error("B-15 scope already exists");
	mkdirSync(evidence, { recursive: true });
	mkdirSync(scratch, { recursive: true });
	json(evidence, "before.json", protectedPaths.map(fingerprint));
	run("baseline", "git", ["rev-parse", "HEAD"]);
	run("status-before", "git", ["status", "--short"]);
	run("ignore", "git", ["check-ignore", ".artifacts/b15-candidate/index.patch"]);
} else if (phase === "verify") {
	const attempt = process.argv[3];
	if (!/^[0-9]+$/.test(attempt ?? "")) throw new Error("Numeric attempt required");
	const files = readdirSync(path.join(root, moduleDir)).filter((file) => file.endsWith(".test.mjs")).map((file) => `${moduleDir}/${file}`);
	run(`tests-${attempt}`, process.execPath, ["--test", ...files]);
	run(`biome-${attempt}`, process.execPath, [require.resolve("@biomejs/biome/bin/biome"), "check", "--error-on-warnings", moduleDir]);
	// Keep production typecheck options and workspace path mappings, but select the new entry only.
	const config = { extends: "../../tsconfig.json", include: [`../../${moduleDir}/index.ts`, "../../packages/coding-agent/src/**/*.d.ts"] };
	const configName = `tsconfig-b15-${attempt}.json`;
	json(scratch, configName, config);
	run(`tsc-${attempt}`, process.execPath, [path.join(path.dirname(require.resolve("typescript/package.json")), "bin/tsc"), "--noEmit", "-p", path.join(scratch, configName)]);
} else if (phase === "finish") {
	const before = JSON.parse(readFileSync(path.join(evidence, "before.json"), "utf8"));
	const after = protectedPaths.map(fingerprint);
	const changed = after.filter((entry, i) => entry.bytes !== before[i].bytes || entry.sha256 !== before[i].sha256);
	json(evidence, "integrity.json", { checked: after.length, changed, after });
	if (changed.length) throw new Error("Protected paths changed; stop before forming candidate");
	const original = readFileSync(path.join(root, assembly), "utf8");
	const eol = original.includes("\r\n") ? "\r\n" : "\n";
	const replacements = [
		['import { type Binding, BindingMachine, executionBlock, parseBinding } from "./binding.ts";', 'import { registerExecutionGate } from "../b15-gate/index.ts";'],
		["\tconst machine = new BindingMachine();", "\tconst gate = registerExecutionGate(pi, machine);"],
		["\t\t\tconst result = await askUser(params, signal, ctx);", "\t\t\tgate.authorize(result);"],
	];
	let candidate = original;
	for (const [anchor, addition] of replacements) {
		if (original.split(anchor).length !== 2) throw new Error(`Assembly anchor changed: ${anchor}`);
		candidate = candidate.replace(anchor, `${anchor}${eol}${addition}`);
	}
	write(scratch, "index.base.ts", original);
	write(scratch, "index.candidate.ts", candidate);
	const diff = spawnSync("git", ["diff", "--no-index", "--no-ext-diff", "--", ".artifacts/b15-candidate/index.base.ts", ".artifacts/b15-candidate/index.candidate.ts"], { cwd: root, encoding: "utf8" });
	if (diff.status !== 1) throw new Error("Could not generate candidate diff");
	const patch = diff.stdout.replaceAll("a/.artifacts/b15-candidate/index.base.ts", `a/${assembly}`).replaceAll("b/.artifacts/b15-candidate/index.candidate.ts", `b/${assembly}`);
	write(scratch, "index.patch", patch);
	json(scratch, "candidate.json", { ticket: "B-15", type: "A", delta: "M", path: assembly, base: fingerprint(assembly), candidate: fingerprint(".artifacts/b15-candidate/index.candidate.ts"), patch: fingerprint(".artifacts/b15-candidate/index.patch"), applied: false });
	run("candidate-apply-check", "git", ["apply", "--check", ".artifacts/b15-candidate/index.patch"]);
	run("status-after", "git", ["status", "--short"]);
	const files = ["scripts/downstream/b15-verify.mjs", ...readdirSync(path.join(root, moduleDir)).map((file) => `${moduleDir}/${file}`), ...readdirSync(evidence).map((file) => `.artifacts/b15-local/${file}`)];
	json(evidence, "fingerprints.json", files.map(fingerprint));
	console.log(`Protected paths unchanged: ${after.length}/${after.length}`);
} else {
	throw new Error("Usage: node scripts/downstream/b15-verify.mjs start|verify <attempt>|finish");
}
