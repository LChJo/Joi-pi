import { Text, type TUI, visibleWidth } from "@earendil-works/pi-tui";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import type { ExtensionAPI, ToolRendererResolver } from "../../src/core/extensions/types.ts";
import { SettingsManager } from "../../src/core/settings-manager.ts";
import { withBuiltInRenderers } from "../../src/core/tools/renderers/index.ts";
import { setAgentEdition } from "../../src/joi/edition.ts";
import { joiTranscript, quietToolRenderers } from "../../src/joi/transcript.ts";
import { ToolExecutionComponent } from "../../src/modes/interactive/components/tool-execution.ts";
import { initTheme } from "../../src/modes/interactive/theme/theme.ts";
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

function visible(row: ToolExecutionComponent, width = 100): string {
	return row
		.render(width)
		.map(stripAnsi)
		.filter((line) => line.trim())
		.join("\n");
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

	it("displays edit statistics and expands the stored diff rather than rereading the current file", () => {
		const row = createRow("edit", { path: "not-existing-fixture.txt", oldText: "before", newText: "after" });
		row.setArgsComplete();
		row.updateResult({
			content: [{ type: "text", text: "Edited" }],
			details: { diff: "-1 before\n+1 after", firstChangedLine: 1 },
			isError: false,
		});
		expect(visible(row)).toContain("+1/-1");
		expect(visible(row)).not.toContain("before");
		row.setExpanded(true);
		expect(visible(row)).toContain("before");
		expect(visible(row)).toContain("after");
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
});
