import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fauxAssistantMessage, fauxToolCall } from "@earendil-works/pi-ai";
import { afterEach, describe, expect, it, vi } from "vitest";
import { joiTaskWorkflow } from "../../src/joi/task-workflow.ts";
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
