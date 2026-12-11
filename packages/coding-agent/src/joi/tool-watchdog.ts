// Stop one shell call that stopped producing output, so a blocked command cannot hold the whole turn.
import type { ExtensionAPI, ExtensionContext } from "../core/extensions/types.ts";

/** A shell call without an explicit timeout is watched once it has run this long. */
const SOFT_BUDGET_MS = 90_000;
/** A watched call is stopped when its output has been silent for this long. */
const SILENCE_MS = 30_000;
const SHELL_TOOLS = new Set(["bash", "powershell"]);

interface WatchedCall {
	toolCallId: string;
	ctx: ExtensionContext;
	/** When the call started, and when its output last made progress. */
	startedAt: number;
	lastOutputAt: number;
	lastProgress: number;
	timer?: NodeJS.Timeout;
	/** Set once the watchdog has stopped the call; its tool result then carries the report. */
	stoppedAt?: number;
}

/** Whether the model gave the call an explicit timeout. Event args are raw (pre-coercion), so a numeric string counts too. */
function hasExplicitTimeout(args: unknown): boolean {
	const timeout = (args as { timeout?: unknown } | undefined)?.timeout;
	if (typeof timeout === "number") return true;
	return typeof timeout === "string" && timeout.trim() !== "" && Number.isFinite(Number(timeout));
}

/**
 * Monotonic progress of a partial result. Once the shell truncates its tail the visible text stops
 * growing, so prefer the accumulator's running total bytes; before truncation, use the text length.
 */
function outputProgress(partialResult: unknown): number {
	const result = partialResult as
		| { content?: { type?: string; text?: string }[]; details?: { truncation?: { totalBytes?: number } } }
		| undefined;
	const totalBytes = result?.details?.truncation?.totalBytes;
	if (typeof totalBytes === "number") return totalBytes;
	const content = result?.content;
	if (!Array.isArray(content)) return 0;
	return content.reduce((total, block) => total + (block.type === "text" ? (block.text?.length ?? 0) : 0), 0);
}

/** What the model sees after a stopped call: why it ended and how to run it again. */
function report(call: WatchedCall, stoppedAt: number): string {
	const seconds = (ms: number) => Math.round(ms / 1000);
	return `Watchdog stopped this command after ${seconds(stoppedAt - call.startedAt)}s: it had no timeout and printed nothing new for ${seconds(stoppedAt - call.lastOutputAt)}s. The output above is what it had printed, truncated to the tail if it was large. If the command is expected to run this long, run it again with an explicit timeout; otherwise narrow it (a smaller path, a bounded loop, or closing the child's stdin).`;
}

/** Stop shell calls that were not given a timeout and stopped producing output. */
export function joiToolWatchdog(pi: ExtensionAPI): void {
	const watched = new Map<string, WatchedCall>();

	/** Decide at `at`: the timer only fires once the output has been silent for the whole window. */
	function arm(call: WatchedCall, at: number): void {
		clearTimeout(call.timer);
		call.timer = setTimeout(
			() => {
				if (call.ctx.abortToolCall(call.toolCallId)) call.stoppedAt = performance.now();
			},
			Math.max(0, at - performance.now()),
		);
		call.timer.unref();
	}

	function finish(toolCallId: string): void {
		const call = watched.get(toolCallId);
		if (!call) return;
		clearTimeout(call.timer);
		watched.delete(toolCallId);
	}

	pi.on("tool_execution_start", (event, ctx) => {
		// A call the model gave a timeout is expected to run long; that timeout governs it.
		if (event.parentToolCallId || !SHELL_TOOLS.has(event.toolName) || hasExplicitTimeout(event.args)) return;
		const now = performance.now();
		const call: WatchedCall = {
			toolCallId: event.toolCallId,
			ctx,
			startedAt: now,
			lastOutputAt: now,
			lastProgress: 0,
		};
		watched.set(event.toolCallId, call);
		// A call that never prints reaches the silence window one budget after the soft budget.
		arm(call, now + SOFT_BUDGET_MS + SILENCE_MS);
	});

	pi.on("tool_execution_update", (event) => {
		const call = watched.get(event.toolCallId);
		if (!call || call.stoppedAt !== undefined) return;
		const progress = outputProgress(event.partialResult);
		if (progress === call.lastProgress) return;
		const now = performance.now();
		call.lastProgress = progress;
		call.lastOutputAt = now;
		// Past the soft budget every new byte of output buys another silence window.
		if (now - call.startedAt >= SOFT_BUDGET_MS) arm(call, now + SILENCE_MS);
	});

	// `tool_result` runs before `tool_execution_end`, so the report reaches the result that ends the call.
	pi.on("tool_result", (event) => {
		const call = watched.get(event.toolCallId);
		if (call?.stoppedAt === undefined) return;
		return {
			content: [...event.content, { type: "text", text: report(call, call.stoppedAt) }],
			structuredContent: event.structuredContent,
		};
	});

	pi.on("tool_execution_end", (event) => finish(event.toolCallId));

	pi.on("session_shutdown", () => {
		for (const toolCallId of [...watched.keys()]) finish(toolCallId);
	});
}
