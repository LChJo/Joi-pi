// Budget decisions are pure: synthetic boundary states only, no agent loop or provider.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ContinuationBudget, maxContinueBudget } from "./budget.ts";

const state = (over = {}) => ({
	entries: [], continue: true, outcome: "completed",
	context: { contextEntries: [], contextMessages: [], llmMessages: [], pendingMessages: [], canContinue: true },
	...over,
});
const context = (over = {}) => ({ contextEntries: [], contextMessages: [], llmMessages: [], pendingMessages: [], canContinue: true, ...over });
const absent = { kind: "absent" };

test("budget is a finite product configuration capped at the B-05 measured limit", () => {
	assert.equal(maxContinueBudget, 3);
	assert.equal(new ContinuationBudget().limit, 3);
	for (const limit of [0, 1, 2, 3]) assert.equal(new ContinuationBudget(limit).limit, limit);
	for (const bad of [-1, 4, 1.5, Number.NaN, Number.POSITIVE_INFINITY, "3", null])
		assert.throws(() => new ContinuationBudget(bad), /Invalid Harness continue budget/);
});

test("grants are counted across both boundaries and the exhausted budget overrides continue", () => {
	const budget = new ContinuationBudget(3);
	for (let i = 1; i <= 3; i++) {
		assert.equal(budget.decide(state(), "executing", absent), undefined);
		assert.equal(budget.grantsUsed, i);
	}
	assert.deepEqual(budget.decide(state(), "executing", absent), { continue: false });
	assert.deepEqual(budget.decide(state(), "read", absent), { continue: false });
	assert.equal(budget.grantsUsed, 3);
	assert.equal(budget.overrides, 2);
	budget.resetRun();
	assert.equal(budget.grantsUsed, 0);
	assert.equal(budget.overrides, 0);
	assert.equal(budget.decide(state(), "executing", absent), undefined);
});

test("a zero budget stops the first continuation and an incoming false is left untouched", () => {
	const budget = new ContinuationBudget(0);
	assert.deepEqual(budget.decide(state(), "executing", absent), { continue: false });
	assert.equal(budget.overrides, 1);
	assert.equal(budget.decide(state({ continue: false }), "executing", absent), undefined);
	assert.equal(budget.grantsUsed, 0);
	assert.equal(budget.overrides, 1);
});

test("aborted or error outcomes, missing runnable context and pending user input always stop continuation", () => {
	for (const outcome of ["aborted", "error"]) {
		const budget = new ContinuationBudget(3);
		assert.deepEqual(budget.decide(state({ outcome }), "executing", absent), { continue: false });
		assert.equal(budget.grantsUsed, 0);
		assert.equal(budget.overrides, 1);
	}
	const noContext = new ContinuationBudget(3);
	assert.deepEqual(noContext.decide(state({ context: context({ canContinue: false }) }), "executing", absent), { continue: false });
	const pending = new ContinuationBudget(3);
	assert.deepEqual(pending.decide(state({ context: context({ pendingMessages: [{ role: "user", content: "stop", timestamp: 1 }] }) }), "executing", absent), { continue: false });
	assert.equal(pending.grantsUsed, 0);
});

test("cancelled authorization and abnormal phases stop continuation; normal phases may use the budget", () => {
	const cancelled = new ContinuationBudget(3);
	assert.deepEqual(cancelled.decide(state(), "executing", { kind: "cancelled", reason: "user declined" }), { continue: false });
	for (const phase of ["waiting", "failed", "paused"]) {
		const budget = new ContinuationBudget(3);
		assert.deepEqual(budget.decide(state(), phase, absent), { continue: false });
	}
	for (const phase of ["unbound", "catalog", "selected", "read", "executing", "sync", "ended"]) {
		const budget = new ContinuationBudget(3);
		assert.equal(budget.decide(state(), phase, absent), undefined, phase);
		assert.equal(budget.grantsUsed, 1);
	}
});
