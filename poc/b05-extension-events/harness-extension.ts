// Minimal Harness flow extension for the B-05 PoC: catalog context, gated tools, bounded boundary continuation.

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve } from "node:path";
import { Type } from "typebox";
import type { AgentMessage } from "@earendil-works/pi-agent-core";
import {
	type BoundaryResult,
	type ExtensionFactory,
	isToolCallEventType,
	type ToolCallEvent,
	type ToolCallEventResult,
} from "../../packages/coding-agent/src/core/extensions/types.ts";
import type { Trace } from "./trace.ts";

export interface CatalogEntry {
	id: string;
	title: string;
}

export interface HarnessPocConfig {
	catalog: CatalogEntry[];
	/** Stub L3 bodies keyed by catalog id (ticket: stub L3, no real data root). */
	bodies: Record<string, string>;
	/** Only directory the controlled file operation may write into. */
	workspaceDir: string;
	/** Maximum granted boundary continuations per run, enforced by this extension. */
	continueBudget: number;
	trace: Trace;
}

const CATALOG_MARKER = "[harness-catalog]";

interface FlowState {
	selection: string | undefined;
	bodyRead: boolean;
	applied: boolean;
	flowContinued: boolean;
	grantsUsed: number;
	/** Prompts whose preflight is in flight; a nested resubmission of the same text is reentry. */
	pendingInputs: Set<string>;
}

/** Build the PoC extension factory; load order relative to other extensions is part of the contract. */
export function createHarnessExtension(config: HarnessPocConfig): ExtensionFactory {
	return (pi) => {
		const trace = config.trace;
		const budget = config.continueBudget;
		const state: FlowState = {
			selection: undefined,
			bodyRead: false,
			applied: false,
			flowContinued: false,
			grantsUsed: 0,
			pendingInputs: new Set<string>(),
		};

		pi.on("input", (event) => {
			if (state.pendingInputs.has(event.text)) {
				trace.counters.reentryBlocked++;
				trace.record({ kind: "input", text: event.text, source: event.source, action: "reentry-blocked" });
				return { action: "handled" };
			}
			state.pendingInputs.add(event.text);
			trace.counters.inputs++;
			trace.record({ kind: "input", text: event.text, source: event.source, action: "continue" });
			return undefined;
		});
		pi.on("agent_start", () => {
			state.pendingInputs.clear();
		});
		pi.on("agent_settled", (event) => {
			state.pendingInputs.clear();
			trace.record({ kind: "agent_settled", aborted: event.aborted });
		});
		pi.on("context", (event) => {
			const present = event.messages.some((message) => userText(message).includes(CATALOG_MARKER));
			if (!present) trace.counters.contextInjections++;
			trace.record({ kind: "context", injected: !present, messageCount: event.messages.length });
			if (present) return undefined;
			const catalogMessage: AgentMessage = {
				role: "user",
				content: `${CATALOG_MARKER} ${JSON.stringify(config.catalog)}`,
				timestamp: Date.now(),
			};
			return { messages: [catalogMessage, ...event.messages] };
		});
		pi.on("before_provider_request", (event) => {
			const payload = JSON.stringify(event.payload);
			trace.counters.providerRequests++;
			trace.record({
				kind: "before_provider_request",
				payloadBytes: payload.length,
				catalogPresent: payload.includes(CATALOG_MARKER),
			});
		});
		pi.on("tool_call", (event) => {
			const decision = gate(event, state, config);
			trace.counters.toolCalls++;
			if (decision) trace.counters.toolBlocks++;
			trace.record({
				kind: "tool_call",
				tool: event.toolName,
				toolCallId: event.toolCallId,
				decision: decision ? "block" : "allow",
				...(decision?.reason !== undefined ? { reason: decision.reason } : {}),
			});
			return decision;
		});
		pi.on("tool_result", (event) => {
			trace.record({ kind: "tool_result", tool: event.toolName, toolCallId: event.toolCallId, isError: event.isError });
		});
		pi.on("turn_end", (event) => {
			if (state.applied && !state.flowContinued && state.grantsUsed < budget) {
				state.flowContinued = true;
				return {
					entries: [
						{
							type: "custom_message",
							customType: "harness-continue",
							content: "Verify the written file matches the skill body, then report done.",
							display: false,
						},
					],
					continue: true,
				};
			}
			return undefined;
		});
		pi.on("turn_end", (event) => boundaryBudget(event.type, event.continue, event.outcome, event.turnIndex));
		pi.on("agent_before_settle", (event) => boundaryBudget(event.type, event.continue, event.outcome, undefined));

		pi.registerTool({
			name: "harness_select",
			label: "Harness select",
			description: "Submit the chosen catalog skill id and the reason for the choice.",
			parameters: Type.Object({ skillId: Type.String(), reason: Type.String() }),
			execute: async (_toolCallId, params) => {
				state.selection = params.skillId;
				trace.record({ kind: "phase", phase: "selected", detail: params.skillId });
				return {
					content: [{ type: "text", text: `selected ${params.skillId}` }],
					details: { skillId: params.skillId },
				};
			},
		});
		pi.registerTool({
			name: "harness_read",
			label: "Harness read",
			description: "Read the body of the selected skill from the stub L3.",
			parameters: Type.Object({}),
			execute: async () => {
				const id = state.selection as string; // invariant: the tool_call gate admits harness_read only after a selection
				const body = config.bodies[id];
				state.bodyRead = true;
				trace.record({ kind: "phase", phase: "read", detail: id });
				return { content: [{ type: "text", text: body }], details: { skillId: id } };
			},
		});
		pi.registerTool({
			name: "harness_apply",
			label: "Harness apply",
			description: "Perform one controlled file write inside the workspace.",
			parameters: Type.Object({ path: Type.String(), content: Type.String() }),
			execute: async (_toolCallId, params) => {
				const target = resolve(config.workspaceDir, params.path);
				await mkdir(dirname(target), { recursive: true });
				await writeFile(target, params.content, "utf8");
				state.applied = true;
				trace.counters.fileWrites++;
				trace.record({ kind: "phase", phase: "executed", detail: target });
				const bytes = Buffer.byteLength(params.content, "utf8");
				return {
					content: [{ type: "text", text: `wrote ${params.path} (${bytes} bytes)` }],
					details: { path: params.path, bytes },
				};
			},
		});

		function boundaryBudget(
			type: "turn_end" | "agent_before_settle",
			incomingContinue: boolean,
			outcome: string,
			turnIndex: number | undefined,
		): BoundaryResult | undefined {
			let resultContinue: boolean | undefined;
			if (incomingContinue) {
				if (state.grantsUsed >= budget) {
					resultContinue = false;
					trace.counters.continueOverrides++;
				} else {
					state.grantsUsed++;
					trace.counters.continueGrants++;
				}
			}
			if (type === "turn_end") {
				trace.counters.turnEnds++;
				trace.record({
					kind: "turn_end",
					turnIndex: turnIndex as number, // turn_end always carries turnIndex
					outcome,
					incomingContinue,
					resultContinue,
					grantsUsed: state.grantsUsed,
					budget,
				});
			} else {
				trace.counters.settleBoundaries++;
				trace.record({
					kind: "agent_before_settle",
					outcome,
					incomingContinue,
					resultContinue,
					grantsUsed: state.grantsUsed,
					budget,
				});
			}
			return resultContinue === false ? { continue: false } : undefined;
		}
	};
}

function userText(message: AgentMessage): string {
	if (message.role !== "user") return "";
	const content = message.content;
	if (typeof content === "string") return content;
	return content
		.filter((part) => part.type === "text")
		.map((part) => part.text)
		.join("\n");
}

/** Gate harness tools by flow state and catalog membership; undefined admits the call. */
function gate(event: ToolCallEvent, state: FlowState, config: HarnessPocConfig): ToolCallEventResult | undefined {
	if (isToolCallEventType<"harness_select", { skillId: string; reason: string }>("harness_select", event)) {
		if (state.bodyRead) {
			return { block: true, reason: "select-after-read: the selection is locked once the body was read" };
		}
		// Model-supplied arguments are wire input: membership is checked even though the schema declares a string.
		if (!config.catalog.some((entry) => entry.id === event.input.skillId)) {
			return {
				block: true,
				reason: `not-in-catalog: ${event.input.skillId}; valid ids: ${config.catalog.map((entry) => entry.id).join(", ")}`,
			};
		}
		return undefined;
	}
	if (isToolCallEventType<"harness_read", Record<string, unknown>>("harness_read", event)) {
		if (state.selection === undefined) {
			return { block: true, reason: "read-before-select: submit harness_select first" };
		}
		return undefined;
	}
	if (isToolCallEventType<"harness_apply", { path: string; content: string }>("harness_apply", event)) {
		if (!state.bodyRead) {
			return { block: true, reason: "apply-before-read: read the selected body first" };
		}
		if (state.applied) {
			return { block: true, reason: "apply-budget: only one controlled file operation per run" };
		}
		const target = resolve(config.workspaceDir, event.input.path);
		const rel = relative(config.workspaceDir, target);
		if (rel.startsWith("..") || isAbsolute(rel)) {
			return { block: true, reason: `path-escape: ${event.input.path} resolves outside the workspace` };
		}
		return undefined;
	}
	return undefined;
}