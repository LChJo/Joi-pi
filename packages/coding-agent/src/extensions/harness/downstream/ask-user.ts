// Ask through native Pi dialogs without treating missing answers as permission.
import { type Static, Type } from "typebox";
import type { ExtensionContext } from "../../../core/extensions/types.ts";

/** An hour: a person may leave the terminal and come back, and a short wait turns an answerable question into a dead end. */
const ANSWER_TIMEOUT_MS = 3_600_000;
/**
 * Always offered as the last select entry, so the user is never forced into one of the model's options.
 * The TUI host renders that entry as an inline input and returns the typed text from the same dialog.
 */
export const FREE_INPUT_OPTION = "其他（自由输入）";

export const askUserParams = Type.Object({
	kind: Type.Union([Type.Literal("confirm"), Type.Literal("select"), Type.Literal("input")]),
	title: Type.String({ minLength: 1 }),
	message: Type.Optional(Type.String()),
	options: Type.Optional(
		Type.Array(Type.String({ minLength: 1 }), {
			minItems: 1,
			uniqueItems: true,
			description: `Choices for select; a "${FREE_INPUT_OPTION}" entry that takes free text inline is always the last choice.`,
		}),
	),
	placeholder: Type.Optional(
		Type.String({ description: "Hint text for input; select has no separate input dialog." }),
	),
	timeoutMs: Type.Optional(
		Type.Integer({ minimum: 1, maximum: ANSWER_TIMEOUT_MS, description: `Defaults to ${ANSWER_TIMEOUT_MS} ms.` }),
	),
});

export type AskUserResult =
	| { kind: "answered"; state: "answered"; answer: string | true }
	| {
			kind: "waiting";
			state: "waiting";
			reason: "cancelled_or_declined" | "timeout" | "aborted" | "ui_unavailable" | "invalid_question" | "ui_error";
			error: string;
	  };

/** Return an explicit answer or a non-authorizing waiting result; RPC requires confirmation outside this tool. */
export async function askUser(
	params: Static<typeof askUserParams>,
	signal: AbortSignal | undefined,
	ctx: Pick<ExtensionContext, "hasUI" | "mode" | "ui">,
): Promise<AskUserResult> {
	const waiting = (reason: Extract<AskUserResult, { kind: "waiting" }>["reason"]): AskUserResult => ({
		kind: "waiting",
		state: "waiting",
		reason,
		error: `需要用户确认 / User confirmation required (${reason}); no authorization granted.`,
	});
	if (signal?.aborted) return waiting("aborted");
	if (!ctx.hasUI || ctx.mode !== "tui") return waiting("ui_unavailable");
	// Schema-checked tool arguments still need the per-kind declaration policy.
	if ((params.kind === "select" && !params.options?.length) || (params.kind === "confirm" && !params.message?.trim()))
		return waiting("invalid_question");
	const controller = new AbortController();
	let timer: ReturnType<typeof setTimeout> | undefined;
	let onAbort: () => void = () => {};
	try {
		const interrupted = new Promise<AskUserResult>((resolve) => {
			onAbort = () => {
				resolve(waiting("aborted"));
				controller.abort();
			};
			signal?.addEventListener("abort", onAbort, { once: true });
			timer = setTimeout(() => {
				resolve(waiting("timeout"));
				controller.abort();
			}, params.timeoutMs ?? ANSWER_TIMEOUT_MS);
		});
		const opts = { signal: controller.signal };
		const dialog = async (): Promise<AskUserResult> => {
			switch (params.kind) {
				case "confirm": {
					const answer = await ctx.ui.confirm(params.title, params.message ?? "", opts);
					return answer ? { kind: "answered", state: "answered", answer: true } : waiting("cancelled_or_declined");
				}
				case "select": {
					const options = params.options ?? [];
					// Options are model-supplied tool arguments and may already carry the label; one entry is enough.
					const choices = options.includes(FREE_INPUT_OPTION) ? options : [...options, FREE_INPUT_OPTION];
					// The dialog returns a listed option or the text typed into the free-input entry.
					const answer = await ctx.ui.select(params.title, choices, opts);
					return answer === undefined
						? waiting("cancelled_or_declined")
						: { kind: "answered", state: "answered", answer };
				}
				case "input": {
					const answer = await ctx.ui.input(params.title, params.placeholder, opts);
					return answer === undefined
						? waiting("cancelled_or_declined")
						: { kind: "answered", state: "answered", answer };
				}
			}
		};
		// Race independently of the UI so a stalled host cannot authorize a late response.
		return await Promise.race([interrupted, dialog()]);
	} catch {
		return waiting("ui_error");
	} finally {
		clearTimeout(timer);
		signal?.removeEventListener("abort", onAbort);
		controller.abort();
	}
}
