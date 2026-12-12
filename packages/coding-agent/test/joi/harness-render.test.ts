import { stripVTControlCharacters } from "node:util";
import type { Component } from "@earendil-works/pi-tui";
import { beforeAll, describe, expect, it } from "vitest";
import type { ExtensionAPI, ToolRenderContext } from "../../src/core/extensions/types.ts";
import { joiHarnessWorkflow } from "../../src/joi/harness-workflow.ts";
import { keyHint, keyText } from "../../src/modes/interactive/components/keybinding-hints.ts";
import { initTheme, theme } from "../../src/modes/interactive/theme/theme.ts";

type Renderers = { renderResult?: (...args: never[]) => Component; renderCall?: (...args: never[]) => Component };

function harnessTools(): Map<string, Renderers> {
	const tools = new Map<string, Renderers>();
	const pi = {
		on: () => {},
		registerTool: (definition: { name: string } & Renderers) => {
			tools.set(definition.name, definition);
		},
	} as unknown as ExtensionAPI;
	joiHarnessWorkflow(pi);
	return tools;
}

function renderContext(args: Record<string, unknown>, expanded: boolean, isError: boolean): ToolRenderContext {
	return {
		args,
		toolCallId: "call",
		invalidate: () => {},
		lastComponent: undefined,
		state: {},
		cwd: "/",
		executionStarted: true,
		argsComplete: true,
		isPartial: false,
		expanded,
		showImages: false,
		isError,
		durationMs: undefined,
		outputPad: 1,
		keyText,
		keyHint,
	};
}

function visible(component: Component): string {
	return stripVTControlCharacters(component.render(200).join("\n"))
		.split("\n")
		.map((line) => line.trimEnd())
		.join("\n")
		.trim();
}

function render(
	toolName: string,
	result: { content: Array<{ type: string; text?: string }>; details?: unknown },
	args: Record<string, unknown>,
	expanded = false,
	isError = false,
): string {
	const context = renderContext(args, expanded, isError);
	const component = harnessTools()
		.get(toolName)
		?.renderResult?.(
			result as never,
			{ expanded, isPartial: false } as never,
			theme as never,
			context as never,
		) as Component;
	return visible(component);
}

function renderCall(toolName: string, args: Record<string, unknown>, expanded: boolean): string {
	return visible(
		harnessTools()
			.get(toolName)
			?.renderCall?.(args as never, theme as never, renderContext(args, expanded, false) as never) as Component,
	);
}

describe("Harness tool renderers", () => {
	beforeAll(() => initTheme("dark"));

	it("harness_l3 collapsed shows a status summary, not the receipt", () => {
		const text = render(
			"harness_l3",
			{
				content: [
					{
						type: "text",
						text: JSON.stringify({
							ok: true,
							data: {
								kind: "task-entry",
								status: "complete",
								taskId: "8802787c-49f5-448c-bfaa-56390749968b",
								catalog: [{ id: "quality/tdd" }],
							},
						}),
					},
				],
				details: { exitCode: 0, requestId: "req", timedOut: false },
			},
			{ operation: "task start", args: [] },
		);
		expect(text).toContain("task start · complete");
		expect(text).toContain("task 8802787c");
		expect(text).not.toContain("catalog");
		expect(text).not.toContain("{");
	});

	it("harness_l3 collapsed surfaces error code and message", () => {
		const text = render(
			"harness_l3",
			{
				content: [
					{
						type: "text",
						text: JSON.stringify({
							ok: false,
							error: { code: "INVALID_ARGUMENT", message: "The requestId flag and JSON requestId differ" },
						}),
					},
				],
				details: { exitCode: 2, requestId: "req", timedOut: false },
			},
			{ operation: "task select", args: [] },
			false,
			true,
		);
		expect(text).toContain("task select · INVALID_ARGUMENT");
		expect(text).toContain("requestId flag and JSON requestId differ");
	});

	it("harness_l3 expanded shows semantic details and the available receipt", () => {
		const receipt = JSON.stringify({
			ok: true,
			data: {
				kind: "task-entry",
				status: "complete",
				taskId: "t",
				catalog: [{ id: "quality/tdd", body: "hidden-body" }],
			},
		});
		const text = render(
			"harness_l3",
			{ content: [{ type: "text", text: receipt }], details: { exitCode: 0, requestId: "req", timedOut: false } },
			{ operation: "task start", args: [] },
			true,
		);
		expect(text).toContain("task start · complete");
		expect(text).toContain("1 skill available");
		expect(text).toContain("Request ID: req");
		expect(text).toContain("/web");
		expect(text).toContain("hidden-body");
		expect(text).toContain('"kind": "task-entry"');
	});

	it.each([false, true])("keeps call headers compact, expanded=%s", (expanded) => {
		const args = {
			operation: "task select",
			args: ["--task=internal-id", "--title=Review project"],
			request: { skills: Array.from({ length: 100 }, () => "internal-content") },
		};
		const text = renderCall("harness_l3", args, expanded);
		expect(text).toContain("HarnessL3 · task select · Review project");
		expect(text).not.toContain("internal-id");
		expect(text).not.toContain("internal-content");
		expect(text.length).toBeLessThan(180);
		const question = renderCall(
			"harness_ask_user",
			{ kind: "select", title: "Choose scope", options: ["long-hidden-option".repeat(500)] },
			expanded,
		);
		expect(question).toContain("Harness · decision · Choose scope");
		expect(question).not.toContain("long-hidden-option");
	});

	it.each([false, true])(
		"reports SYNC_RACE and bounded diagnostic details without dumping file lists, expanded=%s",
		(expanded) => {
			const result = {
				content: [
					{
						type: "text",
						text: JSON.stringify({
							ok: false,
							error: {
								code: "SYNC_RACE",
								message: "Source changed",
								details: {
									recovery: {
										nextAction: "refresh-review-and-submit-new-proof",
										cause: "observation-changed",
										path: "package.json",
										reviewScope: { pathsCount: 9 },
									},
									result: {
										scopeStatus: "failed",
										scanPending: true,
										pendingPaths: Array.from({ length: 5880 }, (_, i) => `large-private-path-${i}.ts`),
										diagnostics: Array.from({ length: 7 }, () => ({
											code: "LIKEC4_INVALID",
											file: "main.c4",
											line: 20,
											message: "invalid parser token ".repeat(10000),
										})),
									},
								},
							},
						}),
					},
				],
				details: { exitCode: 1, requestId: "req", timedOut: false, fullOutputPath: "/tmp/full-receipt.json" },
			};
			const original = result.content[0].text;
			const text = render("harness_l3", result, { operation: "sync verify" }, expanded);
			expect(text).toContain("sync verify · SYNC_RACE");
			expect(text).toContain("scope failed");
			expect(text).toContain("9 declared paths");
			expect(text).toContain("observation-changed");
			expect(text).toContain("package.json");
			expect(text).toContain("5880 pending paths");
			expect(text).toContain("7 diagnostics");
			expect(text).toContain("Source changed");
			expect(text).toContain("refresh-review-and-submit-new-proof");
			expect(text).not.toContain("large-private-path-");
			expect(text.length).toBeLessThan(2200);
			expect(result.content[0].text).toBe(original);
			if (expanded) {
				expect(text).toContain("main.c4:20");
				expect(text).toContain("4 more diagnostics");
				expect(text).toContain("full-receipt.json");
			}
		},
	);

	it("uses nested sync state instead of misleading command success and handles timeouts", () => {
		const text = render(
			"harness_l3",
			{
				content: [
					{
						type: "text",
						text: JSON.stringify({
							ok: true,
							data: {
								kind: "command-result",
								status: "complete",
								result: {
									state: "pending",
									scanPending: true,
									pendingPathCount: 5880,
									pendingPaths: ["sample.ts"],
								},
							},
						}),
					},
				],
			},
			{ operation: "sync status" },
		);
		expect(text).toContain("sync status · pending");
		expect(text).toContain("5880 pending paths");
		expect(text).not.toContain("sample.ts");
		const timedOut = render(
			"harness_l3",
			{
				content: [{ type: "text", text: JSON.stringify({ ok: true, data: { result: { state: "running" } } }) }],
				details: { exitCode: null, timedOut: true, requestId: "request" },
			},
			{ operation: "request status" },
			true,
		);
		expect(timedOut).toContain("pending");
		expect(timedOut).toContain("original request may still run");
	});

	it("reads projected pending counts, model state and unattested gaps from a status receipt", () => {
		const text = render(
			"harness_l3",
			{
				content: [
					{
						type: "text",
						text: JSON.stringify({
							ok: true,
							projection: { complete: false },
							data: {
								kind: "command-result",
								status: "complete",
								result: {
									state: "pending",
									pendingCount: 7201,
									pendingPathsPreview: ["sample.ts"],
									modelState: "valid",
									modelPending: true,
									unattested: true,
									unattestedReason: "lease-expired",
									modelMaintenance: { state: "review-required" },
								},
							},
						}),
					},
				],
				details: { exitCode: 0, requestId: "req", timedOut: false },
			},
			{ operation: "sync status" },
		);
		expect(text).toContain("sync status · pending");
		expect(text).toContain("7201 pending paths");
		expect(text).toContain("model valid");
		expect(text).toContain("review-required");
		expect(text).toContain("unattested: lease-expired");
		expect(text).not.toContain("sample.ts");
	});

	it("renders a CLI wait-budget timeout as a running request, not a failure", () => {
		const text = render(
			"harness_l3",
			{
				content: [
					{
						type: "text",
						text: JSON.stringify({
							ok: false,
							error: {
								code: "REQUEST_TIMEOUT",
								message: "The CLI wait budget was exhausted; accepted server work may still complete",
								details: { nextAction: "query-request", operation: "sync status", outcome: "unknown" },
							},
						}),
					},
				],
				details: { exitCode: 1, requestId: "req", timedOut: false },
			},
			{ operation: "sync status" },
		);
		expect(text).toContain("sync status · running");
		expect(text).toContain("original request may still run");
		expect(text).toContain("Recovery: query-request");
		expect(text).not.toContain("failed");
	});

	it("shows a closed task with pending synchronization and completed request reconciliation", () => {
		const closed = render(
			"harness_l3",
			{
				content: [
					{
						type: "text",
						text: JSON.stringify({
							ok: true,
							data: {
								result: {
									taskId: "task-123",
									closedAt: "now",
									syncStatus: { state: "pending", pendingPaths: ["internal.ts"] },
								},
							},
						}),
					},
				],
			},
			{ operation: "task close" },
		);
		expect(closed).toContain("task close · closed");
		expect(closed).toContain("sync pending");
		expect(closed).not.toContain("internal.ts");
		const reconciled = render(
			"harness_l3",
			{
				content: [
					{
						type: "text",
						text: JSON.stringify({
							ok: true,
							data: { result: { state: "committed", receipt: { result: { valid: true } } } },
						}),
					},
				],
				details: { exitCode: null, requestId: "req", timedOut: true },
			},
			{ operation: "request status" },
			true,
		);
		expect(reconciled).toContain("request status · committed");
		expect(reconciled).toContain("model valid");
		expect(reconciled).not.toContain("original request may still run");
	});

	it("shows static help as help with its usage line, not as a returned receipt", () => {
		const help = [
			"HarnessL3 0.1.10",
			"Build source: 0eb2209c (modified source)",
			"Usage: harnessl3 model maintain [--mode <supplement|revise|rebuild>] [global options]",
			"",
			"Prepare current-agent guidance to supplement, revise or rebuild the model and views.",
		].join("\n");
		const result = {
			content: [{ type: "text", text: help }],
			details: { exitCode: 0, requestId: "req", timedOut: false },
		};
		const args = { operation: "model maintain", args: ["--help"] };
		const collapsed = render("harness_l3", result, args);
		expect(collapsed).toContain("model maintain · help");
		expect(collapsed).toContain("Usage: harnessl3 model maintain [--mode <supplement|revise|rebuild>]");
		expect(collapsed).not.toContain("modified source");
		const expanded = render("harness_l3", result, args, true);
		expect(expanded).toContain("model maintain · help");
		expect(expanded).toContain("Prepare current-agent guidance");
		expect(expanded).not.toContain("Harness workspace: /web");
	});

	it("harness_ask_user collapsed shows the answer or the non-authorizing reason", () => {
		const answered = render(
			"harness_ask_user",
			{
				content: [{ type: "text", text: JSON.stringify({ kind: "answered", state: "answered", answer: true }) }],
				details: { kind: "answered", state: "answered", answer: true },
			},
			{ kind: "confirm", title: "t" },
		);
		expect(answered).toContain("answered · yes");
		const waiting = render(
			"harness_ask_user",
			{
				content: [
					{
						type: "text",
						text: JSON.stringify({ kind: "waiting", state: "waiting", reason: "timeout", error: "x" }),
					},
				],
				details: { kind: "waiting", state: "waiting", reason: "timeout", error: "x" },
			},
			{ kind: "confirm", title: "t" },
		);
		expect(waiting).toContain("no authorization · timeout");
	});

	it("keeps expanded decisions and non-JSON failures concise", () => {
		const result = { kind: "waiting", state: "waiting", reason: "ui_unavailable", error: "no UI" };
		const answer = render(
			"harness_ask_user",
			{ content: [{ type: "text", text: JSON.stringify(result) }], details: result },
			{ kind: "confirm" },
			true,
		);
		expect(answer).toBe("no authorization · ui_unavailable");
		const failure = render(
			"harness_l3",
			{ content: [{ type: "text", text: `Harness process failed: ${"extra output ".repeat(1000)}` }] },
			{ operation: "task start" },
			true,
			true,
		);
		expect(failure).toContain("task start · failed");
		expect(failure).toContain("Harness process failed");
		expect(failure.length).toBeLessThan(600);
	});
});
