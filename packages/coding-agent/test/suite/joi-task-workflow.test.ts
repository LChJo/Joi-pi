import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fauxAssistantMessage, fauxToolCall } from "@earendil-works/pi-ai";
import { type Component, Container, Spacer, Text, VStack } from "@earendil-works/pi-tui";
import { afterEach, describe, expect, it, vi } from "vitest";
import { VirtualTerminal } from "../../../tui/test/virtual-terminal.ts";
import { joiTaskWorkflow } from "../../src/joi/task-workflow.ts";
import { createChatViewport } from "../../src/modes/interactive/chat-viewport.ts";
import { initTheme, theme } from "../../src/modes/interactive/theme/theme.ts";
import { createInteractiveTui } from "../../src/modes/interactive/tui-renderer.ts";
import { createTestExtensionsResult, createTestResourceLoader } from "../utilities.ts";
import { createHarness, createTestUiContext, getToolResult, type Harness } from "./harness.ts";

async function createWorkflowHarness(): Promise<Harness> {
	// Reload must evaluate the extension factory again, like the production resource loader.
	let extensions = await createTestExtensionsResult([joiTaskWorkflow]);
	const loader = createTestResourceLoader({ extensionsResult: extensions });
	loader.getExtensions = () => extensions;
	loader.reload = async () => {
		extensions = await createTestExtensionsResult([joiTaskWorkflow]);
	};
	return createHarness({ resourceLoader: loader });
}

describe("Joi task workflow", () => {
	let harness: Harness | undefined;
	afterEach(() => harness?.cleanup());

	it("caps the todo widget at four single-line items and scrolls it independently in fullscreen", async () => {
		initTheme("dark");
		harness = await createWorkflowHarness();
		const terminal = new VirtualTerminal(48, 20);
		const ui = createInteractiveTui({
			tuiMode: "fullscreen",
			showHardwareCursor: false,
			logDirectory: harness.tempDir,
			terminal,
			fullscreenWheelScrollLines: 1,
		});
		const widgetsAbove = new VStack([new Spacer(1)]);
		let mountedWidget: (Component & { dispose?(): void }) | undefined;
		const viewport = createChatViewport({
			document: new Text(Array.from({ length: 40 }, (_, i) => `Transcript ${i + 1}`).join("\n"), 0, 0),
			pendingMessages: new Container(),
			status: new Container(),
			editor: new Text("Editor", 0, 1),
			footer: new Container(),
			widgetsAbove,
		});
		await harness.session.bindExtensions({
			mode: "tui",
			uiContext: createTestUiContext({
				setWidget: (key, content) => {
					if (key !== "joi-todos") return;
					mountedWidget?.dispose?.();
					widgetsAbove.clear();
					widgetsAbove.addChild(new Spacer(1));
					mountedWidget = typeof content === "function" ? content(ui, theme) : undefined;
					if (mountedWidget) widgetsAbove.addChild(mountedWidget);
					ui.requestRender();
				},
			}),
		});
		let finishRun!: () => void;
		const unfinishedRun = new Promise<void>((resolve) => {
			finishRun = resolve;
		});
		harness.setResponses([
			fauxAssistantMessage(
				fauxToolCall("todo", {
					action: "set",
					items: ["第一项".repeat(40), "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh"],
				}),
				{ stopReason: "toolUse" },
			),
			fauxAssistantMessage(fauxToolCall("todo", { action: "update", id: 1, status: "completed" }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage(fauxToolCall("todo", { action: "update", id: 2, status: "in_progress" }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage(fauxToolCall("todo", { action: "update", id: 3, status: "blocked" }), {
				stopReason: "toolUse",
			}),
			async () => {
				await unfinishedRun;
				return fauxAssistantMessage("Checklist ready");
			},
		]);
		ui.setLayoutRoot(viewport.root);
		ui.start();
		const prompt = harness.session.prompt("create the checklist");
		async function clickHeader(label: string): Promise<void> {
			const lines = terminal.getViewport();
			const y = lines.findIndex((line) => line.includes("Todos ") && line.includes(label));
			expect(y).toBeGreaterThanOrEqual(0);
			const x = lines[y]!.indexOf(label) + 1;
			terminal.sendInput(`\x1b[<0;${x};${y + 1}M`);
			terminal.sendInput(`\x1b[<0;${x};${y + 1}m`);
			ui.renderNow();
			await terminal.flush();
		}
		try {
			await vi.waitFor(async () => {
				ui.renderNow();
				await terminal.flush();
				expect(terminal.getViewport().join("\n")).toMatch(/Todos 1\/7 +[·•] In progress/);
			});
			const runningHeader = terminal.getViewport().find((line) => line.includes("Todos 1/7"));
			await vi.waitFor(
				async () => {
					await terminal.flush();
					expect(terminal.getViewport().find((line) => line.includes("Todos 1/7"))).not.toBe(runningHeader);
				},
				{ timeout: 2500 },
			);
			finishRun();
			await prompt;
			ui.renderNow();
			await terminal.flush();
			const initial = terminal.getViewport();
			const header = initial.findIndex((line) => line.includes("Todos 1/7"));
			expect(header).toBeGreaterThanOrEqual(0);
			expect(initial[header]).toContain("Waiting");
			await new Promise<void>((resolve) => setTimeout(resolve, 1100));
			await terminal.flush();
			expect(terminal.getViewport()[header]).toBe(initial[header]);
			await clickHeader("Waiting");
			expect(initial.slice(header + 1, header + 5)).toEqual([
				expect.stringContaining("#1 [✓]"),
				expect.stringContaining("#2 [-] Second"),
				expect.stringContaining("#3 [!] Third"),
				expect.stringContaining("#4 [ ] Fourth"),
			]);
			expect(initial.join("\n")).not.toContain("#5");
			expect(widgetsAbove.render(30)).toHaveLength(6); // spacer, title, four tasks
			viewport.transcript.scrollTo(5);
			ui.renderNow();
			await terminal.flush();
			const transcriptTop = viewport.transcript.scrollTop;
			terminal.sendInput(`\x1b[<65;3;${header + 2}M`);
			ui.renderNow();
			await terminal.flush();
			const scrolled = terminal.getViewport().join("\n");
			expect(scrolled).not.toContain("#1 [✓]");
			expect(scrolled).toContain("#5 [ ] Fifth");
			expect(viewport.transcript.scrollTop).toBe(transcriptTop);

			harness.setResponses([
				fauxAssistantMessage(fauxToolCall("todo", { action: "update", id: 5, status: "completed" }), {
					stopReason: "toolUse",
				}),
				fauxAssistantMessage("Updated"),
			]);
			await harness.session.prompt("update the checklist");
			ui.renderNow();
			await terminal.flush();
			expect(terminal.getViewport().join("\n")).toContain("#5 [✓] Fifth");
			expect(terminal.getViewport().join("\n")).not.toContain("#1 [✓]");
			// The scrollbar is separately draggable, not part of the transcript.
			terminal.sendInput(`\x1b[<0;48;${header + 2}M`);
			terminal.sendInput(`\x1b[<32;48;${header + 5}M`);
			terminal.sendInput(`\x1b[<0;48;${header + 5}m`);
			ui.renderNow();
			await terminal.flush();
			expect(terminal.getViewport().join("\n")).toContain("#7 [ ] Seventh");
			expect(viewport.transcript.scrollTop).toBe(transcriptTop);

			harness.setResponses([
				...[2, 3, 4, 6, 7].map((id) =>
					fauxAssistantMessage(fauxToolCall("todo", { action: "update", id, status: "completed" }), {
						stopReason: "toolUse",
					}),
				),
				fauxAssistantMessage("All complete"),
			]);
			await harness.session.prompt("finish remaining tasks");
			ui.renderNow();
			await terminal.flush();
			expect(terminal.getViewport().join("\n")).toContain("Todos 7/7  ▾ Hide");
			await clickHeader("Hide");
			expect(terminal.getViewport().join("\n")).toContain("Todos 7/7  ▸ Show");
			expect(terminal.getViewport().join("\n")).not.toContain("#7 [✓]");
			expect(widgetsAbove.render(30)).toHaveLength(2);
			await clickHeader("Show");
			expect(terminal.getViewport().join("\n")).toContain("#7 [✓] Seventh");
			await clickHeader("Hide");
			harness.setResponses([
				fauxAssistantMessage(fauxToolCall("todo", { action: "update", id: 7, status: "pending" }), {
					stopReason: "toolUse",
				}),
				fauxAssistantMessage("Reopened"),
			]);
			await harness.session.prompt("reopen a task");
			ui.renderNow();
			await terminal.flush();
			expect(terminal.getViewport().join("\n")).toContain("Todos 6/7");
			expect(terminal.getViewport().join("\n")).toContain("Waiting");
			expect(terminal.getViewport().join("\n")).toContain("#7 [ ] Seventh");
			expect(widgetsAbove.render(30)).toHaveLength(6);

			harness.setResponses([
				fauxAssistantMessage(fauxToolCall("todo", { action: "set", items: ["New task"] }), {
					stopReason: "toolUse",
				}),
				fauxAssistantMessage("Replaced"),
			]);
			await harness.session.prompt("replace the checklist");
			ui.renderNow();
			await terminal.flush();
			const replaced = terminal.getViewport();
			const newHeader = replaced.findIndex((line) => line.includes("Todos 0/1"));
			expect(newHeader).toBeGreaterThanOrEqual(0);
			expect(replaced[newHeader]).toContain("Waiting");
			expect(replaced[newHeader + 1]?.trim()).toBe("#1 [ ] New task");
			expect(widgetsAbove.render(30)).toHaveLength(3);
		} finally {
			finishRun();
			await prompt.catch(() => {});
			mountedWidget?.dispose?.();
			ui.stop();
		}
	});

	it("blocks workspace-changing tools in plan mode and restores the original tools on cancellation", async () => {
		harness = await createWorkflowHarness();
		const onError = vi.fn();
		await harness.session.bindExtensions({ onError });
		const original = harness.session.getActiveToolNames();
		await harness.session.prompt("/plan");
		expect(harness.session.getActiveToolNames()).toContain("todo");
		expect(harness.session.getActiveToolNames()).not.toContain("write");
		expect(harness.session.getActiveToolNames()).not.toContain("bash");
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("write", { path: "forbidden.txt", content: "must not write" }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage(fauxToolCall("todo", { action: "set", items: ["Inspect source", "Verify the change"] }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage(fauxToolCall("todo", { action: "update", id: 1, status: "completed" }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage("Proposed plan"),
		]);
		await harness.session.prompt("plan the implementation");
		expect(existsSync(join(harness.tempDir, "forbidden.txt"))).toBe(false);
		expect(getToolResult(harness, "write").isError).toBe(true);
		expect(getToolResult(harness, "todo").isError).toBe(true);
		await harness.session.reload();
		expect(harness.session.getActiveToolNames()).not.toContain("write");
		await harness.session.prompt("/plan cancel");
		expect(new Set(harness.session.getActiveToolNames())).toEqual(new Set(original));
		expect(onError).not.toHaveBeenCalled();
	});

	it("requires approval before restoring write tools and tracks explicit completion", async () => {
		harness = await createWorkflowHarness();
		const confirm = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
		await harness.session.bindExtensions({ uiContext: createTestUiContext({ confirm }), mode: "tui" });
		await harness.session.prompt("/plan");
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("todo", { action: "set", items: ["Write the file"] }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage("Draft one"),
		]);
		await harness.session.prompt("draft a plan");
		expect(confirm).toHaveBeenCalledTimes(1);
		expect(harness.session.getActiveToolNames()).not.toContain("write");
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("todo", { action: "set", items: ["Write the verified file"] }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage("Revised plan"),
			fauxAssistantMessage(fauxToolCall("write", { path: "result.txt", content: "approved" }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage(fauxToolCall("todo", { action: "update", id: 1, status: "completed" }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage("Done"),
		]);
		await harness.session.prompt("refine the plan");
		expect(confirm).toHaveBeenCalledTimes(2);
		expect(harness.getPendingResponseCount()).toBe(0);
		expect(readFileSync(join(harness.tempDir, "result.txt"), "utf8")).toBe("approved");
		expect(getToolResult(harness, "todo").details).toMatchObject({
			mode: "normal",
			todos: [{ status: "completed" }],
		});
	});

	it("persists todos and checkpoint labels across tree navigation and reload", async () => {
		harness = await createWorkflowHarness();
		const onError = vi.fn();
		await harness.session.bindExtensions({ onError });
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("todo", { action: "set", items: ["Inspect", "Verify"] }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage("Checklist ready"),
		]);
		await harness.session.prompt("create a checklist");
		await harness.session.prompt("/checkpoint before-verification");
		const checkpoint = harness.sessionManager
			.getBranch()
			.find((entry) => entry.type === "custom" && entry.customType === "joi-task-checkpoint");
		expect(checkpoint).toBeDefined();
		expect(harness.sessionManager.getLabel(checkpoint!.id)).toBe("checkpoint: before-verification");
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("todo", { action: "update", id: 1, status: "completed" }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage("Inspected"),
		]);
		await harness.session.prompt("update progress");
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("checkpoint", { action: "save", label: "verified-milestone" }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage(fauxToolCall("checkpoint", { action: "list" }), { stopReason: "toolUse" }),
			fauxAssistantMessage("Milestone saved"),
		]);
		await harness.session.prompt("save and list verified checkpoints");
		expect(getToolResult(harness, "checkpoint").content[0]).toMatchObject({
			text: expect.stringContaining("verified-milestone"),
		});
		const branch = harness.sessionManager.getBranch();
		const verifiedIndex = branch.findIndex(
			(entry) => harness!.sessionManager.getLabel(entry.id) === "checkpoint: verified-milestone",
		);
		expect(verifiedIndex).toBeGreaterThan(0);
		expect(branch[verifiedIndex - 1]).toMatchObject({
			type: "message",
			message: { role: "toolResult", toolName: "checkpoint" },
		});
		await harness.session.reload();
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("todo", { action: "list" }), { stopReason: "toolUse" }),
			fauxAssistantMessage("Listed"),
		]);
		await harness.session.prompt("show progress");
		expect(getToolResult(harness, "todo").details).toMatchObject({
			todos: [{ status: "completed" }, { status: "pending" }],
		});
		await harness.session.navigateTree(checkpoint!.id, { summarize: false });
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("todo", { action: "list" }), { stopReason: "toolUse" }),
			fauxAssistantMessage("Listed earlier state"),
		]);
		await harness.session.prompt("show the checkpoint checklist");
		expect(getToolResult(harness, "todo").details).toMatchObject({
			todos: [{ status: "pending" }, { status: "pending" }],
		});
		expect(onError).not.toHaveBeenCalled();
	});
});
