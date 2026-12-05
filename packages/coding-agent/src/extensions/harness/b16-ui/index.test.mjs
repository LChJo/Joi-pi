import assert from "node:assert/strict";
import { test } from "node:test";
import { getThemeByName } from "../../../modes/interactive/theme/theme.ts";
import { executionReason } from "../b15-gate/authorization.ts";
import { BindingMachine, executionBlock } from "../downstream/binding.ts";
import { registerHarnessUI } from "./index.ts";
const theme = getThemeByName("dark");
assert.ok(theme);
function fixture() {
	const commands = new Map(),
		events = new Map(),
		widgets = new Map(),
		statuses = new Map(),
		notifications = [],
		dialogs = [];
	const machine = new BindingMachine();
	let choice;
	const ui = {
		theme,
		setWidget: (key, value) => (value === undefined ? widgets.delete(key) : widgets.set(key, value)),
		setStatus: (key, value) => (value === undefined ? statuses.delete(key) : statuses.set(key, value)),
		notify: (message, type) => notifications.push({ message, type }),
		select: async (title, options, opts) => {
			dialogs.push({ title, options, opts });
			return choice(options);
		},
		custom: async () => {
			notifications.push({ message: "details opened" });
		},
	};
	const ctx = { ui, mode: "tui", hasUI: true, isIdle: () => true, hasPendingMessages: () => false };
	const pi = {
		registerCommand: (name, options) => commands.set(name, options),
		on: (name, handler) => events.set(name, handler),
	};
	const controller = registerHarnessUI(pi, () => machine);
	return {
		machine,
		ctx,
		commands,
		events,
		widgets,
		statuses,
		notifications,
		dialogs,
		controller,
		choose: (fn) => {
			choice = fn;
		},
		command: (args) => commands.get("harness").handler(args, ctx),
		view: () => [...widgets.values()][0](null, theme).render(80).join("\n"),
	};
}
test("registration is passive, lifecycle controls only its own widget/status and reflects state", async () => {
	const f = fixture();
	assert.equal(f.widgets.size, 0);
	assert.equal(f.statuses.size, 0);
	assert.deepEqual([...f.commands.keys()], ["harness"]);
	assert.deepEqual(f.commands.get("harness").getArgumentCompletions("fa"), [{ value: "fallback", label: "fallback" }]);
	assert.equal(f.commands.get("harness").getArgumentCompletions("unknown"), null);
	f.widgets.set("other", () => {});
	f.statuses.set("other", "keep");
	await f.events.get("session_start")({}, f.ctx);
	f.widgets.delete("other");
	assert.match(f.view(), /unbound/);
	f.machine.move("waiting");
	f.machine.binding = {
		schemaVersion: 1,
		piSessionId: "session",
		branchLeafId: null,
		worktreeId: "worktree",
		taskId: "task",
		batchId: null,
		archiveHash: null,
		stateVersion: 1,
		requestId: "request",
	};
	// Both surfaces should retain the last explicitly published state until the owner refreshes.
	assert.match(f.view(), /Phase: unbound/);
	assert.match(f.statuses.get("harness-b16"), /Task: —/);
	f.controller.refresh(f.ctx);
	assert.match(f.statuses.get("harness-b16"), /Task: task/);
	assert.match(f.view(), /waiting/);
	f.widgets.set("other", () => {});
	await f.events.get("session_shutdown")({}, f.ctx);
	assert.deepEqual([...f.widgets.keys()], ["other"]);
	assert.deepEqual([...f.statuses.keys()], ["other"]);
});

test("status opens read-only details; unconnected bind/skill and invalid commands disclose limitations", async () => {
	const f = fixture();
	await f.events.get("session_start")({}, f.ctx);
	await f.command("status");
	assert.equal(f.notifications.at(-1).message, "details opened");
	for (const args of ["bind", "skill fixture-id"]) {
		await f.command(args);
		assert.match(f.notifications.at(-1).message, /unavailable/i);
	}
	for (const args of ["skill", "fallback yes", "unknown"]) {
		await f.command(args);
		assert.match(f.notifications.at(-1).message, /Usage:/);
	}
	assert.equal(f.dialogs.length, 0);
	assert.equal(f.machine.phase, "unbound");
	assert.ok(executionBlock(f.machine));
});

for (const [name, choose] of [
	["keep current (default)", (options) => options[0]],
	["escape or timeout", () => undefined],
	["unexpected answer", () => "Yes"],
	[
		"UI exception",
		() => {
			throw Error("fixture");
		},
	],
])
	test(`${name} never records a mode request`, async () => {
		const f = fixture();
		f.choose(choose);
		await f.events.get("session_start")({}, f.ctx);
		await f.command("fallback");
		assert.match(f.view(), /Mode: unchanged/);
		assert.ok(executionBlock(f.machine));
		assert.equal(f.dialogs.length, 1);
		assert.match(f.dialogs[0].options[0], /Keep current/);
		assert.ok(f.dialogs[0].opts.timeout > 0);
	});

test("explicit affirmative records a display request only, without changing B-12 or clearing a denial", async () => {
	const f = fixture();
	f.machine.move("waiting");
	const original = executionBlock(f.machine);
	f.choose((options) => options[1]);
	await f.events.get("session_start")({}, f.ctx);
	await f.command("fallback");
	assert.match(f.view(), /Ordinary Pi requested; not applied/);
	assert.match(f.notifications.at(-1).message, /not applied/i);
	assert.equal(f.machine.phase, "waiting");
	assert.equal(f.machine.binding, undefined);
	assert.deepEqual(executionBlock(f.machine), original);
	await f.events.get("session_start")({}, f.ctx);
	assert.match(f.view(), /Mode: unchanged/);
});

for (const kind of ["rpc", "no-ui", "busy", "pending-message"])
	test(`${kind} cannot open or accept a mode request`, async () => {
		const f = fixture();
		f.choose((options) => options[1]);
		await f.events.get("session_start")({}, f.ctx);
		if (kind === "rpc") f.ctx.mode = "rpc";
		if (kind === "no-ui") f.ctx.hasUI = false;
		if (kind === "busy") f.ctx.isIdle = () => false;
		if (kind === "pending-message") f.ctx.hasPendingMessages = () => true;
		await f.command("fallback");
		assert.equal(f.dialogs.length, 0);
		assert.match(f.view(), /Mode: unchanged/);
	});

test("mode confirmation does not change an existing cancelled B-15 authorization or archive reference", async () => {
	const f = fixture();
	f.machine.binding = Object.freeze({
		schemaVersion: 1,
		piSessionId: "session",
		branchLeafId: null,
		worktreeId: "worktree",
		taskId: "task",
		batchId: "batch",
		archiveHash: "hash",
		stateVersion: 1,
		requestId: "request",
	});
	f.machine.move("catalog");
	f.machine.move("selected");
	f.machine.move("read");
	const authorization = Object.freeze({ kind: "cancelled", reason: "declined" });
	const before = executionReason(f.machine, authorization);
	const binding = f.machine.binding;
	assert.match(before, /authorization cancelled/);
	f.choose((options) => options[1]);
	await f.events.get("session_start")({}, f.ctx);
	await f.command("fallback");
	assert.equal(f.machine.binding, binding);
	assert.equal(f.machine.phase, "read");
	assert.equal(executionReason(f.machine, authorization), before);
});

test("late affirmative after shutdown or a new session cannot activate a request", async () => {
	const f = fixture();
	let answer;
	f.choose(
		(options) =>
			new Promise((resolve) => {
				answer = () => resolve(options[1]);
			}),
	);
	await f.events.get("session_start")({}, f.ctx);
	const pending = f.command("fallback");
	await f.events.get("session_shutdown")({}, f.ctx);
	assert.equal(f.dialogs[0].opts.signal.aborted, true);
	await f.events.get("session_start")({}, f.ctx);
	answer();
	await pending;
	assert.match(f.view(), /Mode: unchanged/);
});

test("a second command cannot start another pending confirmation and idle is rechecked on return", async () => {
	const f = fixture();
	let answer;
	f.choose(
		(options) =>
			new Promise((resolve) => {
				answer = () => resolve(options[1]);
			}),
	);
	await f.events.get("session_start")({}, f.ctx);
	const pending = f.command("fallback");
	await f.command("fallback");
	assert.equal(f.dialogs.length, 1);
	f.ctx.isIdle = () => false;
	answer();
	await pending;
	assert.match(f.view(), /Mode: unchanged/);
});
