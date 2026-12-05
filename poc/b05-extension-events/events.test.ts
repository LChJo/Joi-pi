// B-05 PoC tests: drive the real AgentSession with the faux provider and assert event timing, gates and budgets.

import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, afterEach, describe, it } from "node:test";
import { fauxAssistantMessage, fauxToolCall, type FauxResponseStep } from "@earendil-works/pi-ai";
import { createHarness, getMessageText, type Harness } from "../../packages/coding-agent/test/suite/harness.ts";
import { createAbortWatcher, createReentryExtension, createRunawayExtension } from "./faults.ts";
import { createHarnessExtension, type HarnessPocConfig } from "./harness-extension.ts";
import { createTrace, type Trace, type TraceCounters, type TraceRecord } from "./trace.ts";

const evidenceDir = process.env.B05_EVIDENCE_DIR ?? join(process.cwd(), "docs/downstream/b05-evidence");
mkdirSync(evidenceDir, { recursive: true });

const cases: { name: string; counters: TraceCounters; records: TraceRecord[] }[] = [];
const harnesses: Harness[] = [];
const workspaces: string[] = [];

function finishCase(name: string, trace: Trace): void {
	writeFileSync(join(evidenceDir, `trace-${name}.jsonl`), trace.jsonl());
	cases.push({ name, counters: { ...trace.counters }, records: trace.records });
}

function createWorkspace(): string {
	const dir = mkdtempSync(join(tmpdir(), "b05-workspace-"));
	workspaces.push(dir);
	return dir;
}

const catalog = [
	{ id: "skill-alpha", title: "Alpha procedure" },
	{ id: "skill-beta", title: "Beta procedure" },
];
const bodies: Record<string, string> = {
	"skill-alpha": "ALPHA BODY: step one\nstep two",
	"skill-beta": "BETA BODY: other steps",
};

function pocConfig(trace: Trace, workspaceDir: string, continueBudget = 2): HarnessPocConfig {
	return { catalog, bodies, workspaceDir, continueBudget, trace };
}

/**
 * The faux provider omits the provider-contract onPayload call (packages/ai/src/providers/faux.ts
 * never invokes it). Wrap the public streamFunction to invoke onPayload with the transcript the
 * agent hands to the provider, so the real before_provider_request dispatch chain is exercised.
 */
function observeProviderPayloads(harness: Harness): void {
	const agent = harness.session.agent;
	const inner = agent.streamFunction;
	agent.streamFunction = (model, context, options) => {
		void options?.onPayload?.({ messages: context.messages }, model);
		return inner(model, context, options);
	};
}

afterEach(() => {
	while (harnesses.length > 0) harnesses.pop()?.cleanup();
	while (workspaces.length > 0) rmSync(workspaces.pop()!, { recursive: true, force: true });
});

after(() => {
	writeFileSync(join(evidenceDir, "cases.json"), JSON.stringify({ at: new Date().toISOString(), cases }, null, 2) + "\n");
});

describe("B-05 extension event timing PoC", () => {
	it("happy path: catalog -> select -> read -> apply -> one bounded continue -> settle", { timeout: 30000 }, async () => {
		const trace = createTrace();
		const workspaceDir = createWorkspace();
		const requests: string[] = [];
		const harness = await createHarness({
			extensionFactories: [createHarnessExtension(pocConfig(trace, workspaceDir))],
		});
		harnesses.push(harness);
		observeProviderPayloads(harness);
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("harness_select", { skillId: "skill-alpha", reason: "matches request" }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage(fauxToolCall("harness_read", {}), { stopReason: "toolUse" }),
			fauxAssistantMessage(
				fauxToolCall("harness_apply", { path: "out/result.txt", content: bodies["skill-alpha"] }),
				{ stopReason: "toolUse" },
			),
			(context) => {
				requests.push(JSON.stringify(context.messages));
				return fauxAssistantMessage("done: verified");
			},
		]);

		await harness.session.prompt("run the harness flow");

		assert.equal(harness.faux.state.callCount, 4);
		const written = join(workspaceDir, "out/result.txt");
		assert.ok(existsSync(written), "controlled file operation must write the file");
		assert.equal(readFileSync(written, "utf8"), bodies["skill-alpha"]);
		assert.equal(getMessageText(harness.session.messages.at(-1)), "done: verified");
		assert.equal(requests.length, 1);
		assert.ok(requests[0].includes("[harness-catalog]"), "continuation request keeps the injected catalog");
		assert.ok(requests[0].includes("Verify"), "continuation request carries the boundary instruction");
		assert.ok(
			harness.sessionManager
				.getEntries()
				.some((entry) => entry.type === "custom_message" && entry.customType === "harness-continue"),
			"boundary draft committed as a custom message",
		);

		const c = trace.counters;
		assert.equal(c.toolCalls, 3);
		assert.equal(c.toolBlocks, 0);
		assert.equal(c.fileWrites, 1);
		assert.equal(c.providerRequests, 4);
		assert.equal(c.contextInjections, 4);
		assert.equal(c.turnEnds, 4);
		assert.equal(c.settleBoundaries, 1);
		assert.equal(c.continueGrants, 1, "exactly one granted continuation");
		assert.equal(c.continueOverrides, 0);
		const providerRecords = trace.records.filter((r) => r.kind === "before_provider_request");
		assert.equal(providerRecords.length, 4);
		assert.ok(providerRecords.every((r) => r.kind === "before_provider_request" && r.catalogPresent));
		const grantedTurnEnds = trace.records.filter((r) => r.kind === "turn_end" && r.incomingContinue);
		assert.equal(grantedTurnEnds.length, 1);
		const settle = trace.records.filter((r) => r.kind === "agent_before_settle");
		assert.equal(settle.length, 1);
		assert.ok(settle.every((r) => r.kind === "agent_before_settle" && !r.incomingContinue));
		const settled = trace.records.filter((r) => r.kind === "agent_settled");
		assert.equal(settled.length, 1);
		assert.ok(settled.every((r) => r.kind === "agent_settled" && !r.aborted));
		const toolResults = trace.records.filter((r) => r.kind === "tool_result");
		assert.equal(toolResults.length, 3);
		assert.ok(toolResults.every((r) => r.kind === "tool_result" && !r.isError));
		finishCase("happy", trace);
	});

	it("fault: out-of-order read/apply are blocked and the flow recovers", { timeout: 30000 }, async () => {
		const trace = createTrace();
		const workspaceDir = createWorkspace();
		const harness = await createHarness({
			extensionFactories: [createHarnessExtension(pocConfig(trace, workspaceDir))],
		});
		harnesses.push(harness);
		observeProviderPayloads(harness);
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("harness_read", {}), { stopReason: "toolUse" }),
			fauxAssistantMessage(fauxToolCall("harness_apply", { path: "early.txt", content: "x" }), { stopReason: "toolUse" }),
			fauxAssistantMessage(fauxToolCall("harness_select", { skillId: "skill-alpha", reason: "r" }), { stopReason: "toolUse" }),
			fauxAssistantMessage(fauxToolCall("harness_read", {}), { stopReason: "toolUse" }),
			fauxAssistantMessage(fauxToolCall("harness_apply", { path: "out/result.txt", content: bodies["skill-alpha"] }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage("done after recovery"),
		]);

		await harness.session.prompt("run the harness flow");

		assert.equal(harness.faux.state.callCount, 6);
		const blocks = trace.records.filter((r) => r.kind === "tool_call" && r.decision === "block");
		assert.equal(blocks.length, 2);
		assert.ok(blocks[0].kind === "tool_call" && blocks[0].tool === "harness_read");
		assert.ok(blocks[0].kind === "tool_call" && blocks[0].reason?.includes("read-before-select"));
		assert.ok(blocks[1].kind === "tool_call" && blocks[1].tool === "harness_apply");
		assert.ok(blocks[1].kind === "tool_call" && blocks[1].reason?.includes("apply-before-read"));
		assert.equal(existsSync(join(workspaceDir, "early.txt")), false, "blocked apply must not write");
		assert.equal(readFileSync(join(workspaceDir, "out/result.txt"), "utf8"), bodies["skill-alpha"]);
		// Blocked calls return an immediate error result and skip the tool_result hook (agent-loop.ts runToolCall).
		const toolResults = trace.records.filter((r) => r.kind === "tool_result");
		assert.equal(toolResults.length, 3, "tool_result fires only for executed calls");
		assert.ok(toolResults.every((r) => r.kind === "tool_result" && !r.isError));
		const blockedIds = blocks.map((r) => (r.kind === "tool_call" ? r.toolCallId : ""));
		assert.ok(toolResults.every((r) => r.kind === "tool_result" && !blockedIds.includes(r.toolCallId)));
		const firstResult = harness.session.messages.find((m) => m.role === "toolResult");
		assert.ok(firstResult && firstResult.role === "toolResult" && firstResult.isError, "blocked call yields error result");
		assert.ok(firstResult && getMessageText(firstResult).includes("read-before-select"), "block reason reaches the transcript");
		assert.equal(trace.counters.toolBlocks, 2);
		assert.equal(trace.counters.fileWrites, 1);
		assert.equal(trace.counters.continueGrants, 1);
		assert.equal(trace.counters.turnEnds, 6);
		assert.equal(trace.counters.settleBoundaries, 1);
		finishCase("out-of-order", trace);
	});

	it("fault: selection outside the catalog is blocked and corrected", { timeout: 30000 }, async () => {
		const trace = createTrace();
		const workspaceDir = createWorkspace();
		const harness = await createHarness({
			extensionFactories: [createHarnessExtension(pocConfig(trace, workspaceDir))],
		});
		harnesses.push(harness);
		observeProviderPayloads(harness);
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("harness_select", { skillId: "rogue-skill", reason: "ignores catalog" }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage(fauxToolCall("harness_select", { skillId: "skill-beta", reason: "corrected" }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage(fauxToolCall("harness_read", {}), { stopReason: "toolUse" }),
			fauxAssistantMessage(fauxToolCall("harness_apply", { path: "out/beta.txt", content: bodies["skill-beta"] }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage("done beta"),
		]);

		await harness.session.prompt("pick a skill");

		assert.equal(harness.faux.state.callCount, 5);
		const blocks = trace.records.filter((r) => r.kind === "tool_call" && r.decision === "block");
		assert.equal(blocks.length, 1);
		assert.ok(blocks[0].kind === "tool_call" && blocks[0].reason?.includes("not-in-catalog"));
		assert.ok(blocks[0].kind === "tool_call" && blocks[0].reason?.includes("skill-alpha"));
		assert.ok(blocks[0].kind === "tool_call" && blocks[0].reason?.includes("skill-beta"));
		const phases = trace.records.filter((r) => r.kind === "phase" && r.phase === "selected");
		assert.equal(phases.length, 1);
		assert.ok(phases[0].kind === "phase" && phases[0].detail === "skill-beta", "rogue selection never enters state");
		assert.equal(readFileSync(join(workspaceDir, "out/beta.txt"), "utf8"), bodies["skill-beta"]);
		assert.equal(trace.counters.fileWrites, 1);
		assert.equal(trace.counters.continueGrants, 1);
		finishCase("off-catalog", trace);
	});

	it("fault: re-selection after the body was read is blocked", { timeout: 30000 }, async () => {
		const trace = createTrace();
		const workspaceDir = createWorkspace();
		const harness = await createHarness({
			extensionFactories: [createHarnessExtension(pocConfig(trace, workspaceDir))],
		});
		harnesses.push(harness);
		observeProviderPayloads(harness);
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("harness_select", { skillId: "skill-alpha", reason: "r" }), { stopReason: "toolUse" }),
			fauxAssistantMessage(fauxToolCall("harness_read", {}), { stopReason: "toolUse" }),
			fauxAssistantMessage(fauxToolCall("harness_select", { skillId: "skill-beta", reason: "switch late" }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage(fauxToolCall("harness_apply", { path: "out/alpha.txt", content: bodies["skill-alpha"] }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage("done alpha"),
		]);

		await harness.session.prompt("select once");

		assert.equal(harness.faux.state.callCount, 5);
		const blocks = trace.records.filter((r) => r.kind === "tool_call" && r.decision === "block");
		assert.equal(blocks.length, 1);
		assert.ok(blocks[0].kind === "tool_call" && blocks[0].reason?.includes("select-after-read"));
		const phases = trace.records.filter((r) => r.kind === "phase" && r.phase === "selected");
		assert.equal(phases.length, 1);
		assert.ok(phases[0].kind === "phase" && phases[0].detail === "skill-alpha", "late re-selection never enters state");
		assert.equal(readFileSync(join(workspaceDir, "out/alpha.txt"), "utf8"), bodies["skill-alpha"]);
		assert.equal(trace.counters.continueGrants, 1);
		finishCase("select-after-read", trace);
	});

	it("fault: path escape and a second apply are blocked", { timeout: 30000 }, async () => {
		const trace = createTrace();
		const workspaceDir = createWorkspace();
		const escapeName = `../b05-escape-${Date.now()}.txt`;
		const harness = await createHarness({
			extensionFactories: [createHarnessExtension(pocConfig(trace, workspaceDir))],
		});
		harnesses.push(harness);
		observeProviderPayloads(harness);
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("harness_select", { skillId: "skill-alpha", reason: "r" }), { stopReason: "toolUse" }),
			fauxAssistantMessage(fauxToolCall("harness_read", {}), { stopReason: "toolUse" }),
			fauxAssistantMessage(fauxToolCall("harness_apply", { path: escapeName, content: "x" }), { stopReason: "toolUse" }),
			fauxAssistantMessage(fauxToolCall("harness_apply", { path: "out/ok.txt", content: bodies["skill-alpha"] }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage(fauxToolCall("harness_apply", { path: "out/again.txt", content: "y" }), { stopReason: "toolUse" }),
			fauxAssistantMessage("done once"),
		]);

		await harness.session.prompt("apply once");

		assert.equal(harness.faux.state.callCount, 6);
		const blocks = trace.records.filter((r) => r.kind === "tool_call" && r.decision === "block");
		assert.equal(blocks.length, 2);
		assert.ok(blocks[0].kind === "tool_call" && blocks[0].reason?.includes("path-escape"));
		assert.ok(blocks[1].kind === "tool_call" && blocks[1].reason?.includes("apply-budget"));
		assert.equal(existsSync(join(workspaceDir, escapeName)), false);
		assert.equal(existsSync(join(workspaceDir, "out/again.txt")), false);
		assert.equal(readFileSync(join(workspaceDir, "out/ok.txt"), "utf8"), bodies["skill-alpha"]);
		assert.equal(trace.counters.fileWrites, 1);
		assert.equal(trace.counters.continueGrants, 1);
		finishCase("apply-gates", trace);
	});

	it("fault: reentry resubmission is swallowed when the guard loads first", { timeout: 30000 }, async () => {
		const trace = createTrace();
		const workspaceDir = createWorkspace();
		const harness = await createHarness({
			extensionFactories: [createHarnessExtension(pocConfig(trace, workspaceDir)), createReentryExtension(trace, 3)],
		});
		harnesses.push(harness);
		observeProviderPayloads(harness);
		harness.setResponses([fauxAssistantMessage("ok")]);

		await harness.session.prompt("reenter me");

		assert.equal(harness.faux.state.callCount, 1, "only the original prompt runs");
		assert.equal(trace.counters.reentryAttempts, 1);
		assert.equal(trace.counters.reentryBlocked, 1);
		const inputs = trace.records.filter((r) => r.kind === "input");
		assert.equal(inputs.length, 2);
		assert.ok(inputs[0].kind === "input" && inputs[0].action === "continue");
		assert.ok(inputs[1].kind === "input" && inputs[1].action === "reentry-blocked");
		assert.equal(trace.counters.inputs, 1);
		const settled = trace.records.filter((r) => r.kind === "agent_settled");
		assert.equal(settled.length, 1);
		assert.ok(settled.every((r) => r.kind === "agent_settled" && !r.aborted));
		finishCase("reentry-guard-first", trace);
	});

	it("fact: a reentry guard loaded after the reentering extension cannot stop the recursion", { timeout: 30000 }, async () => {
		const trace = createTrace();
		const workspaceDir = createWorkspace();
		const harness = await createHarness({
			extensionFactories: [createReentryExtension(trace, 3), createHarnessExtension(pocConfig(trace, workspaceDir))],
		});
		harnesses.push(harness);
		observeProviderPayloads(harness);
		harness.setResponses([fauxAssistantMessage("ok"), fauxAssistantMessage("ok"), fauxAssistantMessage("ok"), fauxAssistantMessage("ok")]);

		// The nested submissions race the original preflight; the prompt may resolve as handled or reject.
		let promptError: unknown;
		try {
			await harness.session.prompt("reenter me");
		} catch (error) {
			promptError = error;
		}
		await harness.session.waitForIdle();

		assert.equal(trace.counters.reentryAttempts, 3, "all nested resubmissions happen before the guard sees them");
		assert.ok(trace.records.filter((r) => r.kind === "input").length >= 4);
		assert.ok(promptError === undefined || promptError instanceof Error);
		finishCase("reentry-guard-last", trace);
	});

	it("fault: infinite continue attempt is stopped by the extension budget at both boundaries", { timeout: 30000 }, async () => {
		const trace = createTrace();
		const workspaceDir = createWorkspace();
		const harness = await createHarness({
			extensionFactories: [createRunawayExtension(trace), createHarnessExtension(pocConfig(trace, workspaceDir, 3))],
		});
		harnesses.push(harness);
		observeProviderPayloads(harness);
		const loop: FauxResponseStep = () => {
			harness.faux.appendResponses([loop]);
			return fauxAssistantMessage("loop tick");
		};
		harness.setResponses([loop]);

		await harness.session.prompt("start");

		assert.equal(harness.faux.state.callCount, 4, "initial request plus exactly three granted continuations");
		assert.equal(trace.counters.continueGrants, 3);
		assert.equal(trace.counters.continueOverrides, 2, "turn_end and agent_before_settle both overridden");
		assert.equal(trace.counters.turnEnds, 4);
		assert.equal(trace.counters.settleBoundaries, 1);
		assert.equal(trace.counters.runawayContinues, 5);
		const overridden = trace.records.filter(
			(r) => (r.kind === "turn_end" || r.kind === "agent_before_settle") && r.resultContinue === false,
		);
		assert.equal(overridden.length, 2);
		assert.ok(overridden.some((r) => r.kind === "turn_end"));
		assert.ok(overridden.some((r) => r.kind === "agent_before_settle"));
		const committed = harness.sessionManager
			.getEntries()
			.filter((entry) => entry.type === "custom_message" && entry.customType === "runaway");
		assert.equal(committed.length, 5, "boundary drafts commit even when continuation is denied");
		const settled = trace.records.filter((r) => r.kind === "agent_settled");
		assert.equal(settled.length, 1);
		assert.ok(settled.every((r) => r.kind === "agent_settled" && !r.aborted));
		finishCase("runaway-budget", trace);
	});

	it("fact: the runtime has no built-in continue cap; an external abort stops the runaway", { timeout: 30000 }, async () => {
		const trace = createTrace();
		const harness = await createHarness({
			extensionFactories: [
				createRunawayExtension(trace),
				createAbortWatcher(trace, 8),
				(pi) => {
					pi.on("agent_settled", (event) => {
						trace.record({ kind: "agent_settled", aborted: event.aborted });
					});
				},
			],
		});
		harnesses.push(harness);
		observeProviderPayloads(harness);
		const loop: FauxResponseStep = () => {
			harness.faux.appendResponses([loop]);
			return fauxAssistantMessage("loop tick");
		};
		harness.setResponses([loop]);

		await harness.session.prompt("start");

		assert.ok(
			harness.faux.state.callCount === 8 || harness.faux.state.callCount === 9,
			`continue:true is honored far beyond any small budget; abort lands within one request (got ${harness.faux.state.callCount})`,
		);
		assert.ok(trace.counters.runawayContinues >= 8);
		assert.equal(trace.counters.continueOverrides, 0);
		const watcher = trace.records.filter((r) => r.kind === "watcher_abort");
		assert.equal(watcher.length, 1);
		assert.ok(watcher[0].kind === "watcher_abort" && watcher[0].turnEnds === 8);
		const settled = trace.records.filter((r) => r.kind === "agent_settled");
		assert.equal(settled.length, 1);
		assert.ok(settled.every((r) => r.kind === "agent_settled" && r.aborted));
		finishCase("runaway-no-cap", trace);
	});
});