// Joi's quiet transcript wraps Pi renderers without changing tool execution or stored results.
import { stripVTControlCharacters } from "node:util";
import { Box, type Component, Container, Text, truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";
import type { ExtensionAPI, ToolRenderContext, ToolRenderers } from "../core/extensions/types.ts";
import {
	formatReadLineRange,
	formatToolCallWithArgs,
	formatToolDuration,
	getTextOutput,
	shortenPath,
} from "../core/tools/render-utils.ts";
import { CODEMODE_TOOL_NAME } from "../extensions/codemode/tool.ts";
import { VisualLinePreview } from "../modes/interactive/components/visual-truncate.ts";
import { agentEdition } from "./edition.ts";

// Built-in tools Joi folds although they bring their own renderers. The native edit renderer already
// presents the diff as a standalone card; codemode's shows the script, its nested calls and its output.
const quietBuiltinNames = new Set(["bash", "powershell", "read", "write", "grep", "find", "ls", CODEMODE_TOOL_NAME]);
const quietRenderers = new WeakSet<ToolRenderers>();

/** Identify Joi-owned quiet renderers without claiming plugin-specific cards. */
export function isQuietToolRenderer(renderers: ToolRenderers | undefined): boolean {
	return renderers !== undefined && quietRenderers.has(renderers);
}

/** Install a resolver for native tools, codemode and otherwise unrendered tools; custom extension cards keep their contracts. */
export function joiTranscript(pi: ExtensionAPI): void {
	pi.registerToolRenderer((name, next) => {
		const full = next();
		if (agentEdition !== "joi") return full;
		// An earlier resolver can supply a renderer for an unregistered historical tool (e.g. MCP).
		// Leaving an unresolved tool unresolved keeps that fallback available.
		if (!full) return undefined;
		if (quietBuiltinNames.has(name)) {
			const source = pi.getAllTools().find((tool) => tool.name === name)?.sourceInfo.path;
			if (!source || source === `builtin:${name}`) return quietToolRenderers(name, full);
		}
		if (full.renderCall || full.renderResult || full.renderShell === "self") return full;
		return quietToolRenderers(name, full);
	});
}

interface RowState {
	row?: QuietLine;
	call?: Component;
	result?: Component;
	fullPending?: boolean;
}

/** Collapsed calls occupy one visual line; expansion delegates to the original renderers with their own state. */
export function quietToolRenderers(name: string, full?: ToolRenderers): ToolRenderers {
	const states = new WeakMap<object, RowState>();
	function state(context: ToolRenderContext): RowState {
		let value = states.get(context.state);
		if (!value) {
			value = {};
			states.set(context.state, value);
		}
		return value;
	}
	function frame(component: Component, context: ToolRenderContext): Component {
		if (full?.renderShell === "self") return component;
		const box = new Box(context.outputPad, 0);
		box.addChild(component);
		return box;
	}
	const renderers: ToolRenderers = {
		renderShell: "self",
		renderCall(args, theme, context) {
			const current = state(context);
			if (context.expanded) {
				current.fullPending = context.isPartial;
				current.call =
					full?.renderCall?.(args, theme, {
						...context,
						lastComponent: current.call,
						// A settled edit already has the recorded diff; do not compare against today's file.
						argsComplete: context.argsComplete && (name !== "edit" || context.isPartial),
					}) ?? new Text(formatToolCallWithArgs(name, args, theme, true), 0, 0);
				return frame(current.call, context);
			}
			current.row = new QuietLine(
				`${theme.fg("muted", theme.bold(lineText(name)))} ${theme.fg("dim", callSummary(name, args))}`.trimEnd(),
				context.outputPad,
			);
			current.row.status = context.isPartial ? theme.fg("muted", " · …") : "";
			return current.row;
		},
		renderResult(result, options, theme, context) {
			const current = state(context);
			const renderFull = () =>
				full?.renderResult?.(result, options, theme, {
					...context,
					lastComponent: current.result,
				}) ?? new Text(theme.fg("toolOutput", getTextOutput(result, context.showImages)), 0, 0);
			if (context.expanded) {
				current.fullPending = options.isPartial;
				current.result = renderFull();
				return frame(current.result, context);
			}
			// A shell expanded while running may have started a native timer. Settle that renderer once.
			if (current.fullPending && !options.isPartial) {
				current.fullPending = false;
				current.result = renderFull();
			}
			if (options.isPartial) return new Container();
			const output = getTextOutput(result, context.showImages);
			const detail = record(result.details);
			const exit =
				context.isError && (name === "bash" || name === "powershell")
					? /Command exited with code (-?\d+)\s*$/.exec(output)?.[1]
					: undefined;
			const facts = context.isError
				? exit
					? `exit ${exit}`
					: "failed"
				: resultSummary(name, context.args, output, detail);
			const duration = context.durationMs === undefined ? "" : ` · ${formatToolDuration(context.durationMs)}`;
			if (current.row)
				current.row.status =
					theme.fg(context.isError ? "error" : "success", context.isError ? " · ×" : " · ✓") +
					theme.fg("muted", `${facts ? ` · ${facts}` : ""}${duration}`);
			const warning =
				typeof detail?.imageUnsupportedByModel === "string"
					? `Model ${lineText(detail.imageUnsupportedByModel)} cannot read the image`
					: undefined;
			const message = context.isError ? errorPreview(name, output, exit) : warning;
			if (!message) return new Container();
			const box = new Box(context.outputPad, 0);
			box.addChild(
				new VisualLinePreview({
					text: theme.fg(context.isError ? "error" : "warning", message),
					maxVisualLines: 2,
					keep: "start",
					formatHint: () => theme.fg("muted", context.keyHint("app.tools.expand", "for details")),
				}),
			);
			return box;
		},
	};
	quietRenderers.add(renderers);
	return renderers;
}

class QuietLine implements Component {
	status = "";
	private label: string;
	private pad: number;
	constructor(label: string, pad: number) {
		this.label = label;
		this.pad = pad;
	}
	render(width: number): string[] {
		const pad = Math.min(this.pad, Math.max(0, width - 1));
		const available = Math.max(1, width - pad);
		const statusWidth = visibleWidth(this.status);
		const text =
			statusWidth >= available
				? truncateToWidth(this.status.trimStart(), available, "…")
				: truncateToWidth(this.label, available - statusWidth, "…") + this.status;
		return [`${" ".repeat(pad)}${text}`];
	}
	invalidate(): void {}
}

// Tool arguments and persisted result details are untrusted JSON, even when a tool declares a schema.
function record(value: unknown): Record<string, unknown> | undefined {
	return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
}

function lineText(value: unknown): string {
	return typeof value === "string" ? stripVTControlCharacters(value).replace(/\s+/g, " ").trim() : "";
}

/** Share the argument summary between individual rows and their group header. */
export function callSummary(name: string, value: unknown): string {
	const args = record(value) ?? {};
	const path = lineText(shortenPath(args.path ?? args.file_path));
	switch (name) {
		case "bash":
		case "powershell":
			return lineText(args.command);
		case "read":
			return `${path}${formatReadLineRange(args.offset, args.limit)}`;
		case "write":
		case "edit":
			return path;
		case "ls":
			return path || ".";
		case "grep":
		case "find":
			return `${lineText(args.pattern)}${path ? ` in ${path}` : ""}`;
		case CODEMODE_TOOL_NAME:
			return scriptTools(args.code);
		default:
			return path;
	}
}

// The tools a script calls by name, `tools.read(...)`, in order of first use. Display only: a dynamic
// call such as `tools[name]` names no tool here, and expansion shows the whole script.
function scriptTools(code: unknown): string {
	if (typeof code !== "string") return "";
	const names = new Set<string>();
	for (const match of code.matchAll(/\btools\.([A-Za-z_$][\w$]*)\s*\(/g)) names.add(match[1]!);
	return [...names].join(", ");
}

function lineCount(text: string): number {
	return text.trim() ? text.trimEnd().split("\n").length : 0;
}

function resultSummary(name: string, args: unknown, output: string, details?: Record<string, unknown>): string {
	const truncation = record(details?.truncation);
	const limited =
		truncation?.truncated === true ||
		details?.matchLimitReached ||
		details?.entryLimitReached ||
		details?.resultLimitReached ||
		details?.linesTruncated;
	let summary = "";
	if (name === "edit" && typeof details?.diff === "string") {
		const lines = details.diff.split("\n");
		const added = lines.filter((line) => line.startsWith("+") && !line.startsWith("+++")).length;
		const removed = lines.filter((line) => line.startsWith("-") && !line.startsWith("---")).length;
		summary = `+${added}/-${removed}`;
	} else if (name === "write") {
		const content = record(args)?.content;
		if (typeof content === "string") summary = `${lineCount(content)} lines`;
	} else if (name === "read" || name === "grep" || name === "find" || name === "ls") {
		const count = typeof truncation?.outputLines === "number" ? truncation.outputLines : lineCount(output);
		const empty =
			output === "No matches found" ||
			output === "No files found matching pattern" ||
			output === "(empty directory)";
		summary = empty ? "0 results" : `${count} ${name === "read" ? "lines" : "result lines"}`;
	} else if (name === CODEMODE_TOOL_NAME) {
		const { total, failed } = nestedCalls(details);
		summary = `${total} ${total === 1 ? "call" : "calls"}${failed ? ` · ${failed} failed` : ""}`;
	}
	if (limited) summary += `${summary ? " · " : ""}truncated`;
	if (details?.fullOutputPath) summary += `${summary ? " · " : ""}output saved`;
	if (details?.fullOutputError) summary += `${summary ? " · " : ""}full output unavailable`;
	return summary;
}

// The nested calls a script made, with how many failed. Persisted result details are untrusted JSON.
function nestedCalls(details: Record<string, unknown> | undefined): { total: number; failed: number } {
	const calls = details?.calls;
	if (!Array.isArray(calls)) return { total: 0, failed: 0 };
	let failed = 0;
	for (const call of calls) if (record(call)?.status === "error") failed++;
	return { total: calls.length, failed };
}

function errorPreview(name: string, output: string, exit: string | undefined): string {
	const text = stripVTControlCharacters(output).trim();
	if (name === CODEMODE_TOOL_NAME) {
		// A failed script's output starts with its header and its partial output; the reason follows the "Script error:" line.
		const lines = text.split("\n");
		const marker = lines.indexOf("Script error:");
		return lines.slice(marker + 1).find((line) => line.trim()) ?? "";
	}
	if (!exit) return text.split("\n").find((line) => line.trim()) ?? "";
	// Shell stderr may be suppressed by the command. Do not fabricate a diagnostic from stdout.
	const preceding = text.replace(/Command exited with code -?\d+\s*$/, "").trim();
	return preceding ? `Output: ${preceding.split("\n").at(-1)}` : "";
}
