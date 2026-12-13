import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ExtensionAPI, ExtensionContext } from "../../src/core/extensions/types.ts";
import { invokeHarness } from "../../src/joi/harness-runtime.ts";
import { joiHarnessWorkflow } from "../../src/joi/harness-workflow.ts";

vi.mock("../../src/joi/harness-runtime.ts", () => ({
	harnessAvailable: () => true,
	invokeHarness: vi.fn(),
}));

interface TestTool {
	name: string;
	execute(
		id: string,
		params: unknown,
		signal: undefined,
		update: undefined,
		context: ExtensionContext,
	): Promise<unknown>;
}

function workflow(cwd = process.cwd()) {
	const tools = new Map<string, TestTool>();
	const handlers = new Map<string, (event: never, ctx: ExtensionContext) => void>();
	const ctx = { mode: "tui", cwd } as ExtensionContext;
	joiHarnessWorkflow({
		on: (type: string, handler: (event: never, ctx: ExtensionContext) => void) => handlers.set(type, handler),
		registerTool: (definition: TestTool) => tools.set(definition.name, definition),
	} as unknown as ExtensionAPI);
	function emit(name: string, event: Record<string, unknown> = {}) {
		handlers.get(name)?.(event as never, ctx);
	}
	function tool(toolName: string, args: Record<string, unknown>) {
		const event = { toolName, args, toolCallId: "test" };
		emit("tool_execution_start", event);
		emit("tool_execution_end", { ...event, isError: false });
	}
	function prompt() {
		const systemPromptOptions = { appendSystemPrompt: "" };
		emit("before_agent_start", { systemPromptOptions });
		return systemPromptOptions.appendSystemPrompt;
	}
	return {
		emit,
		tool,
		prompt,
		run: (params: unknown) => tools.get("harness_l3")!.execute("call", params, undefined, undefined, ctx),
	};
}

describe("Joi Harness completion guidance", () => {
	it("keeps internal sync and closure out of user deliverables without hiding real blockers", () => {
		const instructions = workflow().prompt();
		expect(instructions).toContain("按用户要求的交付物和验收条件判断完成");
		expect(instructions).toContain("不加入计划或 todo");
		expect(instructions).toContain("不列为遗留、未完成或后续待办");
		expect(instructions).toContain("不等待同步清零或 task close");
		expect(instructions).toContain("用户明确要求检查或处理 Harness");
		expect(instructions).toContain("实际阻碍交付或验收");
		expect(instructions).not.toContain("有 pending 或冲突如实报告");
		expect(instructions).not.toContain("另有 N 条 pending");
	});
});

describe("Joi idle Harness captures", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.mocked(invokeHarness).mockResolvedValue({
			requestId: "request",
			exitCode: 0,
			stdout: JSON.stringify({ ok: true, data: { result: { scanPending: false } } }),
		});
	});
	afterEach(() => {
		vi.clearAllMocks();
		vi.useRealTimers();
	});

	it("does not schedule full scans for read-only shell calls", async () => {
		const { tool, emit } = workflow();
		for (const command of ["git status", "rg pattern", "git log -1"]) tool("bash", { command });
		emit("agent_settled");
		await vi.advanceTimersByTimeAsync(45000);
		expect(invokeHarness).not.toHaveBeenCalled();
	});

	it("invalidates the previous hint when a shell call changes a workspace file", async () => {
		const cwd = await mkdtemp(join(tmpdir(), "joi-idle-"));
		const { emit, tool, prompt } = workflow(cwd);
		try {
			tool("edit", { path: "note.txt" });
			emit("agent_settled");
			await vi.advanceTimersByTimeAsync(45000);
			expect(prompt()).toContain("后台同步采集 requestId");
			emit("tool_execution_start", { toolName: "bash", args: { command: "echo a > note.txt" } });
			await writeFile(join(cwd, "note.txt"), "a");
			await vi.waitFor(() => expect(prompt()).not.toContain("后台同步采集 requestId"));
			emit("tool_execution_end", { toolName: "bash", isError: false });
			emit("agent_settled");
			await vi.advanceTimersByTimeAsync(45000);
			expect(invokeHarness).toHaveBeenCalledTimes(2);
		} finally {
			emit("session_shutdown");
			await rm(cwd, { recursive: true, force: true });
		}
	});

	it("forgets a completed capture after another write and cancels idle work on shutdown", async () => {
		const { emit, tool, prompt } = workflow();
		tool("write", { path: "index.ts" });
		emit("agent_settled");
		await vi.advanceTimersByTimeAsync(45000);
		expect(prompt()).toContain("后台同步采集 requestId");
		tool("edit", { path: "index.ts" });
		expect(prompt()).not.toContain("后台同步采集 requestId");
		emit("agent_settled");
		emit("session_shutdown");
		emit("agent_settled");
		await vi.advanceTimersByTimeAsync(45000);
		expect(invokeHarness).toHaveBeenCalledTimes(1);
	});

	it("routes projected data to the original cached receipt", async () => {
		const { prompt, run } = workflow();
		expect(prompt()).toContain("receipt show");
		const args = [
			"8802787c-49f5-448c-bfaa-56390749968b",
			`--hash=${"0".repeat(64)}`,
			"--field=/data/result/pendingPaths",
			"--offset=20",
		];
		await run({ operation: "receipt show", args });
		expect(vi.mocked(invokeHarness).mock.calls[0]?.[0]).toEqual(["receipt", "show", ...args]);
	});

	it("keeps a running capture when queried and ignores a late result after another write", async () => {
		const { emit, tool, prompt } = workflow();
		const pending = Promise.withResolvers<Awaited<ReturnType<typeof invokeHarness>>>();
		vi.mocked(invokeHarness).mockReturnValueOnce(pending.promise);
		tool("write", { path: "index.ts" });
		emit("agent_settled");
		await vi.advanceTimersByTimeAsync(45000);
		const id = prompt().match(/后台同步采集 requestId ([a-f0-9-]+)/)?.[1];
		expect(id).toBeDefined();
		tool("harness_l3", { operation: "request status", args: [id] });
		expect(prompt()).toContain("进行中");
		tool("write", { path: "other.ts" });
		pending.resolve({
			requestId: id!,
			exitCode: 0,
			stdout: JSON.stringify({ ok: true, data: { result: { scanPending: false } } }),
		});
		await pending.promise;
		expect(prompt()).not.toContain("后台同步采集 requestId");
		emit("agent_settled");
		await vi.advanceTimersByTimeAsync(45000);
		expect(invokeHarness).toHaveBeenCalledTimes(2);
	});
});
