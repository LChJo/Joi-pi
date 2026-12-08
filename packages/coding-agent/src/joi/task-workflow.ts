// Joi plan approval, branch-local todos, and conversation checkpoints using Pi's extension API.
import { type Static, Type } from "typebox";
import { Compile } from "typebox/compile";
import type { ExtensionAPI, ExtensionContext } from "../core/extensions/types.ts";
import { sliceHead } from "../core/tools/truncate.ts";

const STATE_ENTRY = "joi-task-workflow";
const CHECKPOINT_ENTRY = "joi-task-checkpoint";
const MAX_TODOS = 20;
const READ_TOOLS = new Set(["read", "grep", "find", "ls", "todo", "harness_ask_user"]);
const Text = Type.String({ minLength: 1, maxLength: 300 });
const Status = Type.Enum(["pending", "in_progress", "completed", "blocked"]);
const Item = Type.Object({ id: Type.Integer({ minimum: 1 }), text: Text, status: Status });
const StateSchema = Type.Object({
	mode: Type.Enum(["normal", "planning", "executing"]),
	todos: Type.Array(Item, { maxItems: MAX_TODOS }),
	nextId: Type.Integer({ minimum: 1 }),
	toolsBeforePlan: Type.Optional(Type.Array(Type.String())),
});
type State = Static<typeof StateSchema>;
const validateState = Compile(StateSchema);

const TodoParams = Type.Object({
	action: Type.Enum(["list", "set", "add", "update", "clear"]),
	items: Type.Optional(Type.Array(Text, { minItems: 1, maxItems: MAX_TODOS })),
	text: Type.Optional(Text),
	id: Type.Optional(Type.Integer({ minimum: 1 })),
	status: Type.Optional(Status),
});

/** Register one shared plan/todo state store instead of competing /todos commands. */
export function joiTaskWorkflow(pi: ExtensionAPI): void {
	let state: State = { mode: "normal", todos: [], nextId: 1 };
	let draftChanged = false;
	let restricted = false;
	let pendingCheckpoints: string[] = [];

	function list(): string {
		return state.todos.length
			? state.todos.map((item) => `#${item.id} [${item.status}] ${item.text}`).join("\n")
			: "No todos";
	}

	function refresh(ctx: ExtensionContext): void {
		if (ctx.mode !== "tui") return;
		const completed = state.todos.filter((todo) => todo.status === "completed").length;
		ctx.ui.setStatus("joi-plan", state.mode === "planning" ? "Plan: read-only" : undefined);
		const lines = list().split("\n");
		ctx.ui.setWidget(
			"joi-todos",
			state.todos.length
				? [
						`Todos ${completed}/${state.todos.length}`,
						...lines.slice(0, 8).map((line) => (line.length > 100 ? `${sliceHead(line, 97)}...` : line)),
						...(lines.length > 8 ? [`... ${lines.length - 8} more (/todos)`] : []),
					]
				: undefined,
		);
	}

	function persist(ctx: ExtensionContext): void {
		pi.appendEntry(STATE_ENTRY, state);
		refresh(ctx);
	}

	function applyRestrictions(): void {
		if (state.mode === "planning") {
			if (!restricted) {
				state = { ...state, toolsBeforePlan: state.toolsBeforePlan ?? pi.getActiveTools() };
				restricted = true;
			}
			// Shell, MCP, codemode, subagents and Harness auto-init can all change the workspace.
			pi.setActiveTools(
				pi
					.getAllTools()
					.filter((tool) => READ_TOOLS.has(tool.name))
					.map((tool) => tool.name),
			);
		} else if (restricted) {
			pi.setActiveTools(state.toolsBeforePlan ?? []);
			restricted = false;
		}
	}

	function restore(ctx: ExtensionContext): boolean {
		const previousTools = state.toolsBeforePlan;
		state = { mode: "normal", todos: [], nextId: 1 };
		let restored = false;
		for (const entry of ctx.sessionManager.getBranch().reverse()) {
			if (entry.type === "custom" && entry.customType === STATE_ENTRY && validateState.Check(entry.data)) {
				state = entry.data;
				restored = true;
				break;
			}
		}
		if (restricted && state.mode !== "planning") {
			pi.setActiveTools(previousTools ?? []);
			restricted = false;
		}
		draftChanged = false;
		pendingCheckpoints = [];
		applyRestrictions();
		refresh(ctx);
		return restored;
	}

	function startPlan(ctx: ExtensionContext): void {
		state = { mode: "planning", todos: [], nextId: 1, toolsBeforePlan: pi.getActiveTools() };
		draftChanged = false;
		applyRestrictions();
		persist(ctx);
		ctx.ui.notify("Plan mode: read-only. Describe the task, then approve the proposed plan.", "info");
	}

	function approvePlan(ctx: ExtensionContext): void {
		if (state.mode !== "planning" || state.todos.length === 0) {
			ctx.ui.notify("No draft plan to execute.", "warning");
			return;
		}
		state = { ...state, mode: "executing" };
		applyRestrictions();
		state = { ...state, toolsBeforePlan: undefined };
		draftChanged = false;
		persist(ctx);
		pi.sendUserMessage(`Execute the approved plan. Update todo statuses as work is verified.\n${list()}`, {
			deliverAs: "followUp",
		});
	}

	function saveCheckpoint(label: string, ctx: ExtensionContext): string {
		pi.appendEntry(CHECKPOINT_ENTRY, { label, state });
		const leaf = ctx.sessionManager.getLeafEntry();
		if (leaf) pi.setLabel(leaf.id, `checkpoint: ${label}`);
		return `Saved conversation checkpoint: ${label}. Use /tree to navigate. Workspace files are unchanged.`;
	}

	function checkpoints(ctx: ExtensionContext): string {
		const entries = ctx.sessionManager
			.getBranch()
			.filter((entry) => entry.type === "custom" && entry.customType === CHECKPOINT_ENTRY);
		const labels = entries
			.slice(-20)
			.map((entry) => `${entry.id}: ${ctx.sessionManager.getLabel(entry.id) ?? "checkpoint"}`);
		return labels.length ? `${entries.length} checkpoint(s) on this branch\n${labels.join("\n")}` : "No checkpoints";
	}

	pi.registerFlag("plan", { type: "boolean", default: false, description: "Start in read-only plan mode" });
	pi.registerCommand("plan", {
		description: "Enter plan mode, execute the draft with /plan execute, or leave with /plan cancel",
		handler: async (args, ctx) => {
			if (!ctx.isIdle()) return ctx.ui.notify("Wait until the current run finishes.", "warning");
			switch (args.trim()) {
				case "execute":
					return approvePlan(ctx);
				case "cancel":
					if (state.mode !== "planning") return;
					state = { ...state, mode: "normal", todos: [], nextId: 1 };
					applyRestrictions();
					state = { ...state, toolsBeforePlan: undefined };
					persist(ctx);
					return;
				case "":
					if (state.mode !== "planning") startPlan(ctx);
					else ctx.ui.notify(`${list()}\nUse /plan execute or /plan cancel.`, "info");
					return;
				default:
					ctx.ui.notify("Usage: /plan, /plan execute, /plan cancel", "info");
			}
		},
	});
	pi.registerCommand("todos", {
		description: "Show todos on the current conversation branch",
		handler: async (_args, ctx) => ctx.ui.notify(list(), "info"),
	});
	pi.registerCommand("checkpoint", {
		description: "Save a conversation checkpoint: /checkpoint <label>",
		handler: async (args, ctx) => {
			if (!ctx.isIdle()) return ctx.ui.notify("Wait until the current run finishes.", "warning");
			const label = args.trim();
			if (!label || label.length > 120)
				return ctx.ui.notify("Provide a checkpoint label (1–120 characters).", "warning");
			ctx.ui.notify(saveCheckpoint(label, ctx), "info");
		},
	});
	pi.registerCommand("checkpoints", {
		description: "Show conversation checkpoints on the current branch",
		handler: async (_args, ctx) => ctx.ui.notify(checkpoints(ctx), "info"),
	});

	pi.registerTool({
		name: "todo",
		label: "Todo",
		description:
			"Track a shared task checklist. set replaces the draft with items; add appends text; update sets a status by id; list reads; clear empties the list. In plan mode only draft edits are allowed until user approval.",
		parameters: TodoParams,
		executionMode: "sequential",
		promptGuidelines: [
			"For new multi-step tasks, create a concise todo list. Update status only when progress is real. For continuing tasks, list existing todos after context compaction or resume rather than recreating them.",
		],
		async execute(_id, params, _signal, _update, ctx) {
			const fail = (text: string) => ({ content: [{ type: "text" as const, text }], details: state, isError: true });
			switch (params.action) {
				case "list":
					break;
				case "set":
					if (!params.items?.length || params.items.some((item) => !item.trim()))
						return fail("Nonempty items required.");
					if (state.mode === "executing")
						return fail("Keep the approved plan; add or update individual items instead.");
					state = {
						...state,
						todos: params.items.map((text, i) => ({ id: i + 1, text, status: "pending" })),
						nextId: params.items.length + 1,
					};
					break;
				case "add":
					if (!params.text?.trim() || state.todos.length >= MAX_TODOS)
						return fail("Provide text and keep at most 20 todos.");
					state = {
						...state,
						todos: [...state.todos, { id: state.nextId, text: params.text, status: "pending" }],
						nextId: state.nextId + 1,
					};
					break;
				case "update": {
					const status = params.status;
					if (!status || !state.todos.some((item) => item.id === params.id))
						return fail("A valid id and status are required.");
					if (state.mode === "planning" && status !== "pending") return fail("The plan is not approved yet.");
					state = {
						...state,
						todos: state.todos.map((item) => (item.id === params.id ? { ...item, status } : item)),
					};
					break;
				}
				case "clear":
					if (state.mode === "executing") return fail("Do not clear an approved plan during execution.");
					state = { ...state, todos: [], nextId: 1 };
					break;
			}
			if (params.action !== "list") {
				if (state.mode === "planning") draftChanged = true;
				if (state.mode === "executing" && state.todos.every((item) => item.status === "completed"))
					state = { ...state, mode: "normal" };
				persist(ctx);
			}
			return { content: [{ type: "text", text: list() }], details: state };
		},
	});
	pi.registerTool({
		name: "checkpoint",
		label: "Checkpoint",
		description:
			"Save or list conversation checkpoints for verified milestones. Does not save or restore workspace files.",
		parameters: Type.Object({
			action: Type.Enum(["save", "list"]),
			label: Type.Optional(Type.String({ minLength: 1, maxLength: 120 })),
		}),
		executionMode: "sequential",
		promptGuidelines: [
			"Save conversation checkpoints after independently verified milestones when later navigation would be useful, not on every turn.",
		],
		async execute(_id, params, _signal, _update, ctx) {
			if (params.action === "list") return { content: [{ type: "text", text: checkpoints(ctx) }], details: {} };
			const label = params.label?.trim();
			if (!label)
				return { content: [{ type: "text", text: "A checkpoint label is required." }], details: {}, isError: true };
			// Bookmark after the entire tool-call/result group is persisted, so navigating here is a complete turn.
			pendingCheckpoints.push(label);
			return {
				content: [{ type: "text", text: `Checkpoint ${label} will be saved at the end of this tool turn.` }],
				details: {},
			};
		},
	});
	pi.on("turn_end", (_event, ctx) => {
		for (const label of pendingCheckpoints) saveCheckpoint(label, ctx);
		pendingCheckpoints = [];
	});
	pi.on("tool_call", (event) => {
		if (state.mode === "planning" && !READ_TOOLS.has(event.toolName))
			return {
				block: true,
				reason:
					"Plan mode permits only read-only exploration and draft todos. User approval is required before execution.",
			};
	});
	pi.on("before_agent_start", (event) => {
		if (state.mode === "planning")
			event.systemPromptOptions.appendSystemPrompt +=
				"\nJoi PLAN MODE: read-only. This takes precedence over ordinary workflow instructions. Do not invoke HarnessL3, shell, codemode, subagents, or write tools. Investigate with read/grep/find/ls and use todo set to submit a concise proposed plan. Wait for user approval; never execute a draft.";
		else if (state.todos.some((item) => item.status !== "completed"))
			event.systemPromptOptions.appendSystemPrompt += `\nCurrent task checklist (${state.mode}):\n${list()}\nUpdate real progress with todo; checkpoint verified milestones. Do not assume an incomplete task is done.`;
	});
	pi.on("agent_end", async (_event, ctx) => {
		if (state.mode !== "planning" || !draftChanged || !state.todos.length || !ctx.hasUI || ctx.hasPendingMessages())
			return;
		draftChanged = false;
		const approved = await ctx.ui.confirm("Execute plan?", `${list()}\nApprove to restore normal tools and execute.`);
		if (approved) approvePlan(ctx);
	});
	pi.on("session_start", (_event, ctx) => {
		if (!restore(ctx) && pi.getFlag("plan") === true) startPlan(ctx);
	});
	pi.on("session_tree", (_event, ctx) => {
		restore(ctx);
	});
	pi.on("session_shutdown", (_event, ctx) => {
		if (ctx.mode === "tui") {
			ctx.ui.setStatus("joi-plan", undefined);
			ctx.ui.setWidget("joi-todos", undefined);
		}
	});
}
