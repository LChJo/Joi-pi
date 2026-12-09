// Verify conservative dialog outcomes and actual Harness tool dispatch through Pi.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fauxAssistantMessage, fauxToolCall } from "@earendil-works/pi-ai/compat";
import type { ExtensionContext, ExtensionUIContext } from "../src/core/extensions/types.ts";
import { askUser } from "../src/extensions/harness/downstream/ask-user.ts";
import { installHarness } from "../src/extensions/harness/downstream/index.ts";
import { createHarness, createTestUiContext, getToolResult } from "./suite/harness.ts";

const question = { kind: "confirm" as const, title: "Harness consent", message: "Enable Harness?" };
const context = (overrides: Partial<ExtensionUIContext> = {}): Pick<ExtensionContext, "hasUI" | "mode" | "ui"> => ({
	hasUI: true,
	mode: "tui",
	ui: createTestUiContext(overrides),
});

test("normal confirm/select/input return structured explicit answers", async () => {
	assert.deepEqual(await askUser(question, undefined, context({ confirm: async () => true })), {
		kind: "answered",
		state: "answered",
		answer: true,
	});
	assert.deepEqual(
		await askUser(
			{ kind: "select", title: "Choose", options: ["A", "B"] },
			undefined,
			context({ select: async () => "B" }),
		),
		{ kind: "answered", state: "answered", answer: "B" },
	);
	assert.deepEqual(
		await askUser({ kind: "input", title: "Target" }, undefined, context({ input: async () => "target" })),
		{ kind: "answered", state: "answered", answer: "target" },
	);
});

test("select always ends with a free-input entry that returns the typed text", async () => {
	const offered: string[][] = [];
	const answered = await askUser(
		{ kind: "select", title: "Choose", options: ["A", "B"], placeholder: "Type your own" },
		undefined,
		context({
			select: async (_title, options) => {
				offered.push(options);
				return options[options.length - 1];
			},
			input: async (_title, placeholder) => (placeholder === "Type your own" ? "C" : undefined),
		}),
	);
	assert.deepEqual(offered, [["A", "B", "其他（自由输入）"]]);
	assert.deepEqual(answered, { kind: "answered", state: "answered", answer: "C" });
});

test("cancelling the free-input dialog never authorizes", async () => {
	const result = await askUser(
		{ kind: "select", title: "Choose", options: ["A"] },
		undefined,
		context({ select: async (_title, options) => options[options.length - 1] }),
	);
	assert.equal(result.kind, "waiting");
	if (result.kind === "waiting") assert.equal(result.reason, "cancelled_or_declined");
});

test("an unanswered question waits an hour by default", async (t) => {
	t.mock.timers.enable({ apis: ["setTimeout"] });
	let settled = false;
	const pending = askUser(question, undefined, context({ confirm: () => new Promise<boolean>(() => {}) })).then(
		(result) => {
			settled = true;
			return result;
		},
	);
	t.mock.timers.tick(3_600_000 - 1);
	await Promise.resolve();
	assert.equal(settled, false);
	t.mock.timers.tick(1);
	const result = await pending;
	assert.equal(result.kind, "waiting");
	if (result.kind === "waiting") assert.equal(result.reason, "timeout");
});

test("cancelled or declined dialogs never contain an answer", async () => {
	for (const params of [
		question,
		{ kind: "select" as const, title: "Choose", options: ["A"] },
		{ kind: "input" as const, title: "Target" },
	]) {
		const result = await askUser(params, undefined, context());
		assert.equal(result.kind, "waiting");
		if (result.kind === "waiting") assert.equal(result.reason, "cancelled_or_declined");
		assert.equal(Object.hasOwn(result, "answer"), false);
	}
});

test("timeout aborts the dialog and a late yes cannot replace waiting", async () => {
	let finish: (answer: boolean) => void = () => {};
	let dialogSignal: AbortSignal | undefined;
	const result = await askUser(
		{ ...question, timeoutMs: 5 },
		undefined,
		context({
			confirm: (_title, _message, opts) => {
				dialogSignal = opts?.signal;
				return new Promise<boolean>((resolve) => {
					finish = resolve;
				});
			},
		}),
	);
	assert.equal(result.kind, "waiting");
	if (result.kind === "waiting") assert.equal(result.reason, "timeout");
	assert.equal(dialogSignal?.aborted, true);
	finish(true);
	await Promise.resolve();
	assert.equal(result.kind, "waiting");
});

test("no UI, print/json and RPC explicitly require user confirmation without opening dialogs", async () => {
	for (const mode of ["tui", "print", "rpc"] as const) {
		const ctx = context({
			confirm: async () => {
				assert.fail("No dialog allowed");
			},
		});
		ctx.mode = mode;
		ctx.hasUI = mode === "rpc";
		const result = await askUser(question, undefined, ctx);
		assert.equal(result.kind, "waiting");
		if (result.kind === "waiting") {
			assert.equal(result.reason, "ui_unavailable");
			assert.match(result.error, /需要用户确认/);
		}
	}
});

test("abort, UI rejection and missing per-kind fields never authorize", async () => {
	const controller = new AbortController();
	controller.abort();
	assert.equal((await askUser(question, controller.signal, context())).kind, "waiting");
	const active = new AbortController();
	const pending = askUser(question, active.signal, context({ confirm: async () => new Promise<boolean>(() => {}) }));
	active.abort();
	const aborted = await pending;
	assert.equal(aborted.kind, "waiting");
	if (aborted.kind === "waiting") assert.equal(aborted.reason, "aborted");
	const failed = await askUser(
		question,
		undefined,
		context({
			confirm: async () => {
				throw Error("UI failed");
			},
		}),
	);
	assert.equal(failed.kind, "waiting");
	if (failed.kind === "waiting") assert.equal(failed.reason, "ui_error");
	const invalid = await askUser({ kind: "select", title: "Choose" }, undefined, context());
	assert.equal(invalid.kind, "waiting");
	if (invalid.kind === "waiting") assert.equal(invalid.reason, "invalid_question");
});

for (const mode of ["print", "rpc"] as const) {
	test(`registered tool explicitly degrades in ${mode} mode`, async () => {
		const harness = await createHarness({ extensionFactories: [(pi) => installHarness(pi, () => undefined)] });
		try {
			await harness.session.bindExtensions({
				mode,
				uiContext: createTestUiContext({
					confirm: async () => {
						assert.fail("No dialog allowed");
					},
				}),
			});
			harness.setResponses([
				fauxAssistantMessage([fauxToolCall("harness_ask_user", question)], { stopReason: "toolUse" }),
				fauxAssistantMessage("User confirmation required"),
			]);
			await harness.session.prompt("Ask");
			const result = getToolResult(harness, "harness_ask_user");
			assert.match(JSON.stringify(result.details), /ui_unavailable/);
			assert.match(JSON.stringify(result.content), /需要用户确认/);
		} finally {
			harness.cleanup();
		}
	});
}

for (const answer of [true, false]) {
	test(`registered tool reaches native confirm before binding; answer=${answer} never bypasses execution gate`, async () => {
		let calls = 0;
		const harness = await createHarness({ extensionFactories: [(pi) => installHarness(pi, () => undefined)] });
		try {
			await harness.session.bindExtensions({
				mode: "tui",
				uiContext: createTestUiContext({
					confirm: async () => {
						calls++;
						return answer;
					},
				}),
			});
			const denied = join(harness.tempDir, "denied.txt");
			harness.setResponses([
				fauxAssistantMessage([fauxToolCall("harness_ask_user", question)], { stopReason: "toolUse" }),
				fauxAssistantMessage([fauxToolCall("write", { path: denied, content: "forbidden" })], {
					stopReason: "toolUse",
				}),
				fauxAssistantMessage("Waiting"),
			]);
			await harness.session.prompt("Ask before execution");
			assert.equal(calls, 1);
			assert.equal(existsSync(denied), false);
			assert.match(
				JSON.stringify(getToolResult(harness, "harness_ask_user").details),
				answer ? /answered/ : /cancelled_or_declined/,
			);
			assert.match(JSON.stringify(getToolResult(harness, "write")), /Harness execution blocked/);
		} finally {
			harness.cleanup();
		}
	});
}
