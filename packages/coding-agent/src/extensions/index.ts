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

export let builtInExtensions: InlineExtension[] = [
	{ name: "harness", factory: harnessExtension, builtin: true },
	{ name: "llama.cpp", factory: llamaExtension, builtin: true },
	// Replaceable: an extension that registers `codemode`, `tool_search`, or `/mcp` (such as a third-party
	// MCP extension) takes over instead of running alongside the built-in one.
	{ name: "codemode", factory: codemodeExtension, replaceable: true, builtin: true },
	{ name: "tool-search", factory: toolSearchExtension, replaceable: true, builtin: true },
	{ name: "mcp", factory: mcpExtension, replaceable: true, builtin: true },
];

/** Select Joi's built-in workflows before creating the CLI runtime. */
export function useJoiBuiltInExtensions(): void {
	builtInExtensions = builtInExtensions.map((extension) =>
		extension.name === "harness" ? { name: "harness", factory: joiHarnessWorkflow, builtin: true } : extension,
	);
	if (!builtInExtensions.some((extension) => extension.name === "task-workflow")) {
		builtInExtensions.push({ name: "task-workflow", factory: joiTaskWorkflow, replaceable: true, builtin: true });
	}
	if (!builtInExtensions.some((extension) => extension.name === "quiet-transcript")) {
		builtInExtensions.push({ name: "quiet-transcript", factory: joiTranscript, builtin: true });
	}
	if (!builtInExtensions.some((extension) => extension.name === "tool-watchdog")) {
		builtInExtensions.push({ name: "tool-watchdog", factory: joiToolWatchdog, builtin: true });
	}
	// Replaceable: an extension that registers the `subagent` tool takes over instead of running alongside it.
	if (!builtInExtensions.some((extension) => extension.name === "subagent")) {
		builtInExtensions.push({ name: "subagent", factory: subagentExtension, replaceable: true, builtin: true });
	}
}
