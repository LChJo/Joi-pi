// Exercise the verifier against an isolated clone of the real official baseline and current downstream files.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const root = fileURLToPath(new URL("../../", import.meta.url));

test("real baseline clone: inventory, policy, protected hashes and recovery", () => {
	mkdirSync(join(root, ".artifacts"), { recursive: true });
	const temp = mkdtempSync(join(root, ".artifacts/b03-test-"));
	const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
	try {
		const clone = join(temp, "repo");
		git("clone", "--quiet", "--shared", "--no-checkout", root, clone);
		const baseline = "867444aa64f64a5dd69efe74a620530fa5fd37ea";
		execFileSync("git", ["read-tree", baseline], { cwd: clone });
		const archive = execFileSync("git", ["archive", baseline], { cwd: root, maxBuffer: 128 * 1024 * 1024 });
		execFileSync("tar", ["-xf", "-"], { cwd: clone, input: archive });
		const ledgerPath = "docs/downstream/patch-ledger.md";
		const ledger = readFileSync(join(root, ledgerPath), "utf8");
		const entries = JSON.parse(ledger.match(/```json\r?\n([\s\S]*?)\r?\n```/)[1]);
		// A removed path has no current bytes to hash; the copy loop below deletes it from the baseline tree instead.
		const hashes = entries.filter(entry => entry.type !== "D").map(entry => [entry.path, createHash("sha256").update(readFileSync(join(root, entry.path))).digest("hex")]);
		const status = git("status", "--porcelain");
		for (const entry of entries) {
			const target = join(clone, entry.path);
			if (entry.type === "D") rmSync(target);
			else {
				mkdirSync(dirname(target), { recursive: true });
				copyFileSync(join(root, entry.path), target);
			}
		}
		const run = (label, expected, pattern) => {
			const result = spawnSync(process.execPath, ["scripts/downstream/verify-patch-ledger.mjs", "--base", baseline, "--explain"], { cwd: clone, encoding: "utf8" });
			assert.ifError(result.error);
			console.log(`CASE ${label} COMMAND node scripts/downstream/verify-patch-ledger.mjs --base ${baseline} --explain EXIT_CODE=${result.status}\n${result.stdout}${result.stderr}`);
			assert.equal(result.status, expected);
			if (pattern) assert.match(result.stdout + result.stderr, pattern);
		};
		run("clean", 0);
		const recordPath = join(clone, "docs/downstream/b03-poc-exception-v1.md");
		const record = readFileSync(recordPath, "utf8");
		const bindings = JSON.parse(record.match(/```json\r?\n([\s\S]*?)\r?\n```/)[1]);
		const writeRecord = value => writeFileSync(recordPath, record.replace(/```json\r?\n[\s\S]*?\r?\n```/, `\`\`\`json\n${JSON.stringify(value)}\n\`\`\``));
		const unknown = "poc/unapproved.ts";
		writeFileSync(join(clone, unknown), "unapproved");
		writeFileSync(join(clone, ledgerPath), ledger.replace(/```json\r?\n[\s\S]*?\r?\n```/, `\`\`\`json\n${JSON.stringify([...entries, { ...entries[0], id: "unknown", path: unknown, type: "A" }])}\n\`\`\``));
		run("registered unknown still rejected", 1, /unknown path: poc\/unapproved.ts/);
		writeRecord({ ...bindings, [unknown]: { ...Object.values(bindings)[0] } });
		run("record extra key cannot authorize", 1, /exactly ten bindings/);
		rmSync(join(clone, unknown));
		writeFileSync(join(clone, ledgerPath), ledger);
		writeFileSync(recordPath, record);
		const pocPath = "poc/b05-extension-events/faults.ts";
		const poc = readFileSync(join(clone, pocPath));
		const changed = Buffer.from(poc);
		changed[0] ^= 1;
		writeFileSync(join(clone, pocPath), changed);
		writeFileSync(join(clone, ledgerPath), ledger.replace('固定字节故障注入', '声称已更新字节'));
		run("poc byte mutation despite ledger update", 1, /PoC byte hash mismatch/);
		writeFileSync(join(clone, pocPath), poc);
		writeFileSync(join(clone, ledgerPath), ledger);
		writeRecord({ ...bindings, [pocPath]: { ...bindings[pocPath], sha256: "0".repeat(64) } });
		run("record hash mutation", 1, /PoC record changed/);
		writeFileSync(recordPath, "```json\n{}\n```\n");
		run("record malformed schema", 1, /exactly ten bindings/);
		rmSync(recordPath);
		run("record missing", 1, /ENOENT/);
		writeFileSync(recordPath, record);
		rmSync(join(clone, pocPath));
		run("poc missing", 1, /ENOENT/);
		writeFileSync(join(clone, pocPath), poc);
		const original = readFileSync(join(clone, "README.md"));
		const unregistered = join(clone, "CONTRIBUTING.md");
		const unregisteredBytes = readFileSync(unregistered);
		appendFileSync(unregistered, "\nB03 negative fixture\n");
		run("unregistered tracked change", 1, /Unregistered change: CONTRIBUTING.md/);
		writeFileSync(unregistered, unregisteredBytes);
		// The registered README keeps its own authorization reference; a ledger edit cannot replace it.
		const forgedReadme = entries.map(entry => entry.path === "README.md" ? { ...entry, authorization: ledgerPath } : entry);
		writeFileSync(join(clone, ledgerPath), ledger.replace(/```json\r?\n([\s\S]*?)\r?\n```/, `\`\`\`json\n${JSON.stringify(forgedReadme)}\n\`\`\``));
		run("README ledger self authorization", 1, /Missing Joi README authorization reference/);
		writeFileSync(join(clone, ledgerPath), ledger);
		const protectedPath = join(clone, "docs/plan-b-gap-register.md");
		const protectedBytes = readFileSync(protectedPath);
		appendFileSync(protectedPath, "\n");
		run("protected byte mutation", 1, /Protected byte hash mismatch: docs\/plan-b-gap-register.md/);
		writeFileSync(protectedPath, protectedBytes);
		writeFileSync(join(clone, "docs/downstream/unregistered.md"), "unregistered");
		run("unregistered allowed addition", 1, /Unregistered change: docs\/downstream\/unregistered.md/);
		rmSync(join(clone, "docs/downstream/unregistered.md"));
		writeFileSync(join(clone, ledgerPath), ledger.replace('"reason":', '"missingReason":'));
		run("missing required field", 1, /Missing reason/);
		writeFileSync(join(clone, ledgerPath), ledger);
		const forbidden = "packages/tui/src/index.ts";
		const forbiddenBytes = readFileSync(join(clone, forbidden));
		appendFileSync(join(clone, forbidden), "\n");
		const forged = [...entries, { ...entries[0], id: "forged", path: forbidden, type: "M" }];
		writeFileSync(join(clone, ledgerPath), ledger.replace(/```json\r?\n[\s\S]*?\r?\n```/, `\`\`\`json\n${JSON.stringify(forged)}\n\`\`\``));
		run("ledger cannot authorize forbidden path", 1, /forbidden path: packages\/tui\/src\/index.ts/);
		writeFileSync(join(clone, forbidden), forbiddenBytes);
		writeFileSync(join(clone, ledgerPath), ledger);
		const ptyRecordPath = join(clone, "docs/downstream/b03-poc-exception-v2.md");
		const ptyRecord = readFileSync(ptyRecordPath);
		const ptyPath = join(clone, "poc/b06-tui-widgets/real-pty.mjs");
		const ptyBytes = readFileSync(ptyPath);
		appendFileSync(ptyPath, "\n");
		run("v2 authorized path unauthorized bytes", 1, /PTY byte hash mismatch/);
		writeFileSync(ptyPath, ptyBytes);
		writeFileSync(ptyRecordPath, "```json\n{}\n```\n");
		run("v2 malformed record", 1, /exactly five approved bindings/);
		rmSync(ptyRecordPath);
		run("v2 missing record", 1, /ENOENT/);
		writeFileSync(ptyRecordPath, ptyRecord);
		const ptyBindings = JSON.parse(ptyRecord.toString().match(/```json\r?\n([\s\S]*?)\r?\n```/)[1]);
		const extended = { ...ptyBindings, "poc/b06-tui-widgets/unapproved.mjs": Object.values(ptyBindings)[0] };
		writeFileSync(ptyRecordPath, `\`\`\`json\n${JSON.stringify(extended)}\n\`\`\`\n`);
		run("v2 record extra path cannot authorize", 1, /exactly five approved bindings/);
		writeFileSync(ptyRecordPath, ptyRecord);
		const v4Path = join(clone, "docs/downstream/b03-harness-test-exception-v4.md");
		const v4Record = readFileSync(v4Path, "utf8");
		const v4Bindings = JSON.parse(v4Record.match(/```json\r?\n([\s\S]*?)\r?\n```/)[1]);
		const ask = "packages/coding-agent/test/harness-ask-user.test.ts";
		const writeV4 = value => writeFileSync(v4Path, `\`\`\`json\n${JSON.stringify(value)}\n\`\`\`\n`);
		for (const [label, value] of [["null", null], ["array", []], ["empty", {}], ["extra path", { ...v4Bindings, "outside.ts": v4Bindings[ask] }], ["traversal", { "../escape": v4Bindings[ask], [ask]: v4Bindings[ask] }], ["glob", { "packages/coding-agent/test/*.ts": v4Bindings[ask], [ask]: v4Bindings[ask] }], ["prefix", { "packages/coding-agent/test/": v4Bindings[ask], [ask]: v4Bindings[ask] }]]) {
			writeV4(value);
			run(`v4 ${label}`, 1, /exactly two approved bindings/);
		}
		for (const path of Object.keys(v4Bindings)) {
			for (const [field, value] of [["ticket", "B-14"], ["type", "M"], ["bytes", 6493], ["bytes", "6492"], ["sha256", "0".repeat(64)], ["extra", true]]) {
				writeV4({ ...v4Bindings, [path]: { ...v4Bindings[path], [field]: value } });
				run(`v4 ${path} binding ${field}=${value}`, 1, /v4 record changed/);
			}
			const file = join(clone, path);
			const bytes = readFileSync(file);
			const changed = Buffer.from(bytes);
			changed[0] ^= 1;
			writeFileSync(v4Path, v4Record);
			writeFileSync(file, changed);
			run(`v4 ${path} same size SHA mutation`, 1, /Harness byte hash mismatch/);
			writeFileSync(file, Buffer.concat([bytes, Buffer.from("\n")]));
			run(`v4 ${path} size mutation`, 1, /Harness byte hash mismatch/);
			writeFileSync(file, bytes);
		}
		writeFileSync(v4Path, "```json\n{\n```\n");
		run("v4 malformed JSON", 1, /FAIL/);
		writeFileSync(v4Path, v4Record + "\n```json\n{}\n```\n");
		run("v4 duplicate blocks", 1, /Expected one JSON block/);
		rmSync(v4Path);
		run("v4 missing record", 1, /ENOENT/);
		writeFileSync(v4Path, v4Record);
		const forgedV4 = entries.map(entry => entry.path === ask ? { ...entry, authorization: ledgerPath } : entry);
		writeFileSync(join(clone, ledgerPath), ledger.replace(/```json\r?\n[\s\S]*?\r?\n```/, `\`\`\`json\n${JSON.stringify(forgedV4)}\n\`\`\``));
		run("v4 ledger self authorization", 1, /Missing v4 authorization reference/);
		writeFileSync(join(clone, ledgerPath), ledger);
		const revisions = JSON.parse(ledger.match(/```ledger-revisions-v4\r?\n([\s\S]*?)\r?\n```/)[1]);
		for (const [i, revision] of revisions.entries()) {
			for (const [field, value] of [["id", "PATCH-000"], ["path", "outside.ts"], ["ticket", "B-14"], ["type", "M"], ["bytes", 0], ["sha256", "0".repeat(64)], ["extra", true]]) {
				const altered = revisions.map((item, n) => n === i ? { ...revision, [field]: value } : item);
				writeFileSync(join(clone, ledgerPath), ledger.replace(/```ledger-revisions-v4\r?\n[\s\S]*?\r?\n```/, `\`\`\`ledger-revisions-v4\n${JSON.stringify(altered)}\n\`\`\``));
				run(`v4 revision ${revision.id} ${field}`, 1, /v4 revision changed/);
			}
		}
		writeFileSync(join(clone, ledgerPath), ledger.replace(/```ledger-revisions-v4\r?\n[\s\S]*?\r?\n```/, ""));
		run("v4 revision missing", 1, /Expected one ledger-revisions-v4 block/);
		writeFileSync(join(clone, ledgerPath), ledger);
		const indexPath = join(clone, revisions[0].path);
		const indexBytes = readFileSync(indexPath);
		appendFileSync(indexPath, "\n");
		run("v4 PATCH-352 current byte drift", 1, /v4 revision byte hash mismatch/);
		writeFileSync(indexPath, indexBytes);
		run("v4 restored", 0);
		const v3Path = join(clone, "docs/downstream/b03-harness-test-exception-v3.md");
		const v3Record = readFileSync(v3Path, "utf8");
		const v3Bindings = JSON.parse(v3Record.match(/```json\r?\n([\s\S]*?)\r?\n```/)[1]);
		const harness = "packages/coding-agent/test/harness-extension.test.ts";
		const harnessPath = join(clone, harness);
		const harnessBytes = readFileSync(harnessPath);
		const writeV3 = value => writeFileSync(v3Path, `\`\`\`json\n${JSON.stringify(value)}\n\`\`\`\n`);
		const mutated = Buffer.from(harnessBytes);
		mutated[0] ^= 1;
		writeFileSync(harnessPath, mutated);
		const updated = entries.map(entry => entry.path === harness ? { ...entry, sha256: createHash("sha256").update(mutated).digest("hex"), bytes: mutated.length } : entry);
		writeFileSync(join(clone, ledgerPath), ledger.replace(/```json\r?\n[\s\S]*?\r?\n```/, `\`\`\`json\n${JSON.stringify(updated)}\n\`\`\``));
		run("v3 one byte plus matching ledger", 1, /Harness byte hash mismatch/);
		writeFileSync(harnessPath, harnessBytes);
		writeFileSync(join(clone, ledgerPath), ledger);
		const wrongType = entries.map(entry => entry.path === harness ? { ...entry, type: "M" } : entry);
		writeFileSync(join(clone, ledgerPath), ledger.replace(/```json\r?\n[\s\S]*?\r?\n```/, `\`\`\`json\n${JSON.stringify(wrongType)}\n\`\`\``));
		run("v3 ledger non addition type", 1, /Stale\/type mismatch ledger entry: packages\/coding-agent\/test\/harness-extension/);
		writeFileSync(join(clone, ledgerPath), ledger);
		const outside = "packages/coding-agent/test/unapproved-v3.test.ts";
		writeFileSync(join(clone, outside), "unapproved");
		writeFileSync(join(clone, ledgerPath), ledger.replace(/```json\r?\n[\s\S]*?\r?\n```/, `\`\`\`json\n${JSON.stringify([...entries, { ...entries[0], id: "outside-v3", path: outside, type: "A" }])}\n\`\`\``));
		run("v3 outside test even registered", 1, /unknown path: packages\/coding-agent\/test\/unapproved-v3/);
		rmSync(join(clone, outside));
		writeFileSync(join(clone, ledgerPath), ledger);
		for (const [label, value] of [["empty", {}], ["array", []], ["null", null], ["extra path", { ...v3Bindings, [outside]: v3Bindings[harness] }], ["traversal", { "../escape": v3Bindings[harness] }]]) {
			writeV3(value);
			run(`v3 ${label}`, 1, /exactly one approved binding/);
		}
		for (const [field, value] of [["sha256", "0".repeat(64)], ["bytes", 3477], ["ticket", "B-11"], ["type", "M"], ["extra", true]]) {
			writeV3({ [harness]: { ...v3Bindings[harness], [field]: value } });
			run(`v3 binding ${field}`, 1, /Harness record changed/);
		}
		writeFileSync(v3Path, "```json\n{\n```\n");
		run("v3 invalid JSON", 1, /FAIL/);
		rmSync(v3Path);
		run("v3 missing record", 1, /ENOENT/);
		mkdirSync(v3Path);
		run("v3 nonregular record", 1, /record requires regular file/);
		rmSync(v3Path, { recursive: true });
		writeFileSync(v3Path, v3Record);
		rmSync(harnessPath);
		run("v3 missing file (not addition)", 1, /requires added regular file/);
		mkdirSync(harnessPath);
		run("v3 nonregular file", 1, /requires added regular file/);
		rmSync(harnessPath, { recursive: true });
		writeFileSync(harnessPath, harnessBytes);
		// Only the fixture index is changed; the official baseline and production index stay fixed.
		const blob = execFileSync("git", ["hash-object", "-w", "--stdin"], { cwd: clone, input: harnessBytes, encoding: "utf8" }).trim();
		execFileSync("git", ["update-index", "--add", "--cacheinfo", `100644,${blob},${harness}`], { cwd: clone });
		rmSync(harnessPath);
		run("v3 staged addition missing worktree", 1, /ENOENT/);
		writeFileSync(harnessPath, harnessBytes);
		execFileSync("git", ["read-tree", baseline], { cwd: clone });
		const conflictPath = "README.md";
		const conflictBlob = execFileSync("git", ["hash-object", "-w", "--stdin"], { cwd: clone, input: Buffer.concat([original, Buffer.from("\nconflict\n")]), encoding: "utf8" }).trim();
		execFileSync("git", ["update-index", "--cacheinfo", `100644,${conflictBlob},${conflictPath}`], { cwd: clone });
		rmSync(join(clone, conflictPath));
		mkdirSync(join(clone, conflictPath));
		run("index worktree conflict", 1, /Index\/worktree disagree: README.md/);
		rmSync(join(clone, conflictPath), { recursive: true });
		writeFileSync(join(clone, conflictPath), original);
		execFileSync("git", ["read-tree", baseline], { cwd: clone });
		const frozen = JSON.parse(readFileSync(join(clone, "docs/downstream/b03-exception.md"), "utf8").match(/```json\r?\n([\s\S]*?)\r?\n```/)[1]);
		for (const path of Object.keys(frozen)) {
			const bytes = readFileSync(join(clone, path));
			appendFileSync(join(clone, path), "\n");
			run(`frozen ${path}`, 1, /Protected byte hash mismatch/);
			writeFileSync(join(clone, path), bytes);
		}
		run("restored", 0);
		for (const [path, hash] of hashes) {
			assert.equal(createHash("sha256").update(readFileSync(join(clone, path))).digest("hex"), hash, `fixture restored ${path}`);
			assert.equal(createHash("sha256").update(readFileSync(join(root, path))).digest("hex"), hash, `main tree unchanged ${path}`);
		}
		assert.equal(git("status", "--porcelain"), status);
		console.log(`RESTORATION ${hashes.length} fixture and main-tree hashes matched; status identical`);
	} finally {
		rmSync(temp, { recursive: true, force: true });
	}
});
