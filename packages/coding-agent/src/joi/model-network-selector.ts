// Select web-configured networks through the native extension UI and session model mutation API.
import type { ExtensionFactory } from "../core/extensions/types.ts";
import type { SettingsManager } from "../core/settings-manager.ts";
import type { ModelNetworkRuntime } from "./model-network-runtime.ts";

/** Bind one runtime's /llm command; remember the last successful selection as the new-session default. */
export function modelNetworkSelector(runtime: ModelNetworkRuntime, settings: SettingsManager): ExtensionFactory {
	let selecting = false;
	return (pi) => {
		pi.registerCommand("llm", {
			description: "Refresh and select web-configured model networks (/web)",
			handler: async (_args, ctx) => {
				if (!ctx.hasUI || (ctx.mode !== "tui" && ctx.mode !== "rpc")) {
					ctx.ui.notify("/llm needs interactive UI. Start joi, or use --model after configuring /web.", "warning");
					return;
				}
				if (selecting || !ctx.isIdle()) {
					ctx.ui.notify("Wait for the current response or model selection to finish, then retry /llm.", "warning");
					return;
				}
				selecting = true;
				try {
					const snapshot = await runtime.refresh();
					const choices = snapshot.networks.flatMap((network) =>
						network.models.map((model) => ({ network, model })),
					);
					if (choices.length === 0) {
						ctx.ui.notify(
							"No model networks configured. Use /web to add a network and models, then retry /llm.",
							"warning",
						);
						return;
					}
					if (!ctx.isIdle()) {
						ctx.ui.notify("The agent is busy. Retry /llm when it is idle.", "warning");
						return;
					}
					const labels = choices.map(
						({ network, model }, index) =>
							`${index + 1}. ${network.name} [${network.provider}; ${network.id}]\n   ${network.baseUrl}\n   ${model.name} (${model.id})`,
					);
					const selected = await ctx.ui.select(
						"Joi model networks\nReloaded from /web. Selection becomes the default for new sessions.",
						labels,
					);
					if (selected === undefined) return;
					const choice = choices[labels.indexOf(selected)];
					if (!choice) return;
					if (!ctx.isIdle()) {
						ctx.ui.notify("The agent became busy. Retry /llm when it is idle.", "warning");
						return;
					}
					const current = await runtime.refresh();
					// A revision identifies the exact endpoint, protocol, model metadata and private credential snapshot.
					if (current.revision !== snapshot.revision) {
						ctx.ui.notify(
							"Model networks changed while selecting. Reopen /llm to review them; use /web to edit.",
							"warning",
						);
						return;
					}
					const model = runtime.resolve(choice.network.id, choice.model.id);
					if (!model || !ctx.isIdle()) {
						ctx.ui.notify(
							"The selected model is no longer available or the agent is busy. Retry /llm or check /web.",
							"warning",
						);
						return;
					}
					if (!(await pi.setModel(model))) {
						ctx.ui.notify(
							"Network authentication is unavailable. Check the credential or environment variable in /web, then retry /llm.",
							"warning",
						);
						return;
					}
					settings.setDefaultModelAndProvider(model.provider, model.id);
					await settings.flush();
					if (settings.drainErrors().length) {
						ctx.ui.notify("Model selected, but the default could not be saved. Retry /llm.", "warning");
						return;
					}
					ctx.ui.notify(
						`Model: ${choice.network.name} / ${model.id} (${choice.network.baseUrl}). Saved as default for new sessions.`,
					);
				} catch {
					ctx.ui.notify(
						"Could not load or select a model network. Check /web and retry /llm; no selection was confirmed.",
						"error",
					);
				} finally {
					selecting = false;
				}
			},
		});
	};
}
