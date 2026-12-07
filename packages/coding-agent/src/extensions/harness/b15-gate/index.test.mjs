// Gate composition uses an inert host, synthetic bindings and harmless local marker files only.
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { BindingMachine } from "../downstream/binding.ts";
import { ExecutionGate, registerExecutionGate } from "./index.ts";

const binding = (over = {}) => ({
	schemaVersion: 1, piSessionId: "pi-1", branchLeafId: null, worktreeId: "wt-1", taskId: "task-1",
	batchId: "batch-1", archiveHash: "hash-1", stateVersion: 1, requestId: "req-1", ...over,
});
const readyMachine = (phase = "read") => {
	const machine = new BindingMachine();
	machine.binding = binding();
	machine.move("catalog");
	machine.move("selected");
	machine.move("read");
	if (phase === "executing") machine.move("executing");
	return machine;
};
const answered = { kind: "answered", state: "answered", answer: true };
const writeCall = { type: "tool_call", toolName: "write", toolCallId: "call-1", input: { path: "marker.txt", content: "ok" } };
const boundary = (over = {}) => ({
	entries: [], continue: true, outcome: "completed",
	context: { contextEntries: [], contextMessages: [], llmMessages: [], pendingMessages: [], canContinue: true },
	...over,
});
const host = () => {
	const handlers = {};
	return { pi: { on(name, handler) { handlers[name] = handler; } }, handlers };
};

test("registration wires the gate handlers and performs no work at registration", () => {
	const { pi, handlers } = host();
	const gate = registerExecutionGate(pi, readyMachine());
	assert.deepEqual(Object.keys(handlers).sort(), ["agent_before_settle", "agent_settled", "input", "tool_call", "turn_end"]);
	assert.ok(gate instanceof ExecutionGate);
	assert.deepEqual(gate.authorization, { kind: "absent" });
	assert.equal(gate.budget.grantsUsed, 0);
});

test("asking is always admitted and never grants; controlled tools stay blocked without authorization", () => {
	const gate = new ExecutionGate(new BindingMachine());
	assert.equal(gate.toolCall({ type: "tool_call", toolName: "harness_ask_user", toolCallId: "ask", input: {} }), undefined);
	assert.deepEqual(gate.authorization, { kind: "absent" });
	assert.match(gate.toolCall(writeCall).reason, /repair L3 binding/);
	const ready = new ExecutionGate(readyMachine());
	assert.match(ready.toolCall(writeCall).reason, /no explicit user authorization/);
	assert.equal(ready.authorize({ kind: "waiting", state: "waiting", reason: "timeout", error: "x" }), false);
	assert.match(ready.toolCall(writeCall).reason, /no explicit user authorization/);
});

test("a blocked controlled write never reaches its marker file; an authorized write does", () => {
	const dir = mkdtempSync(path.join(os.tmpdir(), "b15-gate-"));
	try {
		const marker = path.join(dir, "marker.txt");
		const controlledWrite = () => writeFileSync(marker, "ok", "utf8");
		const gate = new ExecutionGate(readyMachine());
		if (gate.toolCall(writeCall) === undefined) controlledWrite();
		assert.equal(existsSync(marker), false);
		assert.equal(gate.authorize(answered), true);
		if (gate.toolCall(writeCall) === undefined) controlledWrite();
		assert.equal(readFileSync(marker, "utf8"), "ok");
		rmSync(marker);
		gate.cancel("user declined");
		if (gate.toolCall(writeCall) === undefined) controlledWrite();
		assert.equal(existsSync(marker), false);
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test("a full run grants at most the budget across both boundaries and then stops", () => {
	const { pi, handlers } = host();
	const gate = registerExecutionGate(pi, readyMachine(), 3);
	assert.equal(handlers.input({ type: "input", text: "task A", source: "interactive" }), undefined);
	assert.match(handlers.tool_call(writeCall).reason, /no explicit user authorization/);
	assert.equal(gate.authorize(answered), true);
	assert.equal(handlers.tool_call(writeCall), undefined);
	for (let i = 1; i <= 3; i++) assert.equal(handlers.turn_end(boundary()), undefined);
	assert.deepEqual(handlers.turn_end(boundary()), { continue: false });
	assert.deepEqual(handlers.agent_before_settle(boundary()), { continue: false });
	assert.equal(gate.budget.grantsUsed, 3);
	assert.equal(gate.budget.overrides, 2);
	handlers.agent_settled({ type: "agent_settled", aborted: false });
	assert.equal(gate.budget.grantsUsed, 0);
	assert.equal(gate.budget.overrides, 0);
	assert.deepEqual(gate.authorization, { kind: "granted", grant: { schemaVersion: 1, taskId: "task-1", worktreeId: "wt-1", requestId: "req-1" } });
});

test("extension reentry through the input handler is swallowed and user input yields continuation", () => {
	const { pi, handlers } = host();
	const gate = registerExecutionGate(pi, readyMachine());
	assert.equal(handlers.input({ type: "input", text: "task A", source: "extension" }), undefined);
	assert.deepEqual(handlers.input({ type: "input", text: "task A", source: "extension" }), { action: "handled" });
	assert.equal(handlers.input({ type: "input", text: "task A", source: "interactive" }), undefined);
	gate.authorize(answered);
	const pending = boundary({ context: { contextEntries: [], contextMessages: [], llmMessages: [], pendingMessages: [{ role: "user", content: "new instruction", timestamp: 1 }], canContinue: true } });
	assert.deepEqual(handlers.turn_end(pending), { continue: false });
	assert.equal(gate.budget.grantsUsed, 0);
});

test("an aborted settle withdraws authorization and an out-of-order phase stays blocked", () => {
	const { pi, handlers } = host();
	const machine = readyMachine();
	const gate = registerExecutionGate(pi, machine);
	gate.authorize(answered);
	assert.equal(handlers.tool_call(writeCall), undefined);
	handlers.agent_settled({ type: "agent_settled", aborted: true });
	assert.match(handlers.tool_call(writeCall).reason, /cancelled \(run aborted\)/);
	assert.deepEqual(handlers.turn_end(boundary()), { continue: false });
	const early = new ExecutionGate((() => { const m = new BindingMachine(); m.binding = binding(); m.move("catalog"); m.move("selected"); return m; })());
	early.authorize(answered);
	assert.match(early.toolCall(writeCall).reason, /catalog\/select\/read/);
});

test("reset forgets authorization and counters without touching the binding machine", () => {
	const machine = readyMachine();
	const gate = new ExecutionGate(machine);
	gate.authorize(answered);
	gate.budget.decide(boundary(), "executing", gate.authorization);
	gate.reset();
	assert.deepEqual(gate.authorization, { kind: "absent" });
	assert.equal(gate.budget.grantsUsed, 0);
	assert.equal(machine.phase, "read");
	assert.deepEqual(machine.binding, binding());
});
