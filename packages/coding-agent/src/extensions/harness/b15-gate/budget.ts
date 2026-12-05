// Finite continuation budget shared by turn_end and agent_before_settle; never grants an unbounded run.
import type { BoundaryResult, BoundaryState } from "../../../core/extensions/types.ts";
import type { Phase } from "../downstream/binding.ts";
import type { Authorization } from "./authorization.ts";

/** B-05 measured a clean stop at three granted continuations per run; product values may only lower it. */
export const maxContinueBudget = 3;

export class ContinuationBudget {
	readonly limit: number;
	grantsUsed = 0;
	overrides = 0;

	constructor(limit: number = maxContinueBudget) {
		if (!Number.isSafeInteger(limit) || limit < 0 || limit > maxContinueBudget)
			throw new Error(`Invalid Harness continue budget ${limit}; expected an integer in 0..${maxContinueBudget}`);
		this.limit = limit;
	}

	/** Start a fresh run window; grant and override counters are per run. */
	resetRun(): void {
		this.grantsUsed = 0;
		this.overrides = 0;
	}

	/** Admit, count or override one boundary continuation request; undefined leaves an admitted request in place. */
	decide(state: BoundaryState, phase: Phase, authorization: Authorization): BoundaryResult | undefined {
		if (!state.continue) return undefined;
		const abnormal =
			state.outcome !== "completed" ||
			!state.context.canContinue ||
			authorization.kind === "cancelled" ||
			phase === "waiting" ||
			phase === "failed" ||
			phase === "paused";
		// Pending user input outranks continuation; the two are mutually exclusive.
		if (abnormal || state.context.pendingMessages.length > 0 || this.grantsUsed >= this.limit) {
			this.overrides++;
			// Overriding keeps the boundary entries as the audit trail; the stopped loop commits them at most once.
			return { continue: false };
		}
		this.grantsUsed++;
		return undefined;
	}
}
