// Adapt Joi network snapshots to Pi's native providers without shell-expanded credentials or ambient auth.
import {
	type Api,
	type AuthResult,
	createProvider,
	type Model,
	type Provider,
	type ProviderStreams,
} from "@earendil-works/pi-ai";
import { anthropicMessagesApi } from "@earendil-works/pi-ai/api/anthropic-messages.lazy";
import { googleGenerativeAIApi } from "@earendil-works/pi-ai/api/google-generative-ai.lazy";
import { openAICompletionsApi } from "@earendil-works/pi-ai/api/openai-completions.lazy";
import { openAIResponsesApi } from "@earendil-works/pi-ai/api/openai-responses.lazy";
import { builtinProviders } from "@earendil-works/pi-ai/providers/all";
import type { ModelRegistry } from "../core/model-registry.ts";
import { modelNetworkHttpFetch } from "./model-network-http.ts";
import {
	loadModelNetworks,
	type ModelNetwork,
	type ModelNetworkView,
	modelNetworksView,
	NETWORK_PROTOCOLS,
	type NetworkModel,
} from "./model-networks.ts";

const adapters: Record<ModelNetwork["api"], () => ProviderStreams> = {
	"openai-completions": openAICompletionsApi,
	"openai-responses": openAIResponsesApi,
	"anthropic-messages": anthropicMessagesApi,
	"google-generative-ai": googleGenerativeAIApi,
};

/** Map network identity to a collision-resistant Pi provider identity. Model IDs remain the vendor's wire IDs. */
export function networkProviderId(networkId: string): string {
	return `joi-network:${networkId}`;
}

/** Generate editable presets from this Pi version's native catalog, without resolving authentication. */
export function modelNetworkPresets(): {
	protocols: readonly ModelNetwork["api"][];
	presets: { provider: string; name: string; baseUrl: string; api: ModelNetwork["api"]; models: NetworkModel[] }[];
} {
	const presets = builtinProviders().flatMap((provider) =>
		NETWORK_PROTOCOLS.flatMap((api) => {
			const models = provider.getModels().filter((model) => model.api === api);
			const baseUrl = models[0]?.baseUrl;
			if (!baseUrl || !provider.auth.apiKey) return [];
			return [
				{
					provider: provider.id,
					name: provider.name,
					baseUrl,
					api,
					models: models.map(
						({ id, name, reasoning, input, contextWindow, maxTokens, cost, compat, thinkingLevelMap }) => ({
							id,
							name,
							reasoning,
							input,
							contextWindow,
							maxTokens,
							cost,
							compat,
							thinkingLevelMap,
						}),
					),
				},
			];
		}),
	);
	return { protocols: NETWORK_PROTOCOLS, presets };
}

/** Own one root's registrations in one agent registry; serialize refreshes and remove only providers this loader owns. */
export class ModelNetworkRuntime {
	private readonly root: string;
	private readonly registry: ModelRegistry;
	private owned = new Map<string, Provider>();
	private pending: Promise<unknown> = Promise.resolve();
	private view: ModelNetworkView | undefined;

	constructor(root: string, registry: ModelRegistry) {
		this.root = root;
		this.registry = registry;
	}

	/** Reload private storage and refresh local Pi availability; never perform a model request or catalog network call. */
	refresh(): Promise<ModelNetworkView> {
		const operation = this.pending.then(async () => {
			const document = loadModelNetworks(this.root);
			const providers = document.networks.map(createNetworkProvider);
			const registered = new Set(this.registry.getRegisteredProviderIds());
			for (const [id, provider] of this.owned) {
				if (
					this.registry.getRegisteredNativeProvider(id) !== provider ||
					this.registry.getProvider(id) !== provider
				)
					throw new Error("A Joi network registration changed owner; refresh refused");
			}
			for (const provider of providers) {
				if ((registered.has(provider.id) || this.registry.getProvider(provider.id)) && !this.owned.has(provider.id))
					throw new Error("A Joi network provider identity is already registered");
			}
			const next = new Map(providers.map((provider) => [provider.id, provider]));
			this.view = undefined;
			for (const id of this.owned.keys()) if (!next.has(id)) this.registry.unregisterProvider(id);
			for (const provider of providers) this.registry.registerProvider(provider);
			this.owned = next;
			// Native registration schedules full refreshes; a final full pass settles their shared availability snapshot.
			const refreshed = await this.registry.refresh({ allowNetwork: false });
			if (refreshed.aborted || [...refreshed.errors.keys()].some((id) => next.has(id)))
				throw new Error("Joi network availability refresh failed");
			if (providers.some((provider) => this.registry.getProvider(provider.id) !== provider))
				throw new Error("A Joi network conflicts with another Pi model configuration");
			this.view = modelNetworksView(this.root, document);
			return this.view;
		});
		this.pending = operation.catch(() => {});
		return operation;
	}

	/** Resolve an exact network/model pair after an awaited refresh; never fuzzy-match across networks. */
	resolve(networkId: string, modelId: string): Model<Api> | undefined {
		const id = networkProviderId(networkId);
		if (
			!this.view ||
			!this.owned.has(id) ||
			this.registry.getRegisteredNativeProvider(id) !== this.owned.get(id) ||
			this.registry.getProvider(id) !== this.owned.get(id)
		)
			return undefined;
		return this.registry.find(id, modelId);
	}

	/** Return the last successfully registered public snapshot, aligned with resolve(), for a CLI selector. */
	read(): ModelNetworkView | undefined {
		return this.view;
	}
}

function createNetworkProvider(network: ModelNetwork): Provider {
	const id = networkProviderId(network.id);
	const models: Model<Api>[] = network.models.map((model) => ({
		...model,
		provider: id,
		api: network.api,
		baseUrl: network.baseUrl,
		cost: model.cost ?? { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
	}));
	const adapter = adapters[network.api]();
	const fetch = modelNetworkHttpFetch(network.baseUrl);
	const api =
		network.api === "anthropic-messages" && (network.auth.kind === "api-key" || network.auth.kind === "env")
			? withAnthropicAuthFallback(adapter, network.baseUrl)
			: adapter;
	const requestModel = (model: Model<Api>): Model<Api> => {
		const current = models.find((entry) => entry.id === model.id);
		// A cancelled selector can leave the session holding a model from an older endpoint or protocol.
		// Never send refreshed credentials using that stale route or a removed model.
		if (!current || model.baseUrl !== current.baseUrl || model.api !== current.api)
			throw new Error("Selected network model changed. Use /llm to select it again, or /web to edit it.");
		return current;
	};
	return createProvider({
		id,
		name: network.name,
		baseUrl: network.baseUrl,
		models,
		api: {
			stream: (model, context, options) =>
				api.stream(requestModel(model), context, { ...options, fetch: options?.fetch ?? fetch }),
			streamSimple: (model, context, options) =>
				api.streamSimple(requestModel(model), context, { ...options, fetch: options?.fetch ?? fetch }),
		},
		auth: {
			apiKey: {
				name: "Joi network authentication",
				resolve: async ({ ctx, signal }): Promise<AuthResult | undefined> => {
					signal.throwIfAborted();
					const auth = network.auth;
					if (auth.kind === "none") {
						// OpenAI's SDK requires a nonempty key; null suppresses its Authorization header on the wire.
						return {
							auth: { apiKey: "joi-keyless", headers: { Authorization: null } },
							source: "keyless local network",
						};
					}
					if (auth.kind === "header") {
						return {
							auth: {
								apiKey: "joi-header-auth",
								headers: { authorization: null, "x-api-key": null, [auth.name.toLowerCase()]: auth.secret! },
							},
							source: "Joi network header",
						};
					}
					const key = auth.kind === "env" ? await ctx.env(auth.variable) : auth.secret;
					signal.throwIfAborted();
					return key ? { auth: { apiKey: key }, source: "Joi network credential" } : undefined;
				},
			},
		},
	});
}

// Anthropic-compatible gateways may accept the same key only as a Bearer token.
// Learn the working header for this provider instance, not for other networks or changed credentials.
function withAnthropicAuthFallback(api: ProviderStreams, baseUrl: string): ProviderStreams {
	let bearerKey: string | undefined;
	const origin = new URL(baseUrl).origin;
	function adaptFetch(fetch: typeof globalThis.fetch = globalThis.fetch): typeof globalThis.fetch {
		return async (input, init) => {
			// The Anthropic SDK supplies a URL and a replayable JSON body. Do not replay arbitrary streams.
			if (input instanceof Request || typeof init?.body !== "string" || new URL(input).origin !== origin)
				return fetch(input, init);
			const headers = new Headers(init.headers);
			const key = headers.get("x-api-key");
			if (!key || headers.has("authorization")) return fetch(input, init);
			const bearer = () => {
				headers.delete("x-api-key");
				return fetch(input, {
					...init,
					headers: { ...Object.fromEntries(headers), Authorization: `Bearer ${key}` },
				});
			};
			if (bearerKey === key) return bearer();
			const response = await fetch(input, init);
			if (response.status !== 401 || response.redirected || init.signal?.aborted) return response;
			await response.body?.cancel();
			const alternate = await bearer();
			if (alternate.ok) bearerKey = key;
			return alternate;
		};
	}
	return {
		stream: (model, context, options) =>
			api.stream(model, context, { ...options, fetch: adaptFetch(options?.fetch) }),
		streamSimple: (model, context, options) =>
			api.streamSimple(model, context, { ...options, fetch: adaptFetch(options?.fetch) }),
	};
}
