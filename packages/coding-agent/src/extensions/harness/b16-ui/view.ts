// Render bounded, read-only summaries of B-12 state using the host's theme and width.
import { truncateToWidth, wrapTextWithAnsi } from "@earendil-works/pi-tui";
import type { ExtensionUIContext } from "../../../core/extensions/types.ts";
import type { Theme, ThemeColor } from "../../../modes/interactive/theme/theme.ts";
import type { BindingMachine } from "../downstream/binding.ts";

export interface HarnessViewState extends Readonly<Pick<BindingMachine, "phase" | "binding">> {
	/** Selection and verification are observations from the owner, not inferred from the phase. */
	readonly selection?: readonly { readonly id: string; readonly reason: string }[];
	readonly verification?: "pending" | "verified";
	readonly issue?: { readonly kind: "error" | "cancelled"; readonly message: string };
}

export type ModeRequest = "unchanged" | "ordinary-requested";
type Row = { text: string; tone: ThemeColor };

/** The footer identifies the task and batch without inferring a selection receipt. */
export function statusText(state: HarnessViewState): string {
	return `Harness Task: ${display(state.binding?.taskId)} / Batch: ${display(state.binding?.batchId)}`;
}

/** Keep the summary passive, bounded in height, and fit every row to the current width. */
export function renderSummary(state: HarnessViewState, request: ModeRequest, theme: Theme, width: number): string[] {
	const rows = summaryRows(state, request);
	if (request === "ordinary-requested" && width < rows[0].text.length) rows[0].text = "Not applied: Pi request";
	return rows.map((row) => theme.fg(row.tone, truncateToWidth(row.text, width)));
}

/** Open temporary scrollable details through Pi's own focus and draft restoration path. */
export function openDetails(ui: ExtensionUIContext, state: HarnessViewState, request: ModeRequest): Promise<void> {
	const rows = detailRows(state, request);
	return ui.custom<void>((tui, theme, keys, done) => {
		let offset = 0;
		let lines: string[] = [];
		const height = () => Math.max(1, Math.min(6, tui.terminal.rows - 8));
		return {
			render(width) {
				lines = rows.flatMap((row) => wrapTextWithAnsi(row.text, width).map((line) => theme.fg(row.tone, line)));
				offset = Math.min(offset, Math.max(0, lines.length - height()));
				return [
					theme.fg("accent", `Harness details ${offset + 1}/${lines.length}`),
					...lines.slice(offset, offset + height()),
					theme.fg("muted", "Scroll up/down; confirm/cancel to close"),
				].map((line) => truncateToWidth(line, width));
			},
			handleInput(data) {
				if (keys.matches(data, "tui.select.cancel") || keys.matches(data, "tui.select.confirm")) return done();
				if (keys.matches(data, "tui.select.down"))
					offset = Math.min(offset + 1, Math.max(0, lines.length - height()));
				else if (keys.matches(data, "tui.select.up")) offset = Math.max(0, offset - 1);
				else return;
				tui.requestRender();
			},
			invalidate() {},
		};
	});
}

function summaryRows(state: HarnessViewState, request: ModeRequest): Row[] {
	const first = state.binding ? state.selection?.[0] : undefined;
	const verification = state.binding ? (state.verification ?? "unknown") : "unknown";
	const issue = issueRow(state);
	return [
		{
			text: request === "ordinary-requested" ? "Ordinary Pi requested; not applied" : "Mode: unchanged",
			tone: "warning",
		},
		{ text: `Phase: ${state.phase}`, tone: "accent" },
		{ text: `Verify: ${verification}`, tone: verification === "verified" ? "text" : "warning" },
		{ text: `Binding: ${state.binding ? display(state.binding.worktreeId) : "unbound"}`, tone: "accent" },
		{ text: `Task: ${display(state.binding?.taskId)} / Batch: ${display(state.binding?.batchId)}`, tone: "muted" },
		{
			text: `Skills: ${first ? display(first.id) : state.binding && state.selection ? "none" : "unavailable"}${first && state.selection && state.selection.length > 1 ? ` (+${state.selection.length - 1})` : ""}`,
			tone: "text",
		},
		{ text: `Reason: ${first ? display(first.reason) : "unavailable"}`, tone: "muted" },
		...(issue ? [issue] : []),
	];
}

function detailRows(state: HarnessViewState, request: ModeRequest): Row[] {
	const rows = summaryRows(state, request).slice(0, 5);
	if (state.binding) {
		rows.push(
			{ text: `Session: ${display(state.binding.piSessionId)}`, tone: "muted" },
			{ text: `Branch: ${display(state.binding.branchLeafId)}`, tone: "muted" },
			{ text: `Archive reference: ${display(state.binding.archiveHash)}`, tone: "muted" },
			{ text: `State version: ${state.binding.stateVersion}`, tone: "muted" },
		);
	}
	if (state.binding && state.selection?.length) {
		for (const skill of state.selection.slice(0, 8)) {
			rows.push(
				{ text: `Skill: ${display(skill.id)}`, tone: "text" },
				{ text: `Reason: ${display(skill.reason)}`, tone: "muted" },
			);
		}
		if (state.selection.length > 8)
			rows.push({ text: `Additional skills: ${state.selection.length - 8}`, tone: "muted" });
	} else {
		rows.push(...summaryRows(state, request).slice(5, 7));
	}
	const issue = issueRow(state);
	if (issue) rows.push(issue);
	return rows;
}

function issueRow(state: HarnessViewState): Row | undefined {
	if (state.issue)
		return {
			text: `${state.issue.kind === "error" ? "Error" : "Cancelled"}: ${display(state.issue.message)}`,
			tone: state.issue.kind === "error" ? "error" : "warning",
		};
	if (state.phase === "failed") return { text: "Error: details unavailable", tone: "error" };
	if (state.phase === "waiting" || state.phase === "paused")
		return { text: `Attention: ${state.phase}`, tone: "warning" };
}

function display(value: string | null | undefined): string {
	if (!value) return "—";
	// Receipt and skill strings are data, never terminal instructions. Bound long details as well as the summary.
	const text = value.replace(/[\p{Cc}\p{Bidi_Control}]/gu, " ").trim();
	return text.length > 1024 ? `${text.slice(0, 1024)}…` : text || "—";
}
