// This offline fixture drives the production CLI through Pi's extension and faux-provider APIs.
import { fauxAssistantMessage, fauxToolCall, registerFauxProvider } from "@earendil-works/pi-ai/compat";
import type { ExtensionAPI } from "../../../src/core/extensions/types.ts";

export default function fauxExtension(pi: ExtensionAPI): void {
	const faux = registerFauxProvider({ models: [{ id: "faux-1", reasoning: true }] });
	pi.registerFlag("joi-fixture", { type: "string", description: "Offline verification marker" });
	pi.registerProvider("faux", {
		baseUrl: "http://127.0.0.1:0",
		api: faux.api,
		apiKey: "faux-key",
		models: faux.models.map((model) => ({
			id: model.id,
			name: model.name,
			reasoning: model.reasoning,
			input: model.input,
			cost: model.cost,
			contextWindow: model.contextWindow,
			maxTokens: model.maxTokens,
		})),
	});
	faux.setResponses([
		fauxAssistantMessage(fauxToolCall("write", { path: "joi-native.txt", content: "native-cli-tool" }), {
			stopReason: "toolUse",
		}),
		fauxAssistantMessage(fauxToolCall("read", { path: "joi-native.txt" }), { stopReason: "toolUse" }),
		() => fauxAssistantMessage(`level:${pi.getThinkingLevel()};flag:${pi.getFlag("joi-fixture")}`),
	]);
	pi.on("session_start", () => {
		pi.appendEntry("joi-fixture-start", { thinking: pi.getThinkingLevel() });
	});
	pi.on("session_shutdown", () => {
		faux.unregister();
	});
}
