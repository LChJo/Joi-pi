// Exercise local UI composition only; fixture values are not L3 state or receipts.
import type { ExtensionAPI, ExtensionUIContext } from "../../packages/coding-agent/src/core/extensions/types.ts";
import { truncateToWidth, wrapTextWithAnsi } from "@earendil-works/pi-tui";

export interface ViewState {
	binding: string;
	phase: string;
	skill: string;
	reason: string;
	verification: string;
	outcome: { kind: "error" | "cancelled"; message: string };
}

export const fixture: ViewState = {
	binding: "task-poc / batch-1 (fixture)",
	phase: "read",
	skill: "skill-review",
	reason: "匹配代码审查目标；先读正文，再授权执行。".repeat(24),
	verification: "pending — not verified",
	outcome: { kind: "error", message: "read failed; execution blocked" },
};

/** Install a compact passive widget; long reasons remain available in a focused detail screen. */
export function mount(ui: ExtensionUIContext, state: ViewState): () => void {
	ui.setStatus("b06", "task-poc / batch-1 · pending");
	ui.setWidget("b06", (_tui, theme) => ({
		render: (width) => [
			theme.fg("accent", `Binding: ${state.binding}`),
			`Phase: ${state.phase} | Skill: ${state.skill}`,
			theme.fg("muted", `Reason: ${state.reason}`),
			theme.fg("warning", `Verify: ${state.verification}`),
			theme.fg(state.outcome.kind === "error" ? "error" : "warning", `${state.outcome.kind}: ${state.outcome.message}`),
		].map((line) => truncateToWidth(line, width)),
		invalidate() {},
	}));
	return () => {
		ui.setWidget("b06", undefined);
		ui.setStatus("b06", undefined);
	};
}

/** Open bounded, keyboard-scrollable details without replacing the transcript or renderer. */
export function details(ui: ExtensionUIContext, state: ViewState): Promise<"confirmed" | "cancelled"> {
	return ui.custom((tui, theme, keys, done) => {
		let offset = 0;
		let lines: string[] = [];
		const height = () => Math.max(1, Math.min(6, tui.terminal.rows - 8));
		return {
			render(width: number) {
				lines = wrapTextWithAnsi(`Reason: ${state.reason}\nEND-OF-REASON`, width);
				offset = Math.min(offset, Math.max(0, lines.length - height()));
				return [theme.fg("accent", `Harness details offset=${offset}`), ...lines.slice(offset, offset + height()),
					theme.fg("dim", "up/down scroll; enter accept; escape cancel")].map((line) => truncateToWidth(line, width));
			},
			handleInput(data: string) {
				if (keys.matches(data, "tui.select.cancel")) return done("cancelled");
				if (keys.matches(data, "tui.select.confirm")) return done("confirmed");
				if (keys.matches(data, "tui.select.down")) offset = Math.min(offset + 1, Math.max(0, lines.length - height()));
				else if (keys.matches(data, "tui.select.up")) offset = Math.max(0, offset - 1);
				else return;
				tui.requestRender();
			},
			invalidate() {},
		};
	});
}

/** Optional manual PoC extension; no Harness business actions are registered. */
export default function extension(pi: ExtensionAPI): void {
	pi.on("session_start", (_event, ctx) => {
		if (ctx.mode === "tui") mount(ctx.ui, fixture);
	});
	pi.registerCommand("b06-details", {
		description: "Open fixture-only B-06 UI details",
		handler: async (_args, ctx) => {
			if (ctx.mode !== "tui") return;
			const result = await details(ctx.ui, fixture);
			mount(ctx.ui, result === "cancelled"
				? { ...fixture, outcome: { kind: "cancelled", message: "user cancelled; not archived (fixture)" } }
				: fixture);
		},
	});
}
