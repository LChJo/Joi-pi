// Authorization is pure: synthetic bindings and B-13 answer shapes only, no host or L3 access.
import assert from "node:assert/strict";
import { test } from "node:test";
import { BindingMachine } from "../downstream/binding.ts";
import { executionReason, grantCovers, grantFromAnswer, parseGrant } from "./authorization.ts";

const binding = (over = {}) => ({
	schemaVersion: 1, piSessionId: "pi-1", branchLeafId: null, worktreeId: "wt-1", taskId: "task-1",
	batchId: "batch-1", archiveHash: "hash-1", stateVersion: 1, requestId: "req-1", ...over,
});
const readyMachine = (over = {}, phase = "read") => {
	const machine = new BindingMachine();
	machine.binding = binding(over);
	machine.move("catalog");
	machine.move("selected");
	if (phase === "read" || phase === "executing") machine.move("read");
	if (phase === "executing") machine.move("executing");
	return machine;
};
const granted = (over = {}) => ({ kind: "granted", grant: { schemaVersion: 1, taskId: "task-1", worktreeId: "wt-1", requestId: "req-1", ...over } });

test("only an explicit answered confirm bound to a present binding produces a grant", () => {
	const b = binding();
	assert.deepEqual(grantFromAnswer(b, { kind: "answered", state: "answered", answer: true }), { schemaVersion: 1, taskId: "task-1", worktreeId: "wt-1", requestId: "req-1" });
	assert.equal(grantFromAnswer(b, { kind: "answered", state: "answered", answer: "option-a" }), undefined);
	assert.equal(grantFromAnswer(undefined, { kind: "answered", state: "answered", answer: true }), undefined);
	for (const reason of ["cancelled_or_declined", "timeout", "aborted", "ui_unavailable", "invalid_question", "ui_error"])
		assert.equal(grantFromAnswer(b, { kind: "waiting", state: "waiting", reason, error: "需要用户确认" }), undefined, reason);
});

test("parseGrant validates the persisted trust boundary and rejects malformed grants", () => {
	const grant = { schemaVersion: 1, taskId: "task-1", worktreeId: "wt-1", requestId: "req-1" };
	assert.deepEqual(parseGrant(grant), grant);
	for (const bad of [null, undefined, 1, "x", [], {}, { ...grant, schemaVersion: 2 }, { ...grant, taskId: "" }, { ...grant, worktreeId: 3 }, { ...grant, requestId: undefined }])
		assert.throws(() => parseGrant(bad), /Invalid Harness grant/);
});

test("grantCovers matches every identity field and rejects empty or foreign values", () => {
	const grant = { schemaVersion: 1, taskId: "task-1", worktreeId: "wt-1", requestId: "req-1" };
	assert.equal(grantCovers(grant, binding()), true);
	assert.equal(grantCovers({ ...grant, taskId: "other" }, binding()), false);
	assert.equal(grantCovers({ ...grant, worktreeId: "other" }, binding()), false);
	assert.equal(grantCovers({ ...grant, requestId: "other" }, binding()), false);
	assert.equal(grantCovers({ ...grant, taskId: "" }, binding({ taskId: "" })), false);
	assert.equal(grantCovers(grant, binding({ taskId: "" })), false);
});

test("executionReason denies missing binding, out-of-order phase and missing archive evidence", () => {
	assert.match(executionReason(new BindingMachine(), { kind: "absent" }), /repair L3 binding/);
	for (const phase of ["catalog", "selected"]) {
		const machine = new BindingMachine();
		machine.binding = binding();
		machine.move("catalog");
		if (phase === "selected") machine.move("selected");
		assert.match(executionReason(machine, granted()), /repair L3 binding|catalog\/select\/read/);
	}
	for (const over of [{ batchId: null }, { archiveHash: null }, { batchId: "" }, { archiveHash: "" }])
		assert.match(executionReason(readyMachine(over), granted()), /selection archive missing/);
});

test("executionReason denies absent, cancelled and foreign authorization; admits only a covering grant", () => {
	assert.match(executionReason(readyMachine(), { kind: "absent" }), /no explicit user authorization/);
	assert.match(executionReason(readyMachine(), { kind: "cancelled", reason: "user declined" }), /cancelled \(user declined\)/);
	assert.match(executionReason(readyMachine(), granted({ taskId: "other" })), /another binding/);
	assert.equal(executionReason(readyMachine(), granted()), undefined);
	assert.equal(executionReason(readyMachine({}, "executing"), granted()), undefined);
});

test("executionReason keeps abnormal business phases blocked even with a covering grant", () => {
	for (const phase of ["waiting", "failed", "paused"]) {
		const machine = readyMachine();
		machine.move(phase);
		assert.match(executionReason(machine, granted()), /repair L3 binding|catalog\/select\/read/);
	}
});
