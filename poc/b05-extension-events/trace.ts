// Trace recorder for the B-05 PoC: ordered event records plus the counters the ticket asks for.

/** One observed event in the PoC run, tagged by kind. */
export type TraceRecord =
	| { seq: number; kind: "input"; text: string; source: string; action: "continue" | "reentry-blocked" }
	| { seq: number; kind: "reentry_attempt"; text: string; depth: number }
	| { seq: number; kind: "context"; injected: boolean; messageCount: number }
	| { seq: number; kind: "before_provider_request"; payloadBytes: number; catalogPresent: boolean }
	| { seq: number; kind: "tool_call"; tool: string; toolCallId: string; decision: "allow" | "block"; reason?: string }
	| { seq: number; kind: "tool_result"; tool: string; toolCallId: string; isError: boolean }
	| { seq: number; kind: "phase"; phase: string; detail: string }
	| {
			seq: number;
			kind: "turn_end";
			turnIndex: number;
			outcome: string;
			incomingContinue: boolean;
			resultContinue: boolean | undefined;
			grantsUsed: number;
			budget: number;
	  }
	| {
			seq: number;
			kind: "agent_before_settle";
			outcome: string;
			incomingContinue: boolean;
			resultContinue: boolean | undefined;
			grantsUsed: number;
			budget: number;
	  }
	| { seq: number; kind: "runaway_continue"; boundary: "turn_end" | "agent_before_settle" }
	| { seq: number; kind: "watcher_abort"; turnEnds: number }
	| { seq: number; kind: "agent_settled"; aborted: boolean };

/** Aggregated counters over the trace; continueGrants counts every granted continuation. */
export interface TraceCounters {
	inputs: number;
	reentryBlocked: number;
	reentryAttempts: number;
	contextInjections: number;
	providerRequests: number;
	toolCalls: number;
	toolBlocks: number;
	turnEnds: number;
	settleBoundaries: number;
	continueGrants: number;
	continueOverrides: number;
	fileWrites: number;
	runawayContinues: number;
}

export interface Trace {
	records: TraceRecord[];
	counters: TraceCounters;
	record(record: Omit<TraceRecord, "seq">): void;
	jsonl(): string;
}

/** Create an empty trace; seq is assigned in record order. */
export function createTrace(): Trace {
	const records: TraceRecord[] = [];
	const counters: TraceCounters = {
		inputs: 0,
		reentryBlocked: 0,
		reentryAttempts: 0,
		contextInjections: 0,
		providerRequests: 0,
		toolCalls: 0,
		toolBlocks: 0,
		turnEnds: 0,
		settleBoundaries: 0,
		continueGrants: 0,
		continueOverrides: 0,
		fileWrites: 0,
		runawayContinues: 0,
	};
	return {
		records,
		counters,
		record(record) {
			// Spreading a discriminated union plus seq loses the tag correlation; TS cannot re-narrow it.
			records.push({ ...record, seq: records.length } as TraceRecord);
		},
		jsonl() {
			return records.map((record) => JSON.stringify(record)).join("\n") + "\n";
		},
	};
}