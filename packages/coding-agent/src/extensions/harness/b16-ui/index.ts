// Adapt the native Pi command and widget APIs without owning business transitions or authorization.
import type { ExtensionAPI, ExtensionContext } from "../../../core/extensions/types.ts";
import { type HarnessViewState, type ModeRequest, openDetails, renderSummary, statusText } from "./view.ts";

export type { HarnessViewState } from "./view.ts";

const key = "harness-b16";
const usage = "Usage: /harness status | bind | skill <id> | fallback";
const keep = "Keep current mode";
const requestOrdinary = "Record ordinary Pi request";

/** Register read-only UI. The state owner calls refresh after its serialized mutations. */
export function registerHarnessUI(
	pi: Pick<ExtensionAPI, "on" | "registerCommand">,
	readState: () => HarnessViewState,
): { refresh(ctx: ExtensionContext): void; clear(ctx: ExtensionContext): void } {
	let request: ModeRequest = "unchanged";
	let pending: AbortController | undefined;

	function refresh(ctx: ExtensionContext): void {
		if (ctx.mode !== "tui" || !ctx.hasUI) return;
		const { phase, binding, selection, verification, issue } = readState();
		// Publish the same observation to both surfaces; later machine mutations require refresh.
		const state: HarnessViewState = {
			phase,
			binding: binding ? { ...binding } : undefined,
			selection,
			verification,
			issue,
		};
		ctx.ui.setStatus(key, statusText(state));
		ctx.ui.setWidget(key, () => ({
			render: (width) => renderSummary(state, request, ctx.ui.theme, width),
			invalidate() {},
		}));
	}

	function clear(ctx: ExtensionContext): void {
		pending?.abort();
		pending = undefined;
		request = "unchanged";
		if (ctx.mode !== "tui" || !ctx.hasUI) return;
		ctx.ui.setWidget(key, undefined);
		ctx.ui.setStatus(key, undefined);
	}

	async function fallback(ctx: ExtensionContext): Promise<void> {
		if (pending || !ctx.isIdle() || ctx.hasPendingMessages()) {
			ctx.ui.notify("Mode request unavailable while another confirmation or agent operation is pending.", "warning");
			return;
		}
		const controller = new AbortController();
		pending = controller;
		try {
			// The first choice is non-authorizing even when the user presses Enter without navigating.
			const answer = await ctx.ui.select(
				"Request ordinary Pi?\nDisplay request only; mode and permissions stay unchanged.",
				[keep, requestOrdinary],
				{ timeout: 60000, signal: controller.signal },
			);
			if (pending !== controller || controller.signal.aborted) return;
			if (answer === requestOrdinary && ctx.isIdle() && !ctx.hasPendingMessages()) {
				request = "ordinary-requested";
				refresh(ctx);
				ctx.ui.notify(
					"Ordinary Pi requested; not applied. Existing binding, permissions and guards are unchanged.",
					"info",
				);
			} else {
				ctx.ui.notify("Mode unchanged; no new request recorded.", "warning");
			}
		} catch {
			if (pending === controller)
				ctx.ui.notify("Mode confirmation unavailable; no new request recorded.", "warning");
		} finally {
			if (pending === controller) pending = undefined;
		}
	}

	pi.on("session_start", (_event, ctx) => {
		clear(ctx);
		refresh(ctx);
	});
	pi.on("session_shutdown", (_event, ctx) => clear(ctx));
	pi.registerCommand("harness", {
		description: "Harness state summary and explicit mode request",
		getArgumentCompletions: (prefix) => {
			const items = ["status", "bind", "skill", "fallback"].filter((value) => value.startsWith(prefix));
			return items.length ? items.map((value) => ({ value, label: value })) : null;
		},
		async handler(args, ctx) {
			if (ctx.mode !== "tui" || !ctx.hasUI) {
				ctx.ui.notify("Harness commands require interactive UI; no action taken.", "warning");
				return;
			}
			const [command, ...rest] = args.trim().split(/\s+/);
			if (command === "status" && rest.length === 0) {
				refresh(ctx);
				if (pending || !ctx.isIdle() || ctx.hasPendingMessages()) {
					ctx.ui.notify("Summary refreshed; details unavailable while an operation is pending.", "info");
					return;
				}
				await openDetails(ctx.ui, readState(), request);
			} else if (command === "bind" && rest.length === 0) {
				ctx.ui.notify(
					"Binding command unavailable until shared binding integration; no binding changed.",
					"warning",
				);
			} else if (command === "skill" && rest.length === 1) {
				ctx.ui.notify(
					"Skill command unavailable until selection integration; no skill selected or applied.",
					"warning",
				);
			} else if (command === "fallback" && rest.length === 0) {
				await fallback(ctx);
			} else {
				ctx.ui.notify(usage, "warning");
			}
		},
	});
	return { refresh, clear };
}
