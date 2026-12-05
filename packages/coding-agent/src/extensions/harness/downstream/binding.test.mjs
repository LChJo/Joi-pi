// Verify binding transitions and persistence through Pi and the pinned real L3 service.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fauxAssistantMessage, fauxToolCall } from "@earendil-works/pi-ai/compat";
import { createHarness } from "../../../../test/suite/harness.ts";
import { SessionManager } from "../../../core/session-manager.ts";
import { BindingMachine, executionBlock, parseBinding, phases, transitions } from "./binding.ts";
import { installHarness } from "./index.ts";

test("every state pair accepts only declared transitions; queue survives rejection and serializes", async () => {
	for (const from of phases)
		for (const to of phases) {
			const machine = new BindingMachine(from);
			if (transitions[from].includes(to)) {
				machine.move(to);
				assert.equal(machine.phase, to);
			} else assert.throws(() => machine.move(to), /Illegal/);
		}
	const machine = new BindingMachine();
	const trace = [];
	await Promise.all([
		machine.enqueue(async () => {
			await Promise.resolve();
			trace.push(1);
		}),
		machine
			.enqueue(async () => {
				trace.push(2);
				throw Error("expected");
			})
			.catch(() => {}),
		machine.enqueue(async () => {
			trace.push(3);
		}),
	]);
	assert.deepEqual(trace, [1, 2, 3]);
});

test("binding schema rejects invalid files and gate denies every phase without read evidence", () => {
	const binding = parseBinding({
		schemaVersion: 1,
		piSessionId: "session",
		branchLeafId: null,
		worktreeId: "worktree",
		taskId: "task",
		batchId: null,
		archiveHash: null,
		stateVersion: 1,
		requestId: "request",
	});
	for (const patch of [{ schemaVersion: 2 }, { stateVersion: 0 }, { taskId: null }, { batchId: 3 }])
		assert.throws(() => parseBinding({ ...binding, ...patch }));
	for (const phase of phases) {
		const machine = new BindingMachine(phase);
		assert.equal(executionBlock(machine)?.block, true);
		machine.binding = binding;
		assert.equal(executionBlock(machine)?.block, phase === "read" || phase === "executing" ? undefined : true);
	}
});

test("missing configuration blocks execution without recursive prompt", async () => {
	const harness = await createHarness({ extensionFactories: [(pi) => installHarness(pi, () => undefined)] });
	try {
		await harness.session.bindExtensions({});
		const denied = path.join(harness.tempDir, "denied.txt");
		harness.setResponses([
			fauxAssistantMessage([fauxToolCall("write", { path: denied, content: "must not execute" })], {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage("No execution"),
		]);
		await harness.session.prompt("inspect");
		assert.equal(harness.faux.state.callCount, 2);
		assert.equal(existsSync(denied), false);
		assert.match(JSON.stringify(harness.session.messages), /Harness execution blocked/);
		assert.equal(harness.sessionManager.getEntries().filter((e) => e.type === "custom").length, 0);
	} finally {
		harness.cleanup();
	}
});

test("restart with pending intent or invalid binding never dispatches a new task", async () => {
	for (const customType of ["harness.request", "harness.binding"]) {
		const manager = SessionManager.inMemory();
		manager.appendCustomEntry(customType, { schemaVersion: 99, requestId: "pending" });
		const harness = await createHarness({ sessionManager: manager, extensionFactories: [(pi) => installHarness(pi, ctx => ({ nodeExecutable: process.execPath, cliPath: path.resolve(".artifacts/nonexistent-b12-cli.mjs"), cwd: ctx.cwd, dataRoot: path.resolve(".artifacts/b12-unused-data"), env: {}, timeoutMs: 1000 }))] });
		try {
			await harness.session.bindExtensions({});
			for (const text of ["first", "retry"]) {
				harness.setResponses([fauxAssistantMessage("Waiting")]);
				await harness.session.prompt(text);
			}
			assert.equal(manager.getEntries().filter(e => e.type === "custom").length, 1);
		} finally { harness.cleanup(); }
	}
});

test("real L3 start, JSONL custom entry excluded from model context, restart receipt reuse", async () => {
	const root = path.resolve(mkdtempSync(path.resolve(".artifacts/b12-integration-")));
	const cwd = path.join(root, "worktree");
	mkdirSync(cwd);
	const home = path.join(root, "home");
	mkdirSync(home);
	const cliPath = path.resolve(".artifacts/b04/dist/source/bin/harnessl3.mjs");
	const env = {};
	for (const key of ["PATH", "SystemRoot", "SYSTEMROOT", "COMSPEC", "PATHEXT", "WINDIR"]) env[key] = process.env[key];
	for (const key of [
		"HOME",
		"USERPROFILE",
		"APPDATA",
		"LOCALAPPDATA",
		"TEMP",
		"TMP",
		"TMPDIR",
		"XDG_CONFIG_HOME",
		"XDG_CACHE_HOME",
		"XDG_DATA_HOME",
	])
		env[key] = home;
	const options = {
		nodeExecutable: process.execPath,
		cliPath,
		cwd,
		dataRoot: path.join(root, "data"),
		env,
		timeoutMs: 30000,
	};
	const raw = (args) =>
		JSON.parse(
			execFileSync(
				process.execPath,
				[cliPath, ...args, "--json", "--quiet-progress", "--data-dir", options.dataRoot],
				{ cwd, env, encoding: "utf8", timeout: 60000 },
			),
		);
	writeFileSync(path.join(cwd, "README.md"), "Isolated B12 worktree");
	execFileSync("git", ["init", "--quiet"], { cwd, env });
	raw(["init"]);
	const sessions = path.join(root, "sessions");
	mkdirSync(sessions);
	const manager = SessionManager.create(cwd, sessions);
	const harness = await createHarness({
		sessionManager: manager,
		extensionFactories: [(pi) => installHarness(pi, () => options)],
	});
	try {
		await harness.session.bindExtensions({});
		harness.setResponses([fauxAssistantMessage("Bound")]);
		await harness.session.prompt("Inspect binding");
		const entry = manager.getEntries().find((e) => e.type === "custom" && e.customType === "harness.binding");
		assert.ok(entry && entry.type === "custom");
		assert.match(readFileSync(manager.getSessionFile(), "utf8"), /harness.binding/);
		assert.equal(JSON.stringify(manager.buildSessionContext().messages).includes("harness.binding"), false);
		harness.setResponses([fauxAssistantMessage("Same task")]);
		await harness.session.prompt("Reuse live binding");
		assert.equal(manager.getEntries().filter(e => e.type === "custom" && e.customType === "harness.binding").length, 1);
		await harness.session.extensionRunner.emit({ type: "session_before_switch", reason: "new" });
		harness.setResponses([fauxAssistantMessage("Reconciled after pause")]);
		await harness.session.prompt("Resume after cancelled navigation");
		assert.equal(manager.getEntries().filter(e => e.type === "custom" && e.customType === "harness.binding").length, 2);
		const restored = SessionManager.open(manager.getSessionFile());
		const second = await createHarness({
			sessionManager: restored,
			extensionFactories: [(pi) => installHarness(pi, () => options)],
		});
		try {
			await second.session.bindExtensions({});
			second.setResponses([fauxAssistantMessage("Reused")]);
			await second.session.prompt("Continue");
			assert.equal(raw(["task", "list"]).data.result.items.length, 1);
			assert.equal(
				restored.getEntries().filter((e) => e.type === "custom" && e.customType === "harness.binding").length,
				3,
			);
			assert.equal(JSON.stringify(restored.buildSessionContext().messages).includes("harness.binding"), false);
		} finally {
			second.cleanup();
		}
	} finally {
		harness.cleanup();
		raw(["serve", "stop"]);
		rmSync(root, { recursive: true, force: true });
	}
});
