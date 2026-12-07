// Compose the B-12 binding machine, explicit authorization, finite budget and reentry guard into Pi event handlers.
import type {
	BoundaryResult,
	BoundaryState,
	ExtensionAPI,
	InputEvent,
	InputEventResult,
	ToolCallEvent,
	ToolCallEventResult,
} from "../../../core/extensions/types.ts";
import type { AskUserResult } from "../downstream/ask-user.ts";
import type { BindingMachine } from "../downstream/binding.ts";
import { type Authorization, executionReason, grantFromAnswer } from "./authorization.ts";
import { ContinuationBudget, maxContinueBudget } from "./budget.ts";
import { ReentryGuard } from "./reentry.ts";

export {
	type Authorization,
	type ExecutionGrant,
	executionReason,
	grantCovers,
	grantFromAnswer,
	parseGrant,
} from "./authorization.ts";
export { ContinuationBudget, maxContinueBudget } from "./budget.ts";
export { ReentryGuard } from "./reentry.ts";

export class ExecutionGate {
	authorization: Authorization = { kind: "absent" };
	readonly budget: ContinuationBudget;
	private readonly machine: BindingMachine;
	private readonly reentry = new ReentryGuard();

	constructor(machine: BindingMachine, limit: number = maxContinueBudget) {
		this.machine = machine;
		this.budget = new ContinuationBudget(limit);
	}

	/** Record an explicit user answer; only an answered confirm bound to the current binding grants execution. */
	authorize(result: AskUserResult): boolean {
		const grant = grantFromAnswer(this.machine.binding, result);
		if (!grant) return false;
		this.authorization = { kind: "granted", grant };
		return true;
	}

	/** Withdraw authorization; a cancelled grant never re-authorizes execution or continuation. */
	cancel(reason: string): void {
		this.authorization = { kind: "cancelled", reason };
	}

	/** Forget authorization and run counters for a new session or an explicit repair. */
	reset(): void {
		this.authorization = { kind: "absent" };
		this.budget.resetRun();
		this.reentry.endRun();
	}

	/** Decide one tool call; asking stays possible in every state and never grants execution. */
	toolCall(event: ToolCallEvent): ToolCallEventResult | undefined {
		if (event.toolName === "harness_ask_user") return undefined;
		const reason = executionReason(this.machine, this.authorization);
		return reason ? { block: true, reason } : undefined;
	}

	/** Decide one boundary continuation request against the shared finite budget. */
	boundary(state: BoundaryState): BoundaryResult | undefined {
		return this.budget.decide(state, this.machine.phase, this.authorization);
	}

	/** Admit or swallow one input event through the reentry guard. */
	input(event: InputEvent): InputEventResult | undefined {
		return this.reentry.admit(event);
	}

	/** Close the run; an aborted run withdraws authorization, and counters reset for the next run. */
	settled(aborted: boolean): void {
		if (aborted) this.cancel("run aborted");
		this.budget.resetRun();
		this.reentry.endRun();
	}
}

/** Register the gate handlers on a host; the shared assembly must still call authorize/cancel/reset explicitly. */
export function registerExecutionGate(
	pi: Pick<ExtensionAPI, "on">,
	machine: BindingMachine,
	limit?: number,
): ExecutionGate {
	const gate = new ExecutionGate(machine, limit);
	pi.on("input", (event) => gate.input(event));
	pi.on("tool_call", (event) => gate.toolCall(event));
	pi.on("turn_end", (event) => gate.boundary(event));
	pi.on("agent_before_settle", (event) => gate.boundary(event));
	pi.on("agent_settled", (event) => gate.settled(event.aborted));
	return gate;
}
