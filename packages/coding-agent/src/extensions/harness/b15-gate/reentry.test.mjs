// Reentry admission is pure: synthetic input events only, no host dispatch.
import assert from "node:assert/strict";
import { test } from "node:test";
import { ReentryGuard } from "./reentry.ts";

const input = (text, source) => ({ type: "input", text, source });

test("extension resubmission of an admitted prompt is swallowed in preflight and during the run", () => {
	const guard = new ReentryGuard();
	assert.equal(guard.admit(input("task A", "extension")), undefined);
	assert.deepEqual(guard.admit(input("task A", "extension")), { action: "handled" });
	assert.deepEqual(guard.admit(input("task A", "extension")), { action: "handled" });
	assert.equal(guard.admit(input("task B", "extension")), undefined);
	assert.deepEqual(guard.admit(input("task B", "extension")), { action: "handled" });
});

test("interactive and rpc input always passes, even when it repeats an admitted prompt", () => {
	const guard = new ReentryGuard();
	assert.equal(guard.admit(input("task A", "extension")), undefined);
	assert.equal(guard.admit(input("task A", "interactive")), undefined);
	assert.equal(guard.admit(input("task A", "rpc")), undefined);
	assert.equal(guard.admit(input("task A", "interactive")), undefined);
});

test("settling clears the window so a later extension prompt is admitted again", () => {
	const guard = new ReentryGuard();
	assert.equal(guard.admit(input("task A", "extension")), undefined);
	assert.deepEqual(guard.admit(input("task A", "extension")), { action: "handled" });
	guard.endRun();
	assert.equal(guard.admit(input("task A", "extension")), undefined);
});
