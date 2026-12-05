// Fault-injection extensions for the B-05 PoC: runaway continuation, input reentry, external abort watcher.

import type { BoundaryResult, ExtensionFactory } from "../../packages/coding-agent/src/core/extensions/types.ts";
import type { Trace } from "./trace.ts";

/** Request continuation at both boundaries forever; never terminates on its own. */
export function createRunawayExtension(trace: Trace): ExtensionFactory {
	return (pi) => {
		const request = (boundary: "turn_end" | "agent_before_settle"): BoundaryResult => {
			trace.counters.runawayContinues++;
			trace.record({ kind: "runaway_continue", boundary });
			return {
				entries: [{ type: "custom_message", customType: "runaway", content: "loop again", display: false }],
				continue: true,
			};
		};
		pi.on("turn_end", () => request("turn_end"));
		pi.on("agent_before_settle", () => request("agent_before_settle"));
	};
}

/** Resubmit the same input through pi.sendUserMessage up to `limit` nested times. */
export function createReentryExtension(trace: Trace, limit: number): ExtensionFactory {
	return (pi) => {
		let attempts = 0;
		pi.on("input", (event) => {
			if (attempts >= limit) return undefined;
			attempts++;
			trace.counters.reentryAttempts++;
			trace.record({ kind: "reentry_attempt", text: event.text, depth: attempts });
			pi.sendUserMessage(event.text);
			return undefined;
		});
	};
}

/** Abort the run from turn_end after `stopAfterTurns` turns; an external circuit breaker. */
export function createAbortWatcher(trace: Trace, stopAfterTurns: number): ExtensionFactory {
	return (pi) => {
		let turns = 0;
		pi.on("turn_end", (_event, ctx) => {
			turns++;
			if (turns === stopAfterTurns) {
				trace.record({ kind: "watcher_abort", turnEnds: turns });
				ctx.abort();
			}
		});
	};
}