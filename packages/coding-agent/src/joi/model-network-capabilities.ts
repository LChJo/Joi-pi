// Discover model capabilities and protocol support without sending valid inference requests.
import { modelNetworkHttpFetch } from "./model-network-http.ts";
import { loadModelNetworks, type ModelNetworkConnection, parseModelNetworkConnection } from "./model-networks.ts";
import { WebError } from "./settings.ts";

export interface ModelCapabilities {
	reasoning?: boolean;
	image?: boolean;
}

type Protocol = ModelNetworkConnection["api"];

/** Prefer Responses when several protocols are detected; distinguish fallback from positive evidence. */
export async function discoverModelProtocol(
	root: string,
	input: unknown,
): Promise<{ api: Protocol; detected: boolean }> {
	const request = record(input);
	const connection = parseModelNetworkConnection(request?.connection);
	const document = loadModelNetworks(root);
	if (request?.revision !== document.revision) throw new WebError(409, "Model networks changed; reload first");
	const saved = document.networks.find(
		(network) =>
			network.id === connection.id && network.baseUrl === connection.baseUrl && network.api === connection.api,
	);
	const protocols: Protocol[] = [
		"openai-responses",
		"openai-completions",
		"anthropic-messages",
		"google-generative-ai",
	];
	const signal = AbortSignal.timeout(4000);
	const results = await Promise.all(
		protocols.map(async (api) => {
			if (connection.auth.kind === "none" && !api.startsWith("openai-")) return false;
			if (connection.auth.kind === "header" && api === "google-generative-ai") return false;
			try {
				const headers = authenticationHeaders({ ...connection, api }, saved);
				if (!headers) return false;
				if (api === "anthropic-messages") headers.set("anthropic-version", "2023-06-01");
				const base = connection.baseUrl.replace(/\/+$/, "");
				const path =
					api === "openai-responses"
						? "/responses"
						: api === "openai-completions"
							? "/chat/completions"
							: api === "anthropic-messages"
								? "/v1/messages"
								: "/models";
				const probe = modelNetworkHttpFetch(connection.baseUrl) ?? fetch;
				const options: RequestInit = { headers, redirect: "error", signal };
				if (api !== "google-generative-ai") {
					headers.set("Content-Type", "application/json");
					options.method = "POST";
					// Omit both the model and input; a validation error can identify the route without generating tokens.
					options.body = "{}";
				}
				let response = await probe(base + path, options);
				const key = headers.get("x-api-key");
				if (response.status === 401 && api === "anthropic-messages" && connection.auth.kind !== "header" && key) {
					await response.body?.cancel();
					headers.delete("x-api-key");
					headers.set("Authorization", `Bearer ${key}`);
					response = await probe(base + path, options);
				}
				if (api === "google-generative-ai" && response.ok) {
					const models = record(await readMetadata(response))?.models;
					return (
						Array.isArray(models) &&
						models.some((model) => {
							const methods = record(model)?.supportedGenerationMethods;
							return Array.isArray(methods) && methods.includes("generateContent");
						})
					);
				}
				if (api !== "google-generative-ai" && [400, 422].includes(response.status)) {
					return isProtocolValidationError(await readMetadata(response), api);
				}
				await response.body?.cancel();
				return false;
			} catch {
				return false;
			}
		}),
	);
	const api = protocols.find((_, index) => results[index]);
	return { api: api ?? "openai-responses", detected: api !== undefined };
}

function isProtocolValidationError(value: unknown, api: Protocol): boolean {
	const document = record(value);
	const fields = api === "openai-responses" ? /\b(model|input)\b/ : /\b(model|messages|max_tokens)\b/;
	// Some compatible servers use FastAPI's structured missing-field response instead of an SDK error.
	if (Array.isArray(document?.detail)) {
		return document.detail.some((entry) => {
			const detail = record(entry);
			return (
				(detail?.type === "missing" || detail?.type === "value_error.missing") &&
				Array.isArray(detail.loc) &&
				detail.loc.some((part) => typeof part === "string" && fields.test(part))
			);
		});
	}
	const error = record(document?.error);
	if (!error || typeof error.message !== "string") return false;
	// Do not mistake a generic gateway 400, an authentication error or an unsupported route for support.
	const message = error.message.toLowerCase();
	if (!/\b(required|missing|must (?:be|provide|specify)|not provided)\b/.test(message)) return false;
	return fields.test(message) || (typeof error.param === "string" && fields.test(error.param));
}

/** Query only the draft's model-list endpoint; missing metadata is unknown, not false. */
export async function discoverModelCapabilities(root: string, input: unknown): Promise<ModelCapabilities> {
	const request = record(input);
	if (!request || typeof request.modelId !== "string" || !request.modelId || request.modelId.length > 240)
		throw new WebError(400, "Expected a model ID and network connection");
	const connection = parseModelNetworkConnection(request.connection);
	const document = loadModelNetworks(root);
	if (request.revision !== document.revision) throw new WebError(409, "Model networks changed; reload first");
	const saved = document.networks.find(
		(network) =>
			network.id === connection.id && network.baseUrl === connection.baseUrl && network.api === connection.api,
	);
	const url = connection.baseUrl.replace(/\/+$/, "");
	const path = connection.api === "anthropic-messages" && !url.endsWith("/v1") ? "/v1/models" : "/models";
	const fetchModels = modelNetworkHttpFetch(connection.baseUrl) ?? fetch;
	try {
		const headers = authenticationHeaders(connection, saved);
		if (!headers) return {};
		const signal = AbortSignal.timeout(4000);
		const options = {
			headers,
			redirect: "error" as const,
			signal,
		};
		let response = await fetchModels(`${url}${path}`, options);
		const key = headers.get("x-api-key");
		if (
			response.status === 401 &&
			connection.api === "anthropic-messages" &&
			connection.auth.kind !== "header" &&
			key
		) {
			await response.body?.cancel();
			headers.delete("x-api-key");
			headers.set("Authorization", `Bearer ${key}`);
			response = await fetchModels(`${url}${path}`, options);
		}
		if (!response.ok) {
			await response.body?.cancel();
			return {};
		}
		return readCapabilities(await readMetadata(response), request.modelId);
	} catch {
		return {};
	}
}

function authenticationHeaders(
	connection: ModelNetworkConnection,
	saved?: ModelNetworkConnection,
): Headers | undefined {
	const { auth, api } = connection;
	const headers = new Headers({ Accept: "application/json" });
	if (auth.kind === "none") return headers;
	if (auth.kind === "header") {
		const retained = saved?.auth.kind === "header" && saved.auth.name === auth.name ? saved.auth.secret : undefined;
		const secret = auth.secret ?? retained;
		if (!secret) return undefined;
		headers.set(auth.name, secret);
		if (api === "anthropic-messages") headers.set("anthropic-version", "2023-06-01");
		return headers;
	}
	// A retained secret or environment variable is never sent to a newly edited endpoint.
	const key =
		auth.kind === "env"
			? saved?.auth.kind === "env" && saved.auth.variable === auth.variable
				? process.env[auth.variable]
				: undefined
			: (auth.secret ?? (saved?.auth.kind === "api-key" ? saved.auth.secret : undefined));
	if (!key) return undefined;
	if (api === "anthropic-messages") {
		headers.set("x-api-key", key);
		headers.set("anthropic-version", "2023-06-01");
	} else if (api === "google-generative-ai") headers.set("x-goog-api-key", key);
	else headers.set("Authorization", `Bearer ${key}`);
	return headers;
}

async function readMetadata(response: Response): Promise<unknown> {
	const reader = response.body?.getReader();
	if (!reader) return undefined;
	const decoder = new TextDecoder();
	let bytes = 0;
	let text = "";
	try {
		while (true) {
			const chunk = await reader.read();
			if (chunk.done) break;
			bytes += chunk.value.byteLength;
			if (bytes > 2 * 1024 * 1024) {
				await reader.cancel();
				return undefined;
			}
			text += decoder.decode(chunk.value, { stream: true });
		}
		return JSON.parse(text + decoder.decode());
	} finally {
		reader.releaseLock();
	}
}

// Provider responses are untrusted JSON, including all optional capability fields.
function record(value: unknown): Record<string, unknown> | undefined {
	return value !== null && typeof value === "object" && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: undefined;
}

function readCapabilities(value: unknown, id: string): ModelCapabilities {
	const document = record(value);
	const models = document?.data ?? document?.models;
	if (!Array.isArray(models)) return {};
	const model = models.map(record).find((entry) => entry?.id === id || entry?.name === `models/${id}`);
	if (!model) return {};
	const capabilities = record(model.capabilities);
	const reasoning = [
		model.reasoning,
		model.supports_reasoning,
		model.thinking,
		capabilities?.reasoning,
		record(capabilities?.reasoning)?.supported,
	].find((entry): entry is boolean => typeof entry === "boolean");
	const modalities = [
		model.input_modalities,
		record(model.architecture)?.input_modalities,
		record(model.modalities)?.input,
		model.input,
	].find(
		(entry): entry is string[] =>
			Array.isArray(entry) && entry.length > 0 && entry.every((item) => typeof item === "string"),
	);
	const image = [
		model.supports_image,
		model.supports_image_input,
		capabilities?.vision,
		record(capabilities?.vision)?.supported,
	].find((entry): entry is boolean => typeof entry === "boolean");
	const parameters = model.supported_parameters;
	return {
		reasoning:
			reasoning ??
			(Array.isArray(parameters) && (parameters.includes("reasoning") || parameters.includes("reasoning_effort"))
				? true
				: undefined),
		image: image ?? modalities?.some((entry) => entry === "image" || entry.startsWith("image/")),
	};
}
