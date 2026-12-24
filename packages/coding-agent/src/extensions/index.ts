import type { InlineExtension } from "../core/extensions/types.ts";
import { joiHarnessWorkflow } from "../joi/harness-workflow.ts";
import { joiTaskWorkflow } from "../joi/task-workflow.ts";
import { joiToolWatchdog } from "../joi/tool-watchdog.ts";
import { joiTranscript } from "../joi/transcript.ts";
import codemodeExtension from "./codemode/index.ts";
import harnessExtension from "./harness/index.ts";
import llamaExtension from "./llama/index.ts";
import mcpExtension from "./mcp/index.ts";
import subagentExtension from "./subagent/index.ts";
import toolSearchExtension from "./tool-search/index.ts";

const commonExtensions: InlineExtension[] = [
	{ name: "llama.cpp", factory: llamaExtension, builtin: true },
	// Replaceable: an extension that registers `codemode`, `tool_search`, or `/mcp` (such as a third-party
	// MCP extension) takes over instead of running alongside the built-in one.
	{ name: "codemode", factory: codemodeExtension, replaceable: true, builtin: true },
	{ name: "tool-search", factory: toolSearchExtension, replaceable: true, builtin: true },
	{ name: "mcp", factory: mcpExtension, replaceable: true, builtin: true },
];

export let builtInExtensions: InlineExtension[] = [
	{ name: "harness", factory: harnessExtension, builtin: true },
	...commonExtensions,
];

function joiCommonExtensions(agentDir?: string): InlineExtension[] {
	return [
		...commonExtensions,
		{ name: "task-workflow", factory: joiTaskWorkflow, replaceable: true, builtin: true },
		{ name: "quiet-transcript", factory: joiTranscript, builtin: true },
		{ name: "tool-watchdog", factory: joiToolWatchdog, builtin: true },
		{ name: "subagent", factory: (pi) => subagentExtension(pi, agentDir), replaceable: true, builtin: true },
	];
}

/** Share the CLI workflows while keeping each SDK session's agent directory private. */
export function createJoiBuiltInExtensions(agentDir?: string): InlineExtension[] {
	return [
		{ name: "harness", factory: (pi) => joiHarnessWorkflow(pi, agentDir), builtin: true },
		...joiCommonExtensions(agentDir),
	];
}

/** Share the Joi SDK workflows without registering HarnessL3 tools. */
export function createJoiAgentBuiltInExtensions(agentDir?: string): InlineExtension[] {
	return joiCommonExtensions(agentDir);
}

/** Select Joi's built-in workflows before creating the CLI runtime. */
export function useJoiBuiltInExtensions(): void {
	builtInExtensions = createJoiBuiltInExtensions();
}

/** Select Joi's built-in workflows without HarnessL3 for the agent SDK entry. */
export function useJoiAgentBuiltInExtensions(): void {
	builtInExtensions = createJoiAgentBuiltInExtensions();
}
