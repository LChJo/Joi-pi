// Fixture-only transcript and detail actions for the complete CLI PTY probe.
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { details, fixture, mount } from "./widget.ts";

/** Mount the widget and provide bounded transcript input without a provider call. */
export default function extension(pi: ExtensionAPI): void {
	pi.on("session_start", (_event, ctx) => {
		if (ctx.mode === "tui") mount(ctx.ui, fixture);
	});
	pi.registerCommand("b06-seed", {
		description: "Append fixture transcript without inference",
		handler: async () => {
			for (let i = 0; i < 45; i++) {
				pi.sendMessage({ customType: "b06-fixture", content: `B06 transcript ${String(i).padStart(2, "0")}\nfixture body line A\nfixture body line B`, display: true });
			}
		},
	});
	pi.registerShortcut("alt+j", {
		description: "Open B06 fixture details preserving the editor draft",
		handler: async (ctx) => {
			if (ctx.mode !== "tui") return;
			const result = await details(ctx.ui, fixture);
			mount(ctx.ui, result === "cancelled"
				? { ...fixture, outcome: { kind: "cancelled", message: "user cancelled; not archived (fixture)" } }
				: fixture);
		},
	});
}
