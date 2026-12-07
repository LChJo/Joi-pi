// Source-level UI integration tests, not a full InteractiveMode startup or physical-terminal test.
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { test } from "node:test";
import { Container, ScrollView, Text, visibleWidth } from "@earendil-works/pi-tui";
import { VirtualTerminal } from "../../packages/tui/test/virtual-terminal.ts";
import type { ExtensionUIContext } from "../../packages/coding-agent/src/core/extensions/types.ts";
import { FooterDataProvider } from "../../packages/coding-agent/src/core/footer-data-provider.ts";
import { KeybindingsManager } from "../../packages/coding-agent/src/core/keybindings.ts";
import { CustomEditor } from "../../packages/coding-agent/src/modes/interactive/components/custom-editor.ts";
import { UserMessageComponent } from "../../packages/coding-agent/src/modes/interactive/components/user-message.ts";
import { createInteractiveTui, InteractiveMode } from "../../packages/coding-agent/src/modes/interactive/interactive-mode.ts";
import { getEditorTheme, initTheme } from "../../packages/coding-agent/src/modes/interactive/theme/theme.ts";
import { details, fixture, mount } from "./widget.ts";

class RecordingTerminal extends VirtualTerminal {
	writes: string[] = [];
	override write(data: string): void {
		this.writes.push(data);
		super.write(data);
	}
}

const evidence = new URL("../../docs/downstream/b06-evidence/", import.meta.url);
const snapshots: object[] = [];
const themeAnsi = new Map<string, readonly string[]>();

for (const palette of ["dark", "light"]) {
	for (const width of [80, 36]) {
		test(`${palette}/${width}: real UI setters, editor focus, detail scrolling, cancellation and restoration`, async () => {
			initTheme(palette);
			const terminal = new RecordingTerminal(width, 30);
			const ui = createInteractiveTui({ tuiMode: "regular", showHardwareCursor: false, logDirectory: process.env.HOME!, terminal });
			const keybindings = new KeybindingsManager();
			const editor = new CustomEditor(ui, getEditorTheme(), keybindings);
			const above = new Container();
			const below = new Container();
			const editorContainer = new Container();
			editorContainer.addChild(editor);
			const headerContainer = new Container();
			const builtInHeader = new Text("Official header placeholder", 0, 0);
			headerContainer.addChild(builtInHeader);
			const footerContainer = new Container();
			const footer = new Text("Official footer placeholder", 0, 0);
			footerContainer.addChild(footer);
			const footerDataProvider = new FooterDataProvider(process.env.HOME!);
			// Match upstream prototype-based UI unit tests: fields supply layout, all UI methods stay real.
			// Private API access is confined to this PoC and does not validate constructor/startup wiring.
			const host = Object.assign(Object.create(InteractiveMode.prototype), {
				ui, editor, keybindings, widgetContainerAbove: above, widgetContainerBelow: below,
				extensionWidgetsAbove: new Map(), extensionWidgetsBelow: new Map(),
				extensionDialogs: [], extensionOverlays: new Map(), editorContainer,
				headerContainer, builtInHeader, footerContainer, footer, footerDataProvider,
				programStatus: { setBlocked() {} }, disposeActiveSelector() {},
			}) as { createExtensionUIContext(): ExtensionUIContext };
			const ctx = host.createExtensionUIContext();
			for (const component of [headerContainer, new UserMessageComponent("Transcript: user prompt (fixture)"), above, editorContainer, below, footerContainer]) ui.addChild(component);
			ui.setFocus(editor);
			ui.start();
			try {
				const clear = mount(ctx, fixture);
				ctx.setHeader((_tui, theme) => new Text(theme.fg("accent", "B06 fixture header"), 0, 0));
				ctx.setFooter((_tui, theme, data) => ({
					render: (w) => new Text(theme.fg("dim", [...data.getExtensionStatuses().values()].join(" ")), 0, 0).render(w),
					invalidate() {},
				}));
				terminal.sendInput("draft");
				await terminal.waitForRender();
				assert.equal(editor.getText(), "draft");
				assert.equal(ui.getFocusedComponent(), editor);
				const passive = terminal.getViewport();
				for (const value of ["Binding:", "Phase:", "Skill:", "Reason:", "Verify:", "error:", "Transcript:", "draft"]) assert.ok(passive.join("\n").includes(value), value);
				const widget = above.children.at(-1)!;
				const ansi = widget.render(width);
				assert.ok(ansi.some((line) => line.includes("\x1b[")), "semantic tokens emit ANSI");
				assert.ok(ansi.every((line) => visibleWidth(line) <= width));
				if (palette === "dark") themeAnsi.set(String(width), ansi);
				else assert.notDeepEqual(ansi, themeAnsi.get(String(width)), "dark/light token output differs");
				const pending = details(ctx, fixture);
				await terminal.waitForRender();
				assert.notEqual(ui.getFocusedComponent(), editor);
				terminal.sendInput("x");
				assert.equal(editor.getText(), "draft", "dialog owns input");
				const initial = terminal.getViewport();
				for (let i = 0; i < 200; i++) terminal.sendInput("\x1b[B");
				await terminal.waitForRender();
				const scrolled = terminal.getViewport();
				assert.ok(scrolled.join("\n").includes("END-OF-REASON"));
				assert.notDeepEqual(scrolled, initial);
				terminal.sendInput("\x1b[A");
				await terminal.waitForRender();
				const up = terminal.getViewport();
				assert.notDeepEqual(up, scrolled);
				terminal.sendInput("\x1b");
				assert.equal(await pending, "cancelled");
				assert.equal(ui.getFocusedComponent(), editor);
				assert.equal(editor.getText(), "draft");
				terminal.sendInput("!");
				await terminal.waitForRender();
				assert.equal(editor.getText(), "draft!");
				const confirm = details(ctx, fixture);
				await terminal.waitForRender();
				terminal.sendInput("\r");
				assert.equal(await confirm, "confirmed");
				mount(ctx, { ...fixture, outcome: { kind: "cancelled", message: "user cancelled; not archived" } });
				await terminal.waitForRender();
				const cancelled = terminal.getViewport();
				assert.ok(cancelled.join("\n").includes("cancelled:"));
				terminal.resize(width === 80 ? 36 : 80, 30);
				await terminal.waitForRender();
				assert.equal(editor.getText(), "draft!");
				clear();
				ctx.setHeader(undefined);
				ctx.setFooter(undefined);
				await terminal.waitForRender();
				assert.equal(footerDataProvider.getExtensionStatuses().size, 0);
				assert.equal(headerContainer.children[0], builtInHeader);
				assert.equal(footerContainer.children[0], footer);
				assert.ok(!terminal.getViewport().join("\n").includes("Binding:"));
				snapshots.push({ palette, width, ansi, passive, initial, scrolled, up, cancelled, cleared: terminal.getViewport() });
				writeFileSync(new URL(`terminal-${palette}-${width}.ansi.txt`, evidence), terminal.writes.join(""));
			} finally {
				ui.stop();
				footerDataProvider.dispose();
			}
		});
	}
}

test("fullscreen production renderer scrolls transcript with wheel input", async () => {
	const terminal = new RecordingTerminal(60, 8);
	const ui = createInteractiveTui({ tuiMode: "fullscreen", showHardwareCursor: false, logDirectory: process.env.HOME!, terminal });
	const scroll = new ScrollView(new Text(Array.from({ length: 40 }, (_, i) => `Transcript line ${i}`).join("\n"), 0, 0), { follow: "end", primary: true });
	ui.setLayoutRoot(scroll);
	ui.start();
	try {
		await terminal.waitForRender();
		const before = terminal.getViewport();
		const offset = scroll.scrollTop;
		terminal.sendInput("\x1b[<64;1;1M");
		await terminal.waitForRender();
		assert.ok(scroll.scrollTop < offset);
		assert.notDeepEqual(terminal.getViewport(), before);
		snapshots.push({ kind: "isolated fullscreen transcript scroll (not full host composition)", before, after: terminal.getViewport() });
	} finally { ui.stop(); }
	writeFileSync(new URL("snapshots.json", evidence), JSON.stringify(snapshots, null, 2) + "\n");
});
