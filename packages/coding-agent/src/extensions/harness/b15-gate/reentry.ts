// Run-window reentry guard: extension resubmission of an admitted prompt is swallowed; user input always passes.
import type { InputEvent, InputEventResult } from "../../../core/extensions/types.ts";

export class ReentryGuard {
	private readonly pending = new Set<string>();

	/** Admit input unless an extension recursively resubmits a prompt already inside the current window. */
	admit(event: InputEvent): InputEventResult | undefined {
		// Only extension resubmission is the recursion vector; interactive and rpc input is never blocked.
		if (event.source === "extension" && this.pending.has(event.text)) return { action: "handled" };
		this.pending.add(event.text);
		return undefined;
	}

	/** Close the run window after settlement so later prompts start fresh. */
	endRun(): void {
		this.pending.clear();
	}
}
