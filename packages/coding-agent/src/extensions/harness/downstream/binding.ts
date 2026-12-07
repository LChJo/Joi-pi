// Own versioned session bindings, explicit phase transitions and serialized Harness operations.
export const phases = [
	"unbound",
	"catalog",
	"selected",
	"read",
	"executing",
	"sync",
	"ended",
	"waiting",
	"failed",
	"paused",
] as const;
export type Phase = (typeof phases)[number];
export interface Binding {
	schemaVersion: 1;
	piSessionId: string;
	branchLeafId: string | null;
	worktreeId: string;
	taskId: string;
	batchId: string | null;
	archiveHash: string | null;
	stateVersion: number;
	requestId: string;
}
export const transitions: Record<Phase, readonly Phase[]> = {
	unbound: ["catalog", "waiting", "failed", "paused"],
	catalog: ["selected", "waiting", "failed", "paused"],
	selected: ["read", "waiting", "failed", "paused"],
	read: ["executing", "waiting", "failed", "paused"],
	executing: ["sync", "waiting", "failed", "paused"],
	sync: ["ended", "waiting", "failed", "paused"],
	ended: ["unbound"],
	waiting: ["unbound", "paused", "failed"],
	failed: ["unbound", "paused"],
	paused: ["unbound"],
};

/** Serialize operations and reject undeclared business transitions. */
export class BindingMachine {
	phase: Phase;
	binding: Binding | undefined;
	private tail: Promise<unknown> = Promise.resolve();

	constructor(phase: Phase = "unbound") {
		this.phase = phase;
	}

	move(next: Phase): void {
		if (!transitions[this.phase].includes(next))
			throw new Error(`Illegal Harness transition ${this.phase} -> ${next}`);
		this.phase = next;
	}

	enqueue<T>(operation: () => Promise<T>): Promise<T> {
		const result = this.tail.then(operation);
		this.tail = result.catch(() => {});
		return result;
	}
}

/** Validate persisted custom-entry data at the session-file trust boundary. */
export function parseBinding(value: unknown): Binding {
	if (value === null || typeof value !== "object") throw new Error("Invalid Harness binding");
	const b = value as Record<string, unknown>;
	if (b.schemaVersion !== 1 || !Number.isSafeInteger(b.stateVersion) || (b.stateVersion as number) < 1)
		throw new Error("Invalid Harness binding version");
	for (const field of ["piSessionId", "worktreeId", "taskId", "requestId"])
		if (typeof b[field] !== "string" || !b[field]) throw new Error(`Invalid Harness ${field}`);
	for (const field of ["branchLeafId", "batchId", "archiveHash"])
		if (b[field] !== null && typeof b[field] !== "string") throw new Error(`Invalid Harness ${field}`);
	// All version-one fields have been validated at the persisted JSON boundary.
	return b as unknown as Binding;
}

/** Block execution until both a binding and read-phase evidence exist. */
export function executionBlock(machine: BindingMachine): { block: true; reason: string } | undefined {
	if (!machine.binding || (machine.phase !== "read" && machine.phase !== "executing"))
		return {
			block: true,
			reason: "Harness execution blocked: repair L3 binding and complete catalog/select/read first.",
		};
	return undefined;
}
