// Joi plan approval, branch-local todos, and conversation checkpoints using Pi's extension API.
import {
	Container,
	MouseRegion,
	ScrollView,
	TruncatedText,
	type TUI,
	truncateToWidth,
	VStack,
	visibleWidth,
} from "@earendil-works/pi-tui";
import { type Static, Type } from "typebox";
import { Compile } from "typebox/compile";
import type { ExtensionAPI, ExtensionContext } from "../core/extensions/types.ts";
import type { Theme } from "../modes/interactive/theme/theme.ts";

const STATE_ENTRY = "joi-task-workflow";
const CHECKPOINT_ENTRY = "joi-task-checkpoint";
const MAX_TODOS = 20;
const VISIBLE_TODOS = 4;
const TODO_ACTIVITY_FRAMES = ["·", "•"];
const TODO_ACTIVITY_INTERVAL_MS = 900;
const TODO_REMINDER_TURNS = 8;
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
type TodoActivity = "running" | "waiting";
type TodoStatus = Static<typeof Status>;
const validateState = Compile(StateSchema);

/** Collapse whitespace so an item re-listed with different spacing is recognized as unchanged. */
function singleLine(text: string): string {
	return text.replace(/\s+/g, " ").trim();
}

const TodoParams = Type.Object({
	action: Type.Enum(["list", "set", "add", "update", "clear"]),
	items: Type.Optional(Type.Array(Text, { minItems: 1, maxItems: MAX_TODOS })),
	text: Type.Optional(Text),
	id: Type.Optional(Type.Integer({ minimum: 1 })),
	status: Type.Optional(Status),
});

class TodoWidget extends VStack {
	private readonly rows = new Container();
	private readonly scroll: ScrollView;
	private readonly ui: TUI;
	private readonly theme: Theme;
	private completed = 0;
	private total = 0;
	private collapsed = false;
	private activity: TodoActivity = "waiting";
	private spinnerFrame = 0;
	private animation: NodeJS.Timeout | undefined;

	constructor(ui: TUI, theme: Theme) {
		super();
		this.ui = ui;
		this.theme = theme;
		this.scroll = new ScrollView(this.rows, {
			overscroll: "contain",
			scrollbarTrackStyle: (text) => theme.fg("scrollbarTrack", text),
			scrollbarThumbStyle: (text) => theme.fg("scrollbarThumb", text),
		});
		this.addChild(
			new MouseRegion({ render: (width) => [this.renderTitle(width)], invalidate: () => {} }, (event) => {
				if (this.completed !== this.total || event.type !== "click" || event.button !== "left") return;
				const start = visibleWidth(this.titlePrefix());
				if (event.x < start || event.x >= start + visibleWidth(this.toggleLabel())) return;
				this.collapsed = !this.collapsed;
				return { handled: true };
			}),
			{ maxSize: 1 },
		);
		this.addChild(this.scroll, { maxSize: VISIBLE_TODOS, visible: () => !this.collapsed });
	}

	update(todos: State["todos"], activity: TodoActivity): void {
		this.completed = todos.filter((todo) => todo.status === "completed").length;
		this.total = todos.length;
		this.activity = activity;
		if (this.completed !== this.total) this.collapsed = false;
		if (this.completed === this.total || activity === "waiting") this.dispose();
		else {
			if (!this.animation) {
				this.animation = setInterval(() => {
					this.spinnerFrame = (this.spinnerFrame + 1) % TODO_ACTIVITY_FRAMES.length;
					this.ui.requestRender();
				}, TODO_ACTIVITY_INTERVAL_MS);
				this.animation.unref();
			}
		}
		this.rows.clear();
		for (const todo of todos) {
			const mark = {
				pending: " ",
				in_progress: this.theme.fg("warning", "-"),
				completed: this.theme.fg("success", "✓"),
				blocked: this.theme.fg("error", "!"),
			}[todo.status];
			this.rows.addChild(new TruncatedText(` #${todo.id} [${mark}] ${singleLine(todo.text)}`));
		}
		this.scroll.setScrollbar(todos.length > VISIBLE_TODOS ? "always" : "hidden");
	}

	private titlePrefix(): string {
		return ` Todos ${this.completed}/${this.total}  `;
	}

	private toggleLabel(): string {
		return this.collapsed ? "▸ Show" : "▾ Hide";
	}

	private renderTitle(width: number): string {
		const status =
			this.completed === this.total
				? this.theme.fg("accent", this.toggleLabel())
				: this.activity === "running"
					? this.theme.fg("muted", `${TODO_ACTIVITY_FRAMES[this.spinnerFrame]} In progress`)
					: this.theme.fg("muted", "Waiting");
		const hint = this.total > VISIBLE_TODOS ? this.theme.fg("muted", " · /todos") : "";
		return truncateToWidth(this.titlePrefix() + status + hint, width);
	}

	dispose(): void {
		if (this.animation) {
			clearInterval(this.animation);
			this.animation = undefined;
		}
		this.spinnerFrame = 0;
	}
}

/** Register one shared plan/todo state store instead of competing /todos commands. */
export function joiTaskWorkflow(pi: ExtensionAPI): void {
	let state: State = { mode: "normal", todos: [], nextId: 1 };
	// Runtime activity is not part of the persisted checklist or branch history.
	let activity: TodoActivity = "waiting";
	let draftChanged = false;
	let restricted = false;
	let pendingCheckpoints: string[] = [];
	let widget: TodoWidget | undefined;
	// Agent turns since the todo tool last ran while items were open.
	let turnsSinceTodo = 0;

	function list(): string {
		return state.todos.length
			? state.todos.map((item) => `#${item.id} [${item.status}] ${item.text}`).join("\n")
			: "No todos";
	}

	function refresh(ctx: ExtensionContext): void {
		if (ctx.mode !== "tui") return;
		ctx.ui.setStatus("joi-plan", state.mode === "planning" ? "Plan: read-only" : undefined);
		if (state.todos.length === 0) {
			widget = undefined;
			ctx.ui.setWidget("joi-todos", undefined);
			return;
		}
		ctx.ui.setWidget("joi-todos", (tui, theme) => {
			widget ??= new TodoWidget(tui, theme);
			widget.update(state.todos, activity);
			return widget;
		});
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
		activity = "waiting";
		pendingCheckpoints = [];
		widget = undefined;
		turnsSinceTodo = 0;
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
			"Track a shared task checklist. set replaces the list with items, and an item whose text is unchanged keeps its status; add appends text; update sets a status by id; list reads; clear empties the list. In plan mode only draft edits are allowed until user approval.",
		parameters: TodoParams,
		executionMode: "sequential",
		promptGuidelines: [
			"For new multi-step tasks, create a concise todo list. Mark an item in_progress when you start it and completed as soon as it is verified; do not leave status updates for the end of the task.",
			"For continuing tasks, list existing todos after context compaction or resume rather than recreating them. Use list to re-read the checklist; set is for a new list.",
		],
		async execute(_id, params, _signal, _update, ctx) {
			const fail = (text: string) => ({ content: [{ type: "text" as const, text }], details: state, isError: true });
			switch (params.action) {
				case "list":
					break;
				case "set": {
					if (!params.items?.length || params.items.some((item) => !item.trim()))
						return fail("Nonempty items required.");
					if (state.mode === "executing")
						return fail("Keep the approved plan; add or update individual items instead.");
					widget = undefined;
					// Re-listing a checklist after a long run must not erase verified progress.
					const statuses = new Map<string, TodoStatus>();
					for (const todo of state.todos) {
						const key = singleLine(todo.text);
						if (!statuses.has(key)) statuses.set(key, todo.status);
					}
					state = {
						...state,
						todos: params.items.map((text, i) => ({
							id: i + 1,
							text,
							status: statuses.get(singleLine(text)) ?? "pending",
						})),
						nextId: params.items.length + 1,
					};
					break;
				}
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
	pi.on("turn_end", (event, ctx) => {
		for (const label of pendingCheckpoints) saveCheckpoint(label, ctx);
		pendingCheckpoints = [];
		const open = state.todos.some((todo) => todo.status !== "completed");
		turnsSinceTodo = open && !event.toolResults.some((result) => result.toolName === "todo") ? turnsSinceTodo + 1 : 0;
	});
	// A long tool-driven run easily forgets the checklist. The reminder rides on the request context only,
	// after the tool results, so it never enters the persisted conversation or breaks the prompt cache prefix.
	pi.on("context", (event) => {
		if (state.mode === "planning" || turnsSinceTodo < TODO_REMINDER_TURNS) return;
		return {
			messages: [
				...event.messages,
				{
					role: "custom",
					customType: "joi-todo-reminder",
					content: `Checklist reminder (no todo update in the last ${TODO_REMINDER_TURNS} turns):\n${list()}\nIf an item started or was verified since the last update, call todo update now.`,
					display: false,
					timestamp: Date.now(),
				},
			],
		};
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
			event.systemPromptOptions.appendSystemPrompt += `\nCurrent task checklist (${state.mode}):\n${list()}\nStart an item with todo update in_progress and mark it completed as soon as it is verified; do not batch status updates at the end. Checkpoint verified milestones. Do not assume an incomplete task is done.`;
	});
	pi.on("agent_start", (_event, ctx) => {
		activity = "running";
		if (state.todos.length) refresh(ctx);
	});
	pi.on("agent_end", async (_event, ctx) => {
		activity = "waiting";
		if (state.todos.length) refresh(ctx);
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
		activity = "waiting";
		if (ctx.mode === "tui") {
			ctx.ui.setStatus("joi-plan", undefined);
			ctx.ui.setWidget("joi-todos", undefined);
		}
		widget = undefined;
	});
}
