// Enforce the fixed Plan B baseline, independent path policy and exact patch inventory.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const baseline = "23b38e60d3506a7fefc2b31db65e680f4d7a8350";
// Current IMPLEMENT authorization is confined to this product slice; historical bindings stay below.
const joiAdditions = new Set([
	"packages/coding-agent/src/joi-cli.ts",
	"packages/coding-agent/src/joi/launcher.ts",
	"packages/coding-agent/src/joi/service.ts",
	"packages/coding-agent/src/joi/server.ts",
	"packages/coding-agent/src/joi/harness-runtime.ts",
	"packages/coding-agent/src/joi/harness-workflow.ts",
	"packages/coding-agent/src/joi/server-entry.ts",
	"packages/coding-agent/src/joi/settings.ts",
	"packages/coding-agent/src/joi/web/index.html",
	"packages/coding-agent/src/joi/web/app.js",
	"packages/coding-agent/test/joi/settings.test.ts",
	"packages/coding-agent/test/joi/service.test.ts",
	"packages/coding-agent/test/joi/cli.test.ts",
	"packages/coding-agent/test/joi/fixtures/faux-extension.ts",
	"packages/coding-agent/test/suite/joi-agent.test.ts",
]);
const joiWiring = new Set(["packages/coding-agent/src/config.ts"]);
const joiGatewayRetry = new Set([
	"packages/ai/src/utils/retry.ts",
	"packages/ai/test/retry.test.ts",
	"packages/ai/CHANGELOG.md",
]);
// Exact manifest paths for the ws and minimatch security updates.
const securityPins = new Set([
	"apps/p2/package.json",
	"apps/p4/package.json",
	"packages/chord/package.json",
	"packages/coding-agent/package.json",
	"package-lock.json",
]);
const joiModelNetworkAdditions = new Set([
	"packages/coding-agent/src/joi/model-networks.ts",
	"packages/coding-agent/src/joi/model-network-runtime.ts",
	"packages/coding-agent/src/joi/model-network-http.ts",
	"packages/coding-agent/src/joi/model-network-selector.ts",
	"packages/coding-agent/src/joi/model-network-capabilities.ts",
	"packages/coding-agent/test/joi/model-networks.test.ts",
	"packages/coding-agent/test/joi/model-network-runtime.test.ts",
	"packages/coding-agent/test/joi/model-network-api.test.ts",
	"packages/coding-agent/test/joi/model-network-selector.test.ts",
	"packages/coding-agent/test/joi/model-network-editor.test.ts",
]);
const joiBrandingAdditions = new Set([
	"packages/coding-agent/src/modes/interactive/components/joi-startup.ts",
	"packages/coding-agent/src/joi/edition.ts",
	"packages/coding-agent/test/joi/branding-web.test.ts",
	"packages/coding-agent/test/joi/open-browser.test.ts",
]);
const joiBrandingWiring = new Set([
	"packages/coding-agent/src/core/keybindings.ts",
	"packages/coding-agent/src/core/slash-commands.ts",
	"packages/coding-agent/src/modes/interactive/components/first-time-setup.ts",
	"packages/coding-agent/src/modes/interactive/components/pi-logo.ts",
	"packages/coding-agent/src/modes/interactive/interactive-mode.ts",
	"packages/coding-agent/src/utils/open-browser.ts",
]);
const joiLlmWiring = new Set([
	"packages/coding-agent/src/core/agent-session-services.ts",
	"packages/coding-agent/src/core/model-runtime.ts",
]);
const joiReleaseAdditions = new Set([
	"packages/coding-agent/src/joi/sdk.ts",
	"packages/coding-agent/src/joi/sdk-common.ts",
	"packages/coding-agent/src/joi/sdk-agent.ts",
	".github/workflows/joi-release.yml",
	".github/workflows/joi-sdk-release.yml",
	"packages/coding-agent/src/joi/release.ts",
	"packages/coding-agent/src/joi/self-update.ts",
	"packages/coding-agent/test/joi/release.test.ts",
]);
const joiReleaseWiring = new Set([
	".github/workflows/build-binaries.yml",
	".github/workflows/ci.yml",
	".github/workflows/env.yml",
	".github/workflows/nix.yml",
	".github/workflows/p2-mac-nightly.yml",
	".github/workflows/preview-packages.yml",
	".github/workflows/publish-model-catalog.yml",
	"packages/coding-agent/src/package-manager-cli.ts",
]);
// The owner approved the Joi task workflow, 75% compaction default, Harness-only renderers and the Joi progress update prompt rules for this release.
const joiTaskWorkflowRecord = "docs/downstream/joi-task-workflow-release.md";
const joiTaskWorkflowAdditions = new Set([
	joiTaskWorkflowRecord,
	"packages/coding-agent/src/joi/task-workflow.ts",
	"packages/coding-agent/test/joi/harness-render.test.ts",
	"packages/coding-agent/test/joi/harness-idle.test.ts",
	"packages/coding-agent/test/suite/joi-task-workflow.test.ts",
]);
const joiTaskWorkflowWiring = new Set([
	"packages/coding-agent/CHANGELOG.md",
	"packages/coding-agent/docs/compaction.md",
	"packages/coding-agent/docs/settings.md",
	"packages/coding-agent/src/core/settings-manager.ts",
	"packages/coding-agent/src/core/system-prompt.ts",
	"packages/coding-agent/test/settings-manager-compaction.test.ts",
	"packages/coding-agent/test/system-prompt.test.ts",
]);
const joiUpgradeRecord = "docs/downstream/joi-v1.8.0-upgrade.md";
const joiUpgradeAdditions = new Set([
	joiUpgradeRecord,
	"docs/downstream/catalog/v1.8.0/lock.json",
	"docs/downstream/catalog/v1.8.0/models.all.json",
	"packages/coding-agent/src/joi/transcript.ts",
	"packages/coding-agent/src/joi/transcript-groups.ts",
	"packages/coding-agent/test/joi/transcript.test.ts",
	"packages/coding-agent/test/joi/harness-runtime.test.ts",
]);
// Backport only the two Chord example fixes from upstream 7175d0663 until the next baseline.
const chordExampleFixes = new Set([
	"packages/chord/test/examples/39-browser-build/main.ts",
	"packages/chord/test/examples/49-plugin-api/main.ts",
]);
const joiTranscriptWiring = new Set([
	"packages/coding-agent/src/modes/interactive/components/assistant-message.ts",
	"packages/coding-agent/src/modes/interactive/components/tool-execution.ts",
]);
// The owner approved versioning the AGENTS.md HarnessL3 boundary and the .harness project model.
const joiHarnessModelRecord = "docs/downstream/joi-harness-model.md";
const joiHarnessModelAdditions = new Set([
	joiHarnessModelRecord,
	".agents/skills/joi-harness-update/SKILL.md",
	".harness/project.json",
	".harness/aliases.json",
	".harness/evidence.json",
	".harness/model/main.c4",
]);
const joiHarnessModelWiring = new Set(["AGENTS.md"]);
// The owner approved registering the rewritten root README on 2026-12-10; upstream Pi text stays below the Joi section.
const joiReadmeRecord = "docs/downstream/joi-readme.md";
const joiReadmeWiring = new Set(["README.md"]);
// The owner approved shipping subagent as a built-in extension and removing the example it replaces on 2026-12-10.
const joiSubagentRecord = "docs/downstream/joi-subagent-release.md";
const joiSubagentAdditions = new Set([
	"packages/coding-agent/src/extensions/subagent/README.md",
	"packages/coding-agent/src/extensions/subagent/agents.ts",
	"packages/coding-agent/src/extensions/subagent/default-agents.ts",
	"packages/coding-agent/src/extensions/subagent/index.ts",
	"packages/coding-agent/src/extensions/subagent/pi-invocation.ts",
	"packages/coding-agent/src/extensions/subagent/workflows.ts",
]);
const joiSubagentWiring = new Set([
	"packages/coding-agent/docs/extensions.md",
	"packages/coding-agent/examples/README.md",
	"packages/coding-agent/examples/extensions/README.md",
	"packages/coding-agent/examples/tsconfig.json",
	"packages/coding-agent/test/subagent-extension.test.ts",
	"packages/coding-agent/test/suite/regressions/8261-subagent-project-trust.test.ts",
]);
const joiSubagentRemovals = new Set([
	"packages/coding-agent/examples/extensions/subagent/README.md",
	"packages/coding-agent/examples/extensions/subagent/agents.ts",
	"packages/coding-agent/examples/extensions/subagent/agents/planner.md",
	"packages/coding-agent/examples/extensions/subagent/agents/reviewer.md",
	"packages/coding-agent/examples/extensions/subagent/agents/scout.md",
	"packages/coding-agent/examples/extensions/subagent/agents/worker.md",
	"packages/coding-agent/examples/extensions/subagent/index.ts",
	"packages/coding-agent/examples/extensions/subagent/prompts/implement-and-review.md",
	"packages/coding-agent/examples/extensions/subagent/prompts/implement.md",
	"packages/coding-agent/examples/extensions/subagent/prompts/scout-and-plan.md",
]);
// The owner approved the shell watchdog and its per-call abort seam on 2026-12-12.
const joiWatchdogRecord = "docs/downstream/joi-watchdog-release.md";
const joiWatchdogAdditions = new Set([
	joiWatchdogRecord,
	"packages/coding-agent/src/joi/tool-watchdog.ts",
	"packages/coding-agent/test/joi/tool-watchdog.test.ts",
]);
const joiWatchdogWiring = new Set([
	"packages/agent/CHANGELOG.md",
	"packages/agent/src/agent-loop.ts",
	"packages/agent/src/agent.ts",
	"packages/agent/src/types.ts",
	"packages/agent/test/agent-loop.test.ts",
	"packages/agent/test/agent.test.ts",
	"packages/coding-agent/src/core/agent-session.ts",
	"packages/coding-agent/src/core/extensions/runner.ts",
	"packages/coding-agent/src/core/extensions/types.ts",
	"packages/coding-agent/test/extensions-runner.test.ts",
	"packages/coding-agent/test/trigger-compact-extension.test.ts",
]);
const protectedHashes = {
	"docs/plan-b-baseline.md": "6ed897cf51188afc490d3222fcc8169bfbc5e0861abd1ac90b3fb5e7200511bd",
	"docs/plan-b-build-log.md": "7c7e476d32f651cac19fa98195dd408f26a1eafaac56cb1659fd43e8a6e28a91",
	"docs/plan-b-gap-register.md": "d4c0e2004451e124763ae62f9580a1e04b14466d85c2b26e00366729ab7a3fe3",
	"docs/plan-b-tickets.md": "6cf1cd0409eb76981bf4a8a2258f7ca312a4a77a64060de51b6fb009ebea0a1f",
	"docs/plan-b-tickets-digest.md": "feaf1afd4ab45f86e7f5f3940dfb4b2301319cdba65a16c626ce8887cf63eaa2",
	"tools/l3/environment.mjs": "112a99642bddca75dc865f5f11f93a0a79d8bad075e7110ca2422ce59db727e9",
	"tools/l3/environment.test.mjs": "d6cc40a781949168452469bb45afd44d08aafb9f9e0b04b270f03ccd96177d9e",
	"tools/l3/health.test.mjs": "ee71ce97b33a1c4a3d1c3cc0e67485235d78d22a838c054088ea6d6d2ccc05f9",
	"tools/l3/manage.mjs": "76f65eed129409fa5822af8121b0d3e4245061e24f46bfd2ba068c210770373a",
};

// Independent review work_f73f5338 fixes this v1 set; the editable record cannot extend it.
const pocFiles = {
	"poc/b05-extension-events/events.test.ts": ["82e78c45d3e4ee94b40ca0109147f22e4e676cac8983f4faa97363198229a9db", 20264, "B-05"],
	"poc/b05-extension-events/faults.ts": ["bcee9fd925dd0a0d77a56c982e0348f7c1d6caff58990454813ddbd4d9140193", 1787, "B-05"],
	"poc/b05-extension-events/harness-extension.ts": ["7d7967e79cc8e303d8fbf92ef5d4a9ee214398e2c1eada0378291d988fbfd88f", 9440, "B-05"],
	"poc/b05-extension-events/run.mjs": ["8a9cfa93e0ca7c98c17b6573602c7efd8fd4e0f2039d6bf6c08d488336e6d61e", 3794, "B-05"],
	"poc/b05-extension-events/trace.ts": ["a64928f63aa71d1ac6f60480efd5dacfe030c77eec8fe5b6a028de9583b4a384", 2758, "B-05"],
	"poc/b06-tui-widgets/run.mjs": ["3ff9a984a0896bdffa2daf056a5bd0e11aa892ea109225a398ed455a54233ea0", 3017, "B-06"],
	"poc/b06-tui-widgets/widget.test.ts": ["6a01f07eb45c021dae50463a08d496b66f05fea15fc93a53fa963624980054c1", 7850, "B-06"],
	"poc/b06-tui-widgets/widget.ts": ["395ecdbb8fd76c28c1aa48fd4e564276b8f456972531603192dd9aa3862bbdb2", 3433, "B-06"],
	"poc/b09-model-auth/run.mjs": ["d3893f848f451560a8c00034599652c964acb3e1b104b162b0b8d6ebab674da2", 3463, "B-09"],
	"poc/b09-model-auth/snapshot.test.ts": ["8a5dd1c1e1eaf56cda2e3e22e8333e631c58e5c81bd47ac8c297039a51fe7b67", 10020, "B-09"],
};
const pocRecord = "docs/downstream/b03-poc-exception-v1.md";

// Owner-approved v2 bindings are independent of the editable record and ledger.
const ptyFiles = {
	"poc/b06-tui-widgets/package.json": ["c0060c824ad1917096046c28c1bc0a512ca5e5c42bdd1e55c20c57d9367db909", 153],
	"poc/b06-tui-widgets/package-lock.json": ["d3a7ae808498729b785c270fdbc6c3422ed5f02a508a38dedcaac2262168edce", 1287],
	"poc/b06-tui-widgets/pty-extension.ts": ["4c50d5c3e07f235b59628a1eb921543dc7c622a7c65a6ef052901c0c87aa15b6", 1170],
	"poc/b06-tui-widgets/real-pty.mjs": ["9f5b81d2d328461ff0fa7da8acf1bccf094ca4c43abc365f59339cefed42b428", 6126],
	"poc/b06-tui-widgets/verify-real-pty.mjs": ["321e9366794d262671cdd8f9dbac39c7fabd710c50afc7f4257e7ed0644ec612", 2995],
};
const ptyRecord = "docs/downstream/b03-poc-exception-v2.md";

// Owner authorization REQ-CON-B10-V3-EXCEPTION fixes this set, not the record or ledger.
const harnessFiles = {
	"packages/coding-agent/test/harness-extension.test.ts": ["fae4f5dbf87b9222b19ae44dbbe765087afed68e206b07cd8dcf2cc3b430c597", 3476],
};
const harnessRecord = "docs/downstream/b03-harness-test-exception-v3.md";

// Owner's 2026-12-03 B-13 exact decision package fixes current bytes independently of records.
// The owner re-bound the ask-user test on 2026-12-10 after the timeout, free-input and inline-input changes.
const v4Files = {
	"packages/coding-agent/test/harness-ask-user.test.ts": ["4d42b7b4f57f840707fc65e0d1c774a29fedb112856282d740bfa099c86e1fa0", 10502],
	"packages/coding-agent/test/harness-extension.test.ts": ["9bf25a1cbc8fcba8a9d2732c3457f1fb3ed577ef6ce896f37ee61fb48882eec0", 3426],
};
const v4Record = "docs/downstream/b03-harness-test-exception-v4.md";
const revisionsV4 = [
	{ id: "PATCH-352", path: "packages/coding-agent/src/extensions/harness/downstream/index.ts", ticket: "B-13", type: "A", bytes: 7329, sha256: "4dee137f67eecb67d992c4400ed3cd7f81cc0b54e19d0d05337952cd178ef7c8" },
	{ id: "PATCH-359", path: "packages/coding-agent/test/harness-extension.test.ts", ticket: "B-13", type: "A", bytes: 3426, sha256: "9bf25a1cbc8fcba8a9d2732c3457f1fb3ed577ef6ce896f37ee61fb48882eec0" },
];

try {
	const args = process.argv.slice(2);
	let base = baseline;
	let explain = false;
	for (let i = 0; i < args.length; i++) {
		if (args[i] === "--explain") explain = true;
		else if (args[i] === "--base" && args[i + 1]) base = args[++i];
		else throw new Error(`Unknown or incomplete argument: ${args[i]}`);
	}
	if (git("rev-parse", "--verify", `${base}^{commit}`).trim() !== baseline) throw new Error("Base must resolve to fixed v1.10.0 SHA; fetch baseline history/tags, do not reset the base");
	const errors = [];
	const bindings = jsonBlock("docs/downstream/b03-exception.md");
	if (Object.keys(bindings).length !== 9) errors.push("Exception record must contain exactly nine bindings");
	for (const [path, hash] of Object.entries(protectedHashes)) {
		if (bindings[path] !== hash) errors.push(`Exception record changed: ${path}`);
		if (!lstatSync(resolve(root, path)).isFile() || createHash("sha256").update(readFileSync(resolve(root, path))).digest("hex") !== hash) errors.push(`Protected byte hash mismatch: ${path}`);
	}
	// Compare both index and worktree to the baseline: staged changes cannot hide behind a worktree revert.
	const changes = new Map();
	for (const flags of [[], ["--cached"]]) {
		const fields = git("diff", ...flags, "--name-status", "--no-renames", "-z", base, "--").split("\0");
		for (let i = 0; i < fields.length - 1; i += 2) {
			const [type, path] = [fields[i], fields[i + 1]];
			if (!["A", "M", "D"].includes(type)) errors.push(`Unsupported change ${type}: ${path}`);
			if (changes.has(path) && changes.get(path) !== type) errors.push(`Index/worktree disagree: ${path}; reconcile before validation`);
			changes.set(path, type);
		}
	}
	for (const path of git("ls-files", "--others", "--exclude-standard", "-z").split("\0").filter(Boolean)) changes.set(path, "A");
	const pocBindings = jsonBlock(pocRecord);
	if (!pocBindings || Array.isArray(pocBindings) || typeof pocBindings !== "object" || Object.keys(pocBindings).length !== 10) throw new Error("PoC record must contain exactly ten bindings");
	for (const [path, [hash, size, ticket]] of Object.entries(pocFiles)) {
		const binding = pocBindings[path];
		if (binding?.sha256 !== hash || binding?.bytes !== size || binding?.ticket !== ticket || binding?.type !== "A") errors.push(`PoC record changed: ${path}`);
		if (changes.get(path) !== "A" || !lstatSync(resolve(root, path)).isFile()) errors.push(`PoC requires added regular file: ${path}`);
		const bytes = readFileSync(resolve(root, path));
		if (bytes.length !== size || createHash("sha256").update(bytes).digest("hex") !== hash) errors.push(`PoC byte hash mismatch: ${path}`);
	}
	const ptyBindings = jsonBlock(ptyRecord);
	// The v2 record is an untrusted file boundary; its keys cannot extend policy.
	if (!ptyBindings || Array.isArray(ptyBindings) || typeof ptyBindings !== "object" || Object.keys(ptyBindings).length !== 5 || Object.keys(ptyBindings).some(path => !Object.hasOwn(ptyFiles, path))) throw new Error("PTY record must contain exactly five approved bindings");
	for (const [path, [hash, size]] of Object.entries(ptyFiles)) {
		const binding = ptyBindings[path];
		if (!binding || Object.keys(binding).length !== 4 || binding.sha256 !== hash || binding.bytes !== size || binding.ticket !== "B-06" || binding.type !== "A") errors.push(`PTY record changed: ${path}`);
		if (changes.get(path) !== "A" || !lstatSync(resolve(root, path)).isFile()) errors.push(`PTY requires added regular file: ${path}`);
		const bytes = readFileSync(resolve(root, path));
		if (bytes.length !== size || createHash("sha256").update(bytes).digest("hex") !== hash) errors.push(`PTY byte hash mismatch: ${path}`);
	}
	// The v3 record is an untrusted file boundary; neither keys nor metadata confer authorization.
	if (!lstatSync(resolve(root, harnessRecord)).isFile()) throw new Error("Harness record requires regular file");
	const harnessBindings = jsonBlock(harnessRecord);
	if (!harnessBindings || Array.isArray(harnessBindings) || typeof harnessBindings !== "object" || Object.keys(harnessBindings).length !== 1 || Object.keys(harnessBindings).some(path => !Object.hasOwn(harnessFiles, path))) throw new Error("Harness record must contain exactly one approved binding");
	for (const [path, [hash, size]] of Object.entries(harnessFiles)) {
		const binding = harnessBindings[path];
		if (!binding || Object.keys(binding).length !== 4 || binding.sha256 !== hash || binding.bytes !== size || binding.ticket !== "B-10" || binding.type !== "A") errors.push(`Harness record changed: ${path}`);
		if (changes.get(path) !== "A" || !lstatSync(resolve(root, path)).isFile()) throw new Error(`Harness requires added regular file: ${path}`);
	}
	// v3 metadata remains mandatory; v4 alone authorizes current file bytes.
	if (!lstatSync(resolve(root, v4Record)).isFile()) throw new Error("v4 record requires regular file");
	const v4Bindings = jsonBlock(v4Record);
	if (!v4Bindings || Array.isArray(v4Bindings) || typeof v4Bindings !== "object" || Object.keys(v4Bindings).length !== 2 || Object.keys(v4Bindings).some(path => !Object.hasOwn(v4Files, path))) throw new Error("v4 record must contain exactly two approved bindings");
	for (const [path, [hash, size]] of Object.entries(v4Files)) {
		const binding = v4Bindings[path];
		if (!binding || typeof binding !== "object" || Array.isArray(binding) || Object.keys(binding).length !== 4 || binding.sha256 !== hash || binding.bytes !== size || binding.ticket !== "B-13" || binding.type !== "A") errors.push(`v4 record changed: ${path}`);
		if (changes.get(path) !== "A" || !lstatSync(resolve(root, path)).isFile()) throw new Error(`v4 requires added regular file: ${path}`);
		const bytes = readFileSync(resolve(root, path));
		if (bytes.length !== size || createHash("sha256").update(bytes).digest("hex") !== hash) errors.push(`Harness byte hash mismatch: ${path}`);
	}
	const revisionBlocks = [...readFileSync(resolve(root, "docs/downstream/patch-ledger.md"), "utf8").matchAll(/```ledger-revisions-v4\r?\n([\s\S]*?)\r?\n```/g)];
	if (revisionBlocks.length !== 1) throw new Error("Expected one ledger-revisions-v4 block");
	const revisions = JSON.parse(revisionBlocks[0][1]);
	if (!Array.isArray(revisions) || revisions.length !== 2) throw new Error("v4 revisions require exactly two entries");
	for (const [i, expected] of revisionsV4.entries()) {
		const actual = revisions[i];
		if (!actual || typeof actual !== "object" || Array.isArray(actual) || Object.keys(actual).length !== 6 || Object.entries(expected).some(([key, value]) => actual[key] !== value)) throw new Error(`v4 revision changed: ${expected.id}`);
		const bytes = readFileSync(resolve(root, expected.path));
		if (bytes.length !== expected.bytes || createHash("sha256").update(bytes).digest("hex") !== expected.sha256) errors.push(`v4 revision byte hash mismatch: ${expected.path}`);
	}
	const entries = jsonBlock("docs/downstream/patch-ledger.md");
	if (!Array.isArray(entries)) throw new Error("Ledger JSON must be an array");
	const recorded = new Map();
	const ids = new Set();
	for (const entry of entries) {
		// The Markdown JSON block is an untrusted file boundary, not an authorization policy.
		for (const field of ["id", "ticket", "path", "type", "reason", "status", "test", "removal", "upstream", "authorization"]) {
			if (typeof entry?.[field] !== "string" || !entry[field].trim()) errors.push(`Missing ${field}: ${entry?.path ?? "unknown entry"}`);
		}
		if (ids.has(entry.id) || recorded.has(entry.path)) errors.push(`Duplicate ledger id/path: ${entry.path}`);
		ids.add(entry.id);
		recorded.set(entry.path, entry);
		if (changes.get(entry.path) !== entry.type) errors.push(`Stale/type mismatch ledger entry: ${entry.path} (${entry.type}, actual ${changes.get(entry.path) ?? "unchanged"})`);
	}
	const counts = { addition: 0, small: 0, exception: 0, forbidden: 0, unknown: 0 };
	const touched = [];
	for (const [path, type] of changes) {
		const category = classify(path, type);
		counts[category]++;
		if (type !== "A") touched.push(path);
		if (category === "forbidden" || category === "unknown") errors.push(`${category} path: ${path}; stop and obtain independent scope approval, ledger cannot authorize it`);
		const entry = recorded.get(path);
		if (!entry) errors.push(`Unregistered change: ${path}; add exact path/type and required fields to patch-ledger.md`);
		if ((joiAdditions.has(path) || joiWiring.has(path)) && entry?.authorization !== "docs/downstream/joi-agent-contract.md") errors.push(`Missing Joi product authorization reference: ${path}`);
		if (joiModelNetworkAdditions.has(path) && entry?.authorization !== "docs/downstream/joi-model-network-contract.md") errors.push(`Missing Joi model network authorization reference: ${path}`);
		if ((joiBrandingAdditions.has(path) || joiBrandingWiring.has(path)) && entry?.authorization !== "docs/downstream/joi-cli-branding-web.md") errors.push(`Missing Joi branding authorization reference: ${path}`);
		if (joiLlmWiring.has(path) && entry?.authorization !== "docs/downstream/joi-agent-implementation-report.md") errors.push(`Missing Joi llm integration authorization reference: ${path}`);
		if ((joiReleaseAdditions.has(path) || joiReleaseWiring.has(path)) && entry?.authorization !== "docs/downstream/joi-release.md") errors.push(`Missing Joi release authorization reference: ${path}`);
		if ((joiTaskWorkflowAdditions.has(path) || joiTaskWorkflowWiring.has(path)) && entry?.authorization !== joiTaskWorkflowRecord) errors.push(`Missing Joi task workflow authorization reference: ${path}`);
		if ((joiUpgradeAdditions.has(path) || joiTranscriptWiring.has(path)) && entry?.authorization !== joiUpgradeRecord) errors.push(`Missing Joi upgrade authorization reference: ${path}`);
		if (chordExampleFixes.has(path) && entry?.authorization !== "docs/downstream/joi-v1.10.0-upgrade.md") errors.push(`Missing Chord example backport reference: ${path}`);
		if ((joiHarnessModelAdditions.has(path) || joiHarnessModelWiring.has(path)) && entry?.authorization !== joiHarnessModelRecord) errors.push(`Missing Joi harness model authorization reference: ${path}`);
		if (joiReadmeWiring.has(path) && entry?.authorization !== joiReadmeRecord) errors.push(`Missing Joi README authorization reference: ${path}`);
		if ((joiSubagentAdditions.has(path) || joiSubagentWiring.has(path) || joiSubagentRemovals.has(path)) && entry?.authorization !== joiSubagentRecord) errors.push(`Missing Joi subagent authorization reference: ${path}`);
		if ((joiWatchdogAdditions.has(path) || joiWatchdogWiring.has(path)) && entry?.authorization !== joiWatchdogRecord) errors.push(`Missing Joi watchdog authorization reference: ${path}`);
		if (category === "exception" && entry?.authorization !== "docs/downstream/b03-exception.md") errors.push(`Missing exception authorization: ${path}`);
		if (Object.hasOwn(pocFiles, path) && entry?.authorization !== pocRecord) errors.push(`Missing PoC authorization reference: ${path}`);
		if (Object.hasOwn(ptyFiles, path) && entry?.authorization !== ptyRecord) errors.push(`Missing PTY authorization reference: ${path}`);
		if (Object.hasOwn(harnessFiles, path) && entry?.authorization !== harnessRecord) errors.push(`Missing Harness authorization reference: ${path}`);
		if (Object.hasOwn(v4Files, path) && !Object.hasOwn(harnessFiles, path) && (entry?.id !== "PATCH-389" || entry?.ticket !== "B-13" || entry?.authorization !== v4Record)) errors.push(`Missing v4 authorization reference: ${path}`);
		if (type !== "D" && !lstatSync(resolve(root, path)).isFile()) errors.push(`Non-regular file rejected: ${path}`);
		if (explain) console.log(`${type} ${category} ${path}`);
	}
	console.log(`BASE ${baseline}\nCHANGES ${changes.size} LEDGER ${entries.length}\nCOUNTS ${JSON.stringify(counts)}\nUPSTREAM_FILES\n${touched.join("\n")}\nPROTECTED_HASHES 9 checked`);
	console.log("POC_HASHES 10 checked");
	console.log("PTY_HASHES 5 checked");
	for (const error of errors) console.error(`FAIL ${error}`);
	if (errors.length) process.exitCode = 1;
	else console.log("PASS exact bidirectional inventory, independent path policy and nine byte hashes");
} catch (error) {
	console.error(`FAIL ${error.message}`);
	process.exitCode = 1;
}

function git(...args) {
	return execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
}

function jsonBlock(path) {
	const matches = [...readFileSync(resolve(root, path), "utf8").matchAll(/```json\r?\n([\s\S]*?)\r?\n```/g)];
	if (matches.length !== 1) throw new Error(`Expected one JSON block: ${path}`);
	return JSON.parse(matches[0][1]);
}

function classify(path, type) {
	// Ticket paths are coding-agent-relative; also reject their literal root spellings.
	const local = path.startsWith("packages/coding-agent/") ? path.slice("packages/coding-agent/".length) : path;
	// Joi's explicit product requirements authorize only these exact seams; other native-core restrictions remain.
	if (type === "A" && joiReleaseAdditions.has(path)) return "addition";
	if (type === "M" && joiReleaseWiring.has(path)) return "small";
	if (type === "A" && joiTaskWorkflowAdditions.has(path)) return "addition";
	if (type === "A" && joiUpgradeAdditions.has(path)) return "addition";
	if (type === "M" && joiTranscriptWiring.has(path)) return "small";
	if (type === "A" && joiHarnessModelAdditions.has(path)) return "addition";
	if (type === "M" && joiHarnessModelWiring.has(path)) return "small";
	if (type === "M" && joiReadmeWiring.has(path)) return "small";
	if (type === "A" && joiSubagentAdditions.has(path)) return "addition";
	if (type === "M" && joiSubagentWiring.has(path)) return "small";
	if (type === "D" && joiSubagentRemovals.has(path)) return "small";
	if (type === "A" && joiWatchdogAdditions.has(path)) return "addition";
	if (type === "M" && joiWatchdogWiring.has(path)) return "small";
	if (type === "M" && joiTaskWorkflowWiring.has(path)) return "small";
	if (type === "A" && (joiModelNetworkAdditions.has(path) || joiBrandingAdditions.has(path))) return "addition";
	if (type === "M" && (joiBrandingWiring.has(path) || joiLlmWiring.has(path))) return "small";
	if (path.startsWith("packages/tui/") || ["src/modes/interactive/interactive-mode.ts", "src/core/agent-session.ts", "src/core/session-manager.ts", "src/core/extensions/types.ts"].includes(local) || local.startsWith("src/core/tools/")) return "forbidden";
	if (Object.hasOwn(protectedHashes, path)) return "exception";
	if (type === "A" && joiAdditions.has(path)) return "addition";
	if (type === "M" && joiWiring.has(path)) return "small";
	if (type === "M" && joiGatewayRetry.has(path)) return "small";
	if (type === "M" && securityPins.has(path)) return "small";
	if (type === "M" && chordExampleFixes.has(path)) return "small";
	if (type === "A" && Object.hasOwn(pocFiles, path)) return "addition";
	if (type === "A" && Object.hasOwn(ptyFiles, path)) return "addition";
	if (type === "A" && Object.hasOwn(harnessFiles, path)) return "addition";
	if (type === "A" && Object.hasOwn(v4Files, path)) return "addition";
	if (path === ".github/workflows/downstream-ci.yml" || path === "package.json") return "small";
	if (type === "A" && (path.startsWith("scripts/downstream/") || path.startsWith("docs/downstream/") || local.startsWith("src/extensions/harness/"))) return "addition";
	if (type === "M" && (["src/extensions/index.ts"].includes(local) || ["scripts/build-coding-agent-bundle.mjs", "scripts/publish.mjs", "scripts/sync-versions.js"].includes(path) || path.startsWith("packages/coding-agent/install-lock/"))) return "small";
	return "unknown";
}
