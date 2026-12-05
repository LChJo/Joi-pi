// Execution authorization: only an explicit user confirmation bound to the current B-12 binding permits controlled tools.
import type { AskUserResult } from "../downstream/ask-user.ts";
import { type Binding, type BindingMachine, executionBlock } from "../downstream/binding.ts";

export interface ExecutionGrant {
	schemaVersion: 1;
	taskId: string;
	worktreeId: string;
	requestId: string;
}

export type Authorization =
	| { kind: "absent" }
	| { kind: "granted"; grant: ExecutionGrant }
	| { kind: "cancelled"; reason: string };

/** Derive a grant solely from an explicit answered confirm bound to a present binding; waiting answers never authorize. */
export function grantFromAnswer(binding: Binding | undefined, result: AskUserResult): ExecutionGrant | undefined {
	if (!binding || result.kind !== "answered" || result.answer !== true) return undefined;
	return { schemaVersion: 1, taskId: binding.taskId, worktreeId: binding.worktreeId, requestId: binding.requestId };
}

/** Validate a persisted grant at the session-file trust boundary. */
export function parseGrant(value: unknown): ExecutionGrant {
	if (value === null || typeof value !== "object") throw new Error("Invalid Harness grant");
	const g = value as Record<string, unknown>;
	if (g.schemaVersion !== 1) throw new Error("Invalid Harness grant version");
	for (const field of ["taskId", "worktreeId", "requestId"])
		if (typeof g[field] !== "string" || !g[field]) throw new Error(`Invalid Harness grant ${field}`);
	// All version-one fields have been validated at the persisted JSON boundary.
	return g as unknown as ExecutionGrant;
}

/** A grant covers a binding only when every identity field matches a non-empty value. */
export function grantCovers(grant: ExecutionGrant, binding: Binding): boolean {
	return (
		grant.taskId !== "" &&
		grant.taskId === binding.taskId &&
		grant.worktreeId !== "" &&
		grant.worktreeId === binding.worktreeId &&
		grant.requestId !== "" &&
		grant.requestId === binding.requestId
	);
}

/** Return the repair reason blocking controlled execution, or undefined when fully authorized. */
export function executionReason(machine: BindingMachine, authorization: Authorization): string | undefined {
	const blocked = executionBlock(machine);
	if (blocked) return blocked.reason;
	const binding = machine.binding;
	if (!binding) return "Harness execution blocked: repair L3 binding first.";
	// A read phase without a frozen selection archive is not body evidence; B-14 must supply both.
	if (!binding.batchId || !binding.archiveHash)
		return "Harness execution blocked: selection archive missing; complete catalog/select/read with a frozen receipt first.";
	switch (authorization.kind) {
		case "granted":
			return grantCovers(authorization.grant, binding)
				? undefined
				: "Harness execution blocked: authorization belongs to another binding; ask the user to confirm again.";
		case "cancelled":
			return `Harness execution blocked: authorization cancelled (${authorization.reason}); explicit user confirmation required.`;
		case "absent":
			return "Harness execution blocked: no explicit user authorization; ask the user to confirm controlled execution first.";
	}
}
