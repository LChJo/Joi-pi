import type { AssistantMessage } from "@earendil-works/pi-ai";
import { Text, type TUI, type TuiMouseEvent, visibleWidth } from "@earendil-works/pi-tui";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { VirtualTerminal } from "../../../tui/test/virtual-terminal.ts";
import type { ExtensionAPI, ToolRendererResolver, ToolRenderers } from "../../src/core/extensions/types.ts";
import { SettingsManager } from "../../src/core/settings-manager.ts";
import { withBuiltInRenderers } from "../../src/core/tools/renderers/index.ts";
import { codemodeRenderers } from "../../src/extensions/codemode/renderer.ts";
import { setAgentEdition } from "../../src/joi/edition.ts";
import { isQuietToolRenderer, joiTranscript, quietToolRenderers } from "../../src/joi/transcript.ts";
import { JoiTranscriptContainer } from "../../src/joi/transcript-groups.ts";
import { AssistantMessageComponent } from "../../src/modes/interactive/components/assistant-message.ts";
import { ToolExecutionComponent } from "../../src/modes/interactive/components/tool-execution.ts";
import { initTheme } from "../../src/modes/interactive/theme/theme.ts";
import { createInteractiveTui } from "../../src/modes/interactive/tui-renderer.ts";
import { stripAnsi } from "../../src/utils/ansi.ts";

function createRow(name: string, args: Record<string, unknown>) {
	const tui = { requestRender: () => {} } as unknown as TUI;
	return new ToolExecutionComponent(
		name,
		"fixture",
		args,
		{},
		quietToolRenderers(name, withBuiltInRenderers(name, undefined)),
		tui,
		process.cwd(),
	);
}

function createCodemodeRow(code: string, renderers: ToolRenderers | undefined) {
	const tui = { requestRender: () => {} } as unknown as TUI;
	return new ToolExecutionComponent("codemode", "codemode-fixture", { code }, {}, renderers, tui, process.cwd());
}

function visible(row: ToolExecutionComponent, width = 100): string {
	return row
		.render(width)
		.map(stripAnsi)
		.filter((line) => line.trim())
		.join("\n");
}

function assistantPrelude(id: string, hidden = true, text?: string): AssistantMessageComponent {
	const content: AssistantMessage["content"] = [
		{ type: "thinking", thinking: `reasoning ${id}` },
		...(text ? [{ type: "text" as const, text }] : []),
		{ type: "toolCall", id, name: "bash", arguments: { command: id } },
	];
	return new AssistantMessageComponent(
		{
			role: "assistant",
			content,
			api: "openai-responses",
			provider: "openai",
			model: "fixture",
			usage: {
				input: 0,
				output: 0,
				cacheRead: 0,
				cacheWrite: 0,
				totalTokens: 0,
				cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, total: 0 },
			},
			stopReason: "toolUse",
			timestamp: 0,
		},
		hidden,
	);
}

function renderChat(chat: JoiTranscriptContainer, width = 100): string[] {
	return chat
		.render(width)
		.map(stripAnsi)
		.filter((line) => line.trim());
}

function click(chat: JoiTranscriptContainer, target: string, width = 100): void {
	const lines = chat.render(width);
	const y = lines.findIndex((line) => stripAnsi(line).includes(target));
	expect(y).toBeGreaterThanOrEqual(0);
	const event: TuiMouseEvent = {
		type: "click",
		button: "left",
		x: 2,
		y,
		screenX: 2,
		screenY: y,
		width,
		height: lines.length,
		shift: false,
		alt: false,
		ctrl: false,
	};
	expect(chat.handleMouse(event)?.handled).toBe(true);
}

describe("Joi quiet transcript", () => {
	beforeAll(() => initTheme("dark"));
	afterEach(() => setAgentEdition("pi"));

	it("defaults only Joi to hidden thinking while respecting explicit settings", () => {
		setAgentEdition("pi");
		expect(SettingsManager.inMemory().getHideThinkingBlock()).toBe(false);
		setAgentEdition("joi");
		expect(SettingsManager.inMemory().getHideThinkingBlock()).toBe(true);
		expect(SettingsManager.inMemory({ hideThinkingBlock: false }).getHideThinkingBlock()).toBe(false);
		expect(SettingsManager.inMemory({ defaultThinkingLevel: "high" }).getDefaultThinkingLevel()).toBe("high");
	});

	it("keeps a long shell call and result to one line with visible status at narrow widths", () => {
		const command = `cat ${"long-directories/".repeat(20)}file.txt`;
		const row = createRow("bash", { command });
		row.updateResult({
			content: [{ type: "text", text: "secret-output-not-a-summary" }],
			isError: false,
			durationMs: 200,
		});
		const compact = visible(row, 40);
		expect(compact).toContain("bash");
		expect(compact).toContain("0.2s");
		expect(compact).not.toContain("secret-output-not-a-summary");
		expect(compact.split("\n")).toHaveLength(1);
		expect(visibleWidth(compact)).toBeLessThanOrEqual(40);
		row.setExpanded(true);
		expect(visible(row, 500)).toContain(command);
		expect(visible(row, 500)).toContain("secret-output-not-a-summary");
		row.setExpanded(false);
		expect(visible(row, 40)).toBe(compact);
	});

	it("keeps exit codes and a bounded error preview while expansion restores diagnostics", () => {
		const row = createRow("bash", { command: "fixture command" });
		const text = "Earlier diagnostic\nLast diagnostic\n\nCommand exited with code 2";
		row.updateResult({ content: [{ type: "text", text }], isError: true, durationMs: 300 });
		expect(visible(row)).toContain("exit 2");
		expect(visible(row)).toContain("Last diagnostic");
		expect(visible(row)).not.toContain("Earlier diagnostic");
		row.setExpanded(true);
		expect(visible(row)).toContain("Earlier diagnostic");
		expect(visible(row)).toContain("Command exited with code 2");
	});

	it.each([
		["read", { path: "example.txt" }, "one\ntwo", "2 lines"],
		["grep", { pattern: "needle", path: "." }, "No matches found", "0 results"],
		["ls", { path: "." }, "a.txt\nb.txt", "2 result lines"],
		["write", { path: "example.txt", content: "first\nsecond\n" }, "Written", "2 lines"],
	] as const)("summarizes %s without displaying the payload", (name, args, output, fact) => {
		const row = createRow(name, args);
		row.updateResult({ content: [{ type: "text", text: output }], isError: false });
		expect(visible(row)).toContain(fact);
		expect(visible(row)).not.toContain(output);
		expect(visible(row).split("\n")).toHaveLength(1);
	});

	it("keeps recorded edit diffs visible between collapsed tool groups without duplicating them on expansion", () => {
		let resolver: ToolRendererResolver | undefined;
		joiTranscript({
			registerToolRenderer: (value: ToolRendererResolver) => {
				resolver = value;
			},
			getAllTools: () => [],
		} as unknown as ExtensionAPI);
		setAgentEdition("joi");
		const native = withBuiltInRenderers("edit", undefined);
		const renderers = resolver?.("edit", () => native);
		expect(renderers).toBe(native);
		const row = new ToolExecutionComponent(
			"edit",
			"edit-fixture",
			{ path: "not-existing-fixture.txt", oldText: "before", newText: "after" },
			{},
			renderers,
			{ requestRender: () => {} } as unknown as TUI,
			process.cwd(),
		);
		// History replay uses the actual stored diff, even when today's file does not exist.
		row.updateResult({
			content: [{ type: "text", text: "Edited" }],
			details: { diff: "-1 before\n+1 after", firstChangedLine: 1 },
			isError: false,
		});
		const chat = new JoiTranscriptContainer();
		const read = createRow("read", { path: "input.txt" });
		read.updateResult({ content: [{ type: "text", text: "hidden read output" }], isError: false });
		const bash = createRow("bash", { command: "verify" });
		bash.updateResult({ content: [{ type: "text", text: "hidden bash output" }], isError: false });
		chat.addChild(read);
		chat.addChild(row);
		chat.addChild(bash);
		const collapsed = renderChat(chat).join("\n");
		expect(collapsed.match(/1 tool call/g)).toHaveLength(2);
		expect(collapsed).toContain("not-existing-fixture.txt");
		expect(collapsed).toContain("before");
		expect(collapsed).toContain("after");
		expect(collapsed).not.toContain("hidden read output");
		expect(collapsed).not.toContain("hidden bash output");
		expect(collapsed).not.toContain("Edited");
		const diffCard = visible(row);
		for (const tool of [read, row, bash]) tool.setExpanded(true);
		chat.setGroupsExpanded(true);
		const expanded = renderChat(chat).join("\n");
		expect(expanded).toContain("hidden read output");
		expect(expanded).toContain("hidden bash output");
		expect(visible(row)).toBe(diffCard);
		for (const tool of [read, row, bash]) tool.setExpanded(false);
		chat.setGroupsExpanded(false);
		expect(renderChat(chat).join("\n")).toBe(collapsed);
	});

	it("folds an unrendered tool but keeps plugin-defined renderers intact", () => {
		let resolver: ToolRendererResolver | undefined;
		const pi = {
			registerToolRenderer: (value: ToolRendererResolver) => {
				resolver = value;
			},
		} as unknown as ExtensionAPI;
		joiTranscript(pi);
		const custom = { renderCall: () => new Text("custom", 0, 0) };
		setAgentEdition("joi");
		expect(resolver?.("custom", () => custom)).toBe(custom);
		expect(resolver?.("unknown", () => ({}))?.renderShell).toBe("self");
		expect(resolver?.("mcp__docs__search", () => undefined)).toBeUndefined();
		const row = createRow("unknown", { value: "private parameters" });
		row.updateResult({ content: [{ type: "text", text: "very detailed result" }], isError: false });
		expect(visible(row)).not.toContain("very detailed result");
		row.setExpanded(true);
		expect(visible(row)).toContain("private parameters");
		expect(visible(row)).toContain("very detailed result");
		setAgentEdition("pi");
		expect(resolver?.("unknown", () => undefined)).toBeUndefined();
	});

	it("folds built-in codemode calls into one line, groups them, and expands into the codemode renderers", () => {
		let resolver: ToolRendererResolver | undefined;
		joiTranscript({
			registerToolRenderer: (value: ToolRendererResolver) => {
				resolver = value;
			},
			getAllTools: () => [{ name: "codemode", sourceInfo: { path: "builtin:codemode" } }],
		} as unknown as ExtensionAPI);
		setAgentEdition("joi");
		const renderers = resolver?.("codemode", () => codemodeRenderers);
		expect(isQuietToolRenderer(renderers)).toBe(true);
		const code = [
			"const first = await tools.read({ path: 'a.txt' });",
			"const second = await tools.bash({ command: 'ls' });",
			"return first + second;",
		].join("\n");
		const row = createCodemodeRow(code, renderers);
		row.updateResult({
			content: [
				{ type: "text", text: "Script completed\nWall time 0.2 seconds\nOutput:\n" },
				{ type: "text", text: "SCRIPT_OUTPUT" },
			],
			details: {
				calls: [
					{ id: "codemode-fixture/1", name: "read", args: "{}", status: "ok", durationMs: 5 },
					{ id: "codemode-fixture/2", name: "bash", args: "{}", status: "error", error: "boom" },
				],
			},
			isError: false,
			durationMs: 200,
		});
		const collapsed = visible(row);
		expect(collapsed.split("\n")).toHaveLength(1);
		expect(collapsed).toContain("codemode read, bash");
		expect(collapsed).toContain("2 calls · 1 failed");
		expect(collapsed).not.toContain("tools.read");
		expect(collapsed).not.toContain("SCRIPT_OUTPUT");
		const chat = new JoiTranscriptContainer();
		const shell = createRow("bash", { command: "verify" });
		shell.updateResult({ content: [{ type: "text", text: "shell output" }], isError: false });
		chat.addChild(shell);
		chat.addChild(row);
		expect(renderChat(chat)).toEqual([expect.stringContaining("2 tool calls · codemode read, bash · ✓")]);
		row.setExpanded(true);
		const expanded = visible(row, 200);
		expect(expanded).toContain("tools.read");
		expect(expanded).toContain("SCRIPT_OUTPUT");
		expect(expanded).toContain("boom");
		row.setExpanded(false);
		expect(visible(row)).toBe(collapsed);
	});

	it("previews a failed codemode script's reason instead of its header", () => {
		const row = createCodemodeRow(
			"await tools.read({ path: 'a.txt' })",
			quietToolRenderers("codemode", codemodeRenderers),
		);
		row.updateResult({
			content: [
				{ type: "text", text: "Script failed\nWall time 0.1 seconds\nOutput:\n" },
				{
					type: "text",
					text: "partial output\nScript error:\nTypeError: x is not a function\n\nTool calls made before the failure (they are not undone): read (ok)",
				},
			],
			details: { calls: [{ id: "codemode-fixture/1", name: "read", args: "{}", status: "ok" }] },
			isError: true,
			durationMs: 100,
		});
		const collapsed = visible(row);
		expect(collapsed).toContain("failed");
		expect(collapsed).toContain("TypeError: x is not a function");
		expect(collapsed).not.toContain("Script failed");
		expect(collapsed).not.toContain("partial output");
		row.setExpanded(true);
		expect(visible(row, 200)).toContain("partial output");
	});

	it("leaves a codemode tool registered by another extension with its own renderers", () => {
		let resolver: ToolRendererResolver | undefined;
		joiTranscript({
			registerToolRenderer: (value: ToolRendererResolver) => {
				resolver = value;
			},
			getAllTools: () => [{ name: "codemode", sourceInfo: { path: "/extensions/custom-codemode.ts" } }],
		} as unknown as ExtensionAPI);
		setAgentEdition("joi");
		const custom = { renderCall: () => new Text("custom codemode", 0, 0) };
		expect(resolver?.("codemode", () => custom)).toBe(custom);
	});

	it("groups consecutive quiet calls across hidden tool-only thinking and expands compact member rows independently", () => {
		const chat = new JoiTranscriptContainer();
		const first = createRow("bash", { command: "first command" });
		const second = createRow("bash", { command: "second command" });
		chat.addChild(assistantPrelude("first"));
		chat.addChild(first);
		chat.addChild(assistantPrelude("second"));
		chat.addChild(second);
		first.updateResult({ content: [{ type: "text", text: "FIRST_OUTPUT" }], isError: false });
		expect(renderChat(chat)).toEqual([expect.stringContaining("2 tool calls · bash second command · 1 running")]);
		second.updateResult({ content: [{ type: "text", text: "SECOND_OUTPUT" }], isError: false });
		expect(renderChat(chat)).toEqual([expect.stringContaining("▸ 2 tool calls · bash second command · ✓")]);
		click(chat, "2 tool calls");
		const expanded = renderChat(chat);
		expect(expanded).toHaveLength(3);
		expect(expanded[0]).toContain("▾ 2 tool calls");
		expect(expanded[1]).toContain("first command");
		expect(expanded[2]).toContain("second command");
		expect(expanded.join("\n")).not.toContain("FIRST_OUTPUT");
		click(chat, "first command");
		expect(renderChat(chat).join("\n")).toContain("FIRST_OUTPUT");
		expect(renderChat(chat).join("\n")).not.toContain("SECOND_OUTPUT");
		click(chat, "2 tool calls");
		expect(renderChat(chat)).toHaveLength(1);
		expect(chat.children).toContain(first);
		expect(chat.children).toContain(second);
	});

	it("keeps groups stable while appending calls, surfaces errors, and honors global expansion", () => {
		const chat = new JoiTranscriptContainer();
		const first = createRow("bash", { command: "first command" });
		first.updateResult({ content: [{ type: "text", text: "first output" }], isError: false });
		chat.addChild(first);
		click(chat, "1 tool call");
		const second = createRow("bash", { command: "bad command" });
		chat.addChild(second);
		second.updateResult({ content: [{ type: "text", text: "failure diagnostic" }], isError: true });
		expect(renderChat(chat)[0]).toContain("▾ 2 tool calls");
		expect(renderChat(chat)[0]).toContain("1 failed");
		chat.setGroupsExpanded(false);
		expect(renderChat(chat, 34)).toHaveLength(1);
		expect(renderChat(chat, 34)[0]).toContain("1 failed");
		expect(visibleWidth(renderChat(chat, 34)[0]!)).toBeLessThanOrEqual(34);
		for (const row of [first, second]) row.setExpanded(true);
		chat.setGroupsExpanded(true);
		expect(renderChat(chat).join("\n")).toContain("failure diagnostic");
		expect(renderChat(chat).join("\n")).toContain("first output");
		chat.clear();
		expect(chat.render(80)).toEqual([]);
	});

	it("preserves assistant prose, explicitly visible thinking, and custom cards as group boundaries", () => {
		const chat = new JoiTranscriptContainer();
		const custom = new ToolExecutionComponent(
			"harness_l3",
			"custom",
			{},
			{},
			{
				renderCall: () => new Text("Harness receipt", 0, 0),
			},
			{ requestRender: () => {} } as unknown as TUI,
			process.cwd(),
		);
		chat.addChild(createRow("bash", { command: "one" }));
		chat.addChild(assistantPrelude("prose", true, "Visible progress update"));
		chat.addChild(createRow("bash", { command: "two" }));
		chat.addChild(custom);
		chat.addChild(assistantPrelude("visible", false));
		chat.addChild(createRow("bash", { command: "three" }));
		const rendered = renderChat(chat).join("\n");
		expect(rendered.match(/1 tool call/g)).toHaveLength(3);
		expect(rendered).toContain("Visible progress update");
		expect(rendered).toContain("reasoning visible");
		expect(rendered).toContain("Harness receipt");
	});

	it("renders and toggles the grouped transcript through the real fullscreen TUI mouse path", async () => {
		const terminal = new VirtualTerminal(80, 18);
		const ui = createInteractiveTui({
			tuiMode: "fullscreen",
			showHardwareCursor: false,
			logDirectory: process.cwd(),
			terminal,
		});
		const chat = new JoiTranscriptContainer();
		for (const command of ["first command", "second command", "third command"]) {
			chat.addChild(assistantPrelude(command));
			const row = createRow("bash", { command });
			row.updateResult({ content: [{ type: "text", text: "OUTPUT" }], isError: false });
			chat.addChild(row);
		}
		ui.addChild(chat);
		ui.start();
		try {
			ui.renderNow();
			await terminal.flush();
			const collapsed = terminal.getViewport();
			const y = collapsed.findIndex((line) => line.includes("3 tool calls"));
			expect(y).toBeGreaterThanOrEqual(0);
			expect(collapsed.join("\n")).not.toContain("first command");
			terminal.sendInput(`\x1b[<0;3;${y + 1}M`);
			terminal.sendInput(`\x1b[<0;3;${y + 1}m`);
			ui.renderNow();
			await terminal.flush();
			const expanded = terminal.getViewport().join("\n");
			expect(expanded).toContain("first command");
			expect(expanded).toContain("second command");
			expect(expanded).not.toContain("OUTPUT");
		} finally {
			ui.stop();
		}
	});
});
