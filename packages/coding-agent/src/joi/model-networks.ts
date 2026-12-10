// Persist model networks as one private, versioned transaction; expose credential-blind browser views.
import { randomUUID } from "node:crypto";
import { closeSync, fsyncSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import lockfile from "proper-lockfile";
import { type Static, Type } from "typebox";
import { Compile } from "typebox/compile";
import { ModelCostSchema, ProviderCompatSchema, ThinkingLevelMapSchema } from "../core/pi-ai-schemas.ts";
import { rootIdentity } from "./service.ts";
import { WebError } from "./settings.ts";

export const NETWORK_PROTOCOLS = [
	"openai-completions",
	"openai-responses",
	"anthropic-messages",
	"google-generative-ai",
] as const;

const text = Type.String({ minLength: 1, maxLength: 240, pattern: "^(?=.*\\S)[^\\u0000-\\u001f\\u007f]+$" });
const secret = Type.Optional(Type.String({ minLength: 1, maxLength: 8192, pattern: "^[^\\u0000-\\u001f\\u007f]+$" }));
const AuthSchema = Type.Union([
	Type.Object({ kind: Type.Literal("api-key"), secret }, { additionalProperties: false }),
	Type.Object({ kind: Type.Literal("header"), name: text, secret }, { additionalProperties: false }),
	Type.Object(
		{ kind: Type.Literal("env"), variable: Type.String({ pattern: "^[A-Za-z_][A-Za-z0-9_]{0,127}$" }) },
		{ additionalProperties: false },
	),
	Type.Object({ kind: Type.Literal("none") }, { additionalProperties: false }),
]);
const ModelSchema = Type.Object(
	{
		id: text,
		name: text,
		reasoning: Type.Boolean(),
		input: Type.Array(Type.Union([Type.Literal("text"), Type.Literal("image")]), {
			minItems: 1,
			maxItems: 2,
			uniqueItems: true,
		}),
		contextWindow: Type.Integer({ minimum: 1, maximum: 10000000 }),
		maxTokens: Type.Integer({ minimum: 1, maximum: 10000000 }),
		cost: Type.Optional(ModelCostSchema),
		compat: Type.Optional(ProviderCompatSchema),
		thinkingLevelMap: Type.Optional(ThinkingLevelMapSchema),
	},
	{ additionalProperties: false },
);
const ConnectionSchema = Type.Object(
	{
		id: Type.String({ pattern: "^[a-z0-9][a-z0-9-]{0,63}$" }),
		baseUrl: Type.String({ minLength: 1, maxLength: 2048 }),
		api: Type.Enum(NETWORK_PROTOCOLS),
		auth: AuthSchema,
	},
	{ additionalProperties: false },
);
const NetworkSchema = Type.Object(
	{
		...ConnectionSchema.properties,
		name: text,
		// Provider is descriptive; protocol and endpoint decide execution, including custom providers.
		provider: text,
		models: Type.Array(ModelSchema, { minItems: 1, maxItems: 128 }),
	},
	{ additionalProperties: false },
);
const DefaultSchema = Type.Object(
	{
		networkId: Type.String({ pattern: "^[a-z0-9][a-z0-9-]{0,63}$" }),
		modelId: text,
	},
	{ additionalProperties: false },
);
const DocumentSchema = Type.Object(
	{
		version: Type.Literal(1),
		revision: Type.String({ pattern: "^(initial|[a-f0-9-]{36})$" }),
		networks: Type.Array(NetworkSchema, { maxItems: 64 }),
		default: Type.Optional(DefaultSchema),
	},
	{ additionalProperties: false },
);
const UpdateSchema = Type.Object(
	{
		...DocumentSchema.properties,
		rootId: Type.String(),
	},
	{ additionalProperties: false },
);
const documentValidator = Compile(DocumentSchema);
const updateValidator = Compile(UpdateSchema);
const connectionValidator = Compile(ConnectionSchema);

export type NetworkModel = Static<typeof ModelSchema>;
export type ModelNetwork = Static<typeof NetworkSchema>;
export type ModelNetworkConnection = Static<typeof ConnectionSchema>;
export type ModelNetworkDocument = Static<typeof DocumentSchema>;
export type ModelNetworkDefault = Static<typeof DefaultSchema>;
export type PublicNetworkAuth =
	| { kind: "api-key"; secretConfigured: boolean }
	| { kind: "header"; name: string; secretConfigured: boolean }
	| { kind: "env"; variable: string }
	| { kind: "none" };
export interface ModelNetworkView {
	version: 1;
	rootId: string;
	revision: string;
	networks: (Omit<ModelNetwork, "auth"> & { auth: PublicNetworkAuth })[];
	default?: ModelNetworkDefault;
}

/** Return the private file path within the active agent root. */
export function modelNetworksPath(root: string): string {
	return join(root, "joi-model-networks.json");
}

/** Load a validated private snapshot for agent integration; never send this document to a browser. */
export function loadModelNetworks(root: string): ModelNetworkDocument {
	try {
		let bytes: string;
		try {
			bytes = readFileSync(modelNetworksPath(root), "utf8");
		} catch (error) {
			if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT")
				return { version: 1, revision: "initial", networks: [] };
			throw error;
		}
		const value: unknown = JSON.parse(bytes);
		if (!documentValidator.Check(value)) throw new Error("Invalid document");
		validateNetworks(value.networks);
		validateDefault(value.networks, value.default);
		for (const { auth } of value.networks) {
			if ((auth.kind === "api-key" || auth.kind === "header") && !auth.secret) throw new Error("Missing secret");
		}
		return value;
	} catch {
		throw new WebError(500, "Model network storage is invalid or unreadable; reload was refused");
	}
}

/** Read only public configuration and masked credential state. */
export function readModelNetworks(root: string): ModelNetworkView {
	return modelNetworksView(root, loadModelNetworks(root));
}

/** Replace the network list under a cross-process lock and confirm exact bytes before reporting success. */
export async function saveModelNetworks(root: string, input: unknown): Promise<ModelNetworkView> {
	// HTTP input is a trust boundary. Validator diagnostics and input values must never reach errors.
	if (!updateValidator.Check(input) || input.rootId !== rootIdentity(root))
		throw new WebError(400, "Expected model networks, version, root identity and revision");
	validateNetworks(input.networks);
	validateDefault(input.networks, input.default);
	const path = modelNetworksPath(root);
	let release: (() => Promise<void>) | undefined;
	let temporary: string | undefined;
	try {
		release = await lockfile.lock(root, {
			lockfilePath: `${path}.lock`,
			retries: { retries: 20, minTimeout: 25, maxTimeout: 25, factor: 1 },
		});
		const current = loadModelNetworks(root);
		if (current.revision !== input.revision) throw new WebError(409, "Model networks changed; reload before saving");
		const networks = input.networks.map((network): ModelNetwork => {
			const auth = network.auth;
			if (auth.kind !== "api-key" && auth.kind !== "header") return network;
			const previous = current.networks.find(({ id }) => id === network.id)?.auth;
			const retained = previous?.kind === auth.kind ? previous.secret : undefined;
			const value = auth.secret ?? retained;
			if (!value) throw new WebError(400, "A new credential is required for this authentication method");
			return { ...network, auth: { ...auth, secret: value } };
		});
		const next: ModelNetworkDocument = {
			version: 1,
			revision: randomUUID(),
			networks,
			...(input.default ? { default: input.default } : {}),
		};
		const bytes = `${JSON.stringify(next, null, 2)}\n`;
		temporary = join(root, `.joi-model-networks-${randomUUID()}.tmp`);
		const fd = openSync(temporary, "wx", 0o600);
		try {
			writeFileSync(fd, bytes, "utf8");
			fsyncSync(fd);
		} finally {
			closeSync(fd);
		}
		renameSync(temporary, path);
		temporary = undefined;
		if (readFileSync(path, "utf8") !== bytes) throw new WebError(409, "Model networks changed during read-back");
		return modelNetworksView(root, next);
	} catch (error) {
		if (error instanceof WebError) throw error;
		throw new WebError(500, "Model network save failed; storage was not confirmed saved");
	} finally {
		if (temporary) rmSync(temporary, { force: true });
		if (release) await release();
	}
}

function validateNetworks(networks: ModelNetwork[]): void {
	const ids = new Set<string>();
	for (const network of networks) {
		if (ids.has(network.id)) throw new WebError(400, "Network identifiers must be unique");
		ids.add(network.id);
		validateNetworkConnection(network);
		const models = new Set<string>();
		for (const model of network.models) {
			if (models.has(model.id) || model.id !== model.id.trim() || model.maxTokens > model.contextWindow)
				throw new WebError(400, "Models need unique identifiers and output limits within their context window");
			models.add(model.id);
		}
	}
}

/** Keep the saved startup default inside the same transaction as the list it must point into. */
function validateDefault(networks: ModelNetwork[], selection: ModelNetworkDefault | undefined): void {
	if (!selection) return;
	const resolved = networks.some(
		(network) => network.id === selection.networkId && network.models.some((model) => model.id === selection.modelId),
	);
	if (!resolved) throw new WebError(400, "The default model must name a saved network and model");
}

/** Validate a draft connection before using it for a metadata-only request. */
export function parseModelNetworkConnection(input: unknown): ModelNetworkConnection {
	if (!connectionValidator.Check(input)) throw new WebError(400, "Expected a model network connection");
	validateNetworkConnection(input);
	return input;
}

function validateNetworkConnection(network: ModelNetworkConnection): void {
	let url: URL;
	try {
		url = new URL(network.baseUrl);
	} catch {
		throw new WebError(400, "Expected an absolute HTTP or HTTPS endpoint");
	}
	if (
		!["http:", "https:"].includes(url.protocol) ||
		url.username ||
		url.password ||
		url.search ||
		url.hash ||
		/[\s\u0000-\u001f]/.test(network.baseUrl)
	)
		throw new WebError(400, "Endpoint must use HTTP or HTTPS without credentials, query or fragment");
	if (
		network.auth.kind === "header" &&
		(!/^[A-Za-z0-9-]+$/.test(network.auth.name) ||
			["host", "cookie", "content-length", "connection", "transfer-encoding"].includes(
				network.auth.name.toLowerCase(),
			))
	)
		throw new WebError(400, "Invalid authentication header name");
	if (
		network.auth.kind === "none" &&
		(!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) || !network.api.startsWith("openai-"))
	)
		throw new WebError(400, "Keyless authentication requires a loopback OpenAI-compatible endpoint");
	if (network.auth.kind === "header" && network.api === "google-generative-ai")
		throw new WebError(400, "Google protocol requires API key or environment authentication");
}

/** Project a private snapshot into its credential-blind public view without re-reading a newer revision. */
export function modelNetworksView(root: string, document: ModelNetworkDocument): ModelNetworkView {
	return {
		version: 1,
		rootId: rootIdentity(root),
		revision: document.revision,
		...(document.default ? { default: document.default } : {}),
		networks: document.networks.map(({ auth, ...network }) => {
			let masked: PublicNetworkAuth;
			switch (auth.kind) {
				case "api-key":
					masked = { kind: auth.kind, secretConfigured: Boolean(auth.secret) };
					break;
				case "header":
					masked = { kind: auth.kind, name: auth.name, secretConfigured: Boolean(auth.secret) };
					break;
				case "env":
					masked = { kind: auth.kind, variable: auth.variable };
					break;
				case "none":
					masked = { kind: auth.kind };
					break;
			}
			return { ...network, auth: masked };
		}),
	};
}
