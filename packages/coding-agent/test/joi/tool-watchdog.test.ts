import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ExtensionAPI, ExtensionContext, ToolResultEventResult } from "../../src/core/extensions/types.ts";
import { joiToolWatchdog } from "../../src/joi/tool-watchdog.ts";

type Handler = (event: never, ctx: ExtensionContext) => unknown;

/** A watchdog whose events the test emits by hand, with a recording abort action. */
function harness(): {
	emit: (type: string, event: Record<string, unknown>) => unknown;
	aborted: string[];
} {
	return harnessWith(() => true);
}

/** The same watchdog with an abort action that reports whether the call was still running. */
function harnessWith(running: (toolCallId: string) => boolean): {
	emit: (type: string, event: Record<string, unknown>) => unknown;
	aborted: string[];
} {
	const handlers = new Map<string, Handler>();
	const pi = {
		on: (type: string, handler: Handler) => {
			handlers.set(type, handler);
			return () => {};
		},
	} as unknown as ExtensionAPI;
	joiToolWatchdog(pi);
	const aborted: string[] = [];
	const ctx = {
		abortToolCall: (toolCallId: string) => {
			aborted.push(toolCallId);
			return running(toolCallId);
		},
	} as unknown as ExtensionContext;
	return {
		emit: (type, event) => handlers.get(type)?.(event as never, ctx),
		aborted,
	};
}

const start = (emit: ReturnType<typeof harness>["emit"], event: Record<string, unknown> = {}): void => {
	emit("tool_execution_start", {
		toolCallId: "call-1",
		toolName: "bash",
		args: { command: "node slow.mjs" },
		...event,
	});
};

const printed = (emit: ReturnType<typeof harness>["emit"], text: string): void => {
	emit("tool_execution_update", {
		toolCallId: "call-1",
		toolName: "bash",
		args: { command: "node slow.mjs" },
		partialResult: { content: [{ type: "text", text }], details: {} },
	});
};

/** A truncated tail: the visible text stays at the byte cap while the running total keeps growing. */
const truncated = (emit: ReturnType<typeof harness>["emit"], totalBytes: number): void => {
	emit("tool_execution_update", {
		toolCallId: "call-1",
		toolName: "bash",
		args: { command: "node slow.mjs" },
		partialResult: {
			content: [{ type: "text", text: "x".repeat(50 * 1024) }],
			details: { truncation: { truncated: true, totalBytes } },
		},
	});
};

const result = (emit: ReturnType<typeof harness>["emit"]): ToolResultEventResult | undefined =>
	emit("tool_result", {
		toolCallId: "call-1",
		toolName: "bash",
		input: { command: "node slow.mjs" },
		content: [{ type: "text", text: "partial output\n\nCommand aborted" }],
		isError: true,
	}) as ToolResultEventResult | undefined;

describe("joiToolWatchdog", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it("stops a shell call that has no timeout and prints nothing", () => {
		const { emit, aborted } = harness();
		start(emit);

		vi.advanceTimersByTime(119_999);
		expect(aborted).toEqual([]);
		vi.advanceTimersByTime(1);
		expect(aborted).toEqual(["call-1"]);

		const reported = result(emit);
		expect(reported?.content?.at(-1)).toMatchObject({
			type: "text",
			text: expect.stringContaining("Watchdog stopped this command after 120s"),
		});
		expect(reported?.content?.at(-1)).toMatchObject({ text: expect.stringContaining("nothing new for 120s") });
		expect(reported?.content?.at(-1)).toMatchObject({
			text: expect.stringContaining("truncated to the tail if it was large"),
		});
		expect(reported?.content?.[0]).toMatchObject({ text: "partial output\n\nCommand aborted" });
	});

	it("leaves a call with an explicit timeout to that timeout", () => {
		const { emit, aborted } = harness();
		start(emit, { args: { command: "npm run build", timeout: 900 } });

		vi.advanceTimersByTime(20 * 60_000);

		expect(aborted).toEqual([]);
		expect(result(emit)).toBeUndefined();
	});

	it("treats a numeric-string timeout as explicit, because event args are pre-coercion", () => {
		const { emit, aborted } = harness();
		start(emit, { args: { command: "npm run build", timeout: "900" } });

		vi.advanceTimersByTime(20 * 60_000);

		expect(aborted).toEqual([]);
		expect(result(emit)).toBeUndefined();
	});

	it("keeps a truncated but still-printing call alive through its running total bytes", () => {
		const { emit, aborted } = harness();
		start(emit);

		// Past the soft budget the visible text is pinned at the byte cap; only totalBytes moves.
		vi.advanceTimersByTime(100_000);
		truncated(emit, 60_000);
		vi.advanceTimersByTime(20_000);
		truncated(emit, 80_000);
		vi.advanceTimersByTime(29_999);
		expect(aborted).toEqual([]);

		vi.advanceTimersByTime(1);
		expect(aborted).toEqual(["call-1"]);
	});

	it("keeps a printing call alive and stops it one silence window after its last output", () => {
		const { emit, aborted } = harness();
		start(emit);

		vi.advanceTimersByTime(100_000);
		printed(emit, "first");
		// A throttled update that carries no new output is not progress.
		vi.advanceTimersByTime(10_000);
		printed(emit, "first");
		vi.advanceTimersByTime(19_999);
		expect(aborted).toEqual([]);

		vi.advanceTimersByTime(1);
		expect(aborted).toEqual(["call-1"]);
		expect(result(emit)?.content?.at(-1)).toMatchObject({
			text: expect.stringContaining("printed nothing new for 30s"),
		});
	});

	it("does not watch a call another tool made or a tool that is not a shell", () => {
		const { emit, aborted } = harness();
		start(emit, { parentToolCallId: "codemode-1" });
		start(emit, { toolCallId: "call-2", toolName: "read", args: { path: "big.log" } });

		vi.advanceTimersByTime(20 * 60_000);

		expect(aborted).toEqual([]);
	});

	it("reports nothing when the call is no longer running", () => {
		const { emit } = harnessWith(() => false);
		start(emit);

		vi.advanceTimersByTime(120_000);

		expect(result(emit)).toBeUndefined();
	});

	it("stops watching a call that has ended and forgets watches at shutdown", () => {
		const { emit, aborted } = harness();
		start(emit);
		emit("tool_execution_end", { toolCallId: "call-1", toolName: "bash", result: {}, isError: false });
		start(emit, { toolCallId: "call-2" });
		emit("session_shutdown", {});

		vi.advanceTimersByTime(20 * 60_000);

		expect(aborted).toEqual([]);
	});
});
