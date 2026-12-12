import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { join, resolve } from "node:path";
import * as completions from "@earendil-works/pi-ai/api/openai-completions.lazy";
import { fauxAssistantMessage, fauxProvider } from "@earendil-works/pi-ai/providers/faux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getPackageDir } from "../../src/config.ts";
import { AuthStorage } from "../../src/core/auth-storage.ts";
import { ModelRegistry } from "../../src/core/model-registry.ts";
import { findInitialModel } from "../../src/core/model-resolver.ts";
import { ModelRuntime } from "../../src/core/model-runtime.ts";
import { ModelNetworkRuntime, modelNetworkPresets, networkProviderId } from "../../src/joi/model-network-runtime.ts";
import {
	type ModelNetwork,
	modelNetworksPath,
	NETWORK_PROTOCOLS,
	readModelNetworks,
	saveModelNetworks,
} from "../../src/joi/model-networks.ts";

vi.mock("@earendil-works/pi-ai/api/openai-completions.lazy", async (importOriginal) => {
	const original = await importOriginal<typeof completions>();
	return { ...original, openAICompletionsApi: vi.fn(original.openAICompletionsApi) };
});

describe("Joi networks in the native Pi runtime", () => {
	const roots: string[] = [];
	const servers: Server[] = [];
	function root(): string {
		const parent = resolve(getPackageDir(), "../../.artifacts/joi-model-network-tests");
		mkdirSync(parent, { recursive: true });
		const path = mkdtempSync(join(parent, "runtime-"));
		roots.push(path);
		return path;
	}
	function network(id: string, api: ModelNetwork["api"] = "openai-completions"): ModelNetwork {
		return {
			id,
			name: id,
			provider: "custom",
			api,
			baseUrl: "http://127.0.0.1:12345/v1",
			auth: { kind: "api-key", secret: "!literal-$NETWORK_TEST_VALUE" },
			models: [
				{ id: "same/model", name: "Test", reasoning: true, input: ["text"], contextWindow: 8192, maxTokens: 1024 },
			],
		};
	}
	async function runtime() {
		const native = await ModelRuntime.create({
			credentials: AuthStorage.inMemory(),
			modelsPath: null,
			refreshOnCreate: false,
		});
		return { native, registry: new ModelRegistry(native) };
	}
	afterEach(async () => {
		vi.restoreAllMocks();
		vi.mocked(completions.openAICompletionsApi).mockReset();
		for (const server of servers.splice(0)) {
			server.closeAllConnections();
			await new Promise<void>((done) => server.close(() => done()));
		}
		for (const path of roots.splice(0)) rmSync(path, { recursive: true, force: true });
	});
	it("settles each network batch before picking the initial model with another provider available", async () => {
		const path = root();
		const selection = { networkId: "preferred", modelId: "same/model" };
		const preferred = network(selection.networkId);
		await saveModelNetworks(path, {
			...readModelNetworks(path),
			networks: [network("other"), preferred],
			default: selection,
		});
		const { native } = await runtime();
		await native.setRuntimeApiKey("anthropic", "fixture-only");
		const loader = new ModelNetworkRuntime(path, native);
		const refresh = vi.spyOn(native, "refresh");
		const checkDefault = async () => {
			refresh.mockClear();
			const view = await loader.refresh();
			if (!view.default) throw new Error("Missing web default");
			const { model } = await findInitialModel({
				scopedModels: [],
				isContinuing: false,
				modelRuntime: native,
				defaultProvider: networkProviderId(view.default.networkId),
				defaultModelId: view.default.modelId,
			});
			expect(model?.provider).toBe("joi-network:preferred");
			// A detached per-provider pass can invalidate the awaited availability check before it publishes.
			expect(refresh).toHaveBeenCalledExactlyOnceWith({ allowNetwork: false });
		};
		await checkDefault();
		await saveModelNetworks(path, { ...readModelNetworks(path), networks: [preferred] });
		await checkDefault();
		expect(native.getProvider("joi-network:other")).toBeUndefined();
	});
	it("registers every supported protocol, resolves identical model IDs by network, and keeps keys literal", async () => {
		const path = root();
		const networks = NETWORK_PROTOCOLS.map((api, index) => network(`network-${index}`, api));
		networks.push(network("same-vendor-second"));
		await saveModelNetworks(path, { ...readModelNetworks(path), networks });
		const { native, registry } = await runtime();
		const loader = new ModelNetworkRuntime(path, native);
		await Promise.all([loader.refresh(), loader.refresh()]);
		for (const entry of networks) {
			const model = loader.resolve(entry.id, "same/model");
			expect(model).toMatchObject({ provider: networkProviderId(entry.id), api: entry.api, baseUrl: entry.baseUrl });
			expect(await native.getAuth(networkProviderId(entry.id))).toMatchObject({
				auth: { apiKey: "!literal-$NETWORK_TEST_VALUE" },
			});
			expect(registry.getAvailable().some((item) => item.provider === networkProviderId(entry.id))).toBe(true);
		}
		expect(loader.resolve("missing", "same/model")).toBeUndefined();
		expect(loader.resolve("network-0", "same")).toBeUndefined();
		expect(JSON.stringify(loader.read())).not.toContain("!literal");
	});
	it("runs an offline faux response through the saved network's native registry path", async () => {
		const faux = fauxProvider({ models: [{ id: "same/model" }] });
		faux.setResponses([
			(_context, options, _state, model) => {
				expect(options?.apiKey).toBe("!literal-$NETWORK_TEST_VALUE");
				expect(model.provider).toBe("joi-network:faux-route");
				return fauxAssistantMessage("configured network reached agent runtime");
			},
		]);
		vi.mocked(completions.openAICompletionsApi).mockReturnValue({
			stream: faux.provider.stream,
			streamSimple: faux.provider.streamSimple,
		});
		const path = root();
		await saveModelNetworks(path, { ...readModelNetworks(path), networks: [network("faux-route")] });
		const { native } = await runtime();
		const loader = new ModelNetworkRuntime(path, native);
		await loader.refresh();
		const model = loader.resolve("faux-route", "same/model");
		if (!model) throw new Error("Network model missing");
		const result = await native.completeSimple(model, {
			messages: [{ role: "user", content: "Offline check", timestamp: 0 }],
		});
		expect(result.errorMessage).toBeUndefined();
		expect(result.stopReason).toBe("stop");
		expect(result.content).toMatchObject([{ type: "text", text: "configured network reached agent runtime" }]);
		expect(faux.state.callCount).toBe(1);
	});
	it("refreshes edits and deletions, preserves other providers, and rejects corrupt storage before mutation", async () => {
		const path = root();
		await saveModelNetworks(path, { ...readModelNetworks(path), networks: [network("editable")] });
		const { native, registry } = await runtime();
		const loader = new ModelNetworkRuntime(path, native);
		await loader.refresh();
		const oldBuiltin = registry.find("openai", registry.getProvider("openai")!.getModels()[0].id);
		await saveModelNetworks(path, {
			...readModelNetworks(path),
			networks: [
				{
					...network("editable"),
					baseUrl: "http://127.0.0.1:23456/new",
					auth: { kind: "header", name: "Authorization", secret: "Bearer fake-only" },
				},
			],
		});
		await loader.refresh();
		const model = loader.resolve("editable", "same/model");
		expect(model?.baseUrl).toBe("http://127.0.0.1:23456/new");
		expect(await registry.getProviderAuth(networkProviderId("editable"))).toMatchObject({
			auth: { headers: { authorization: "Bearer fake-only" } },
		});
		writeFileSync(modelNetworksPath(path), "corrupt");
		await expect(loader.refresh()).rejects.toThrow("storage is invalid");
		expect(loader.resolve("editable", "same/model")).toBe(model);
		rmSync(modelNetworksPath(path));
		await loader.refresh();
		expect(loader.resolve("editable", "same/model")).toBeUndefined();
		expect(registry.find("openai", oldBuiltin!.id)).toEqual(oldBuiltin);
	});
	it("uses only the configured environment variable and refuses an unrelated registration with the same ID", async () => {
		vi.stubEnv("JOI_NETWORK_MODULE_TEST_KEY", "fake-env-only");
		const path = root();
		await saveModelNetworks(path, {
			...readModelNetworks(path),
			networks: [{ ...network("env"), auth: { kind: "env", variable: "JOI_NETWORK_MODULE_TEST_KEY" } }],
		});
		const { native, registry } = await runtime();
		const loader = new ModelNetworkRuntime(path, native);
		await loader.refresh();
		expect(await native.getAuth("joi-network:env")).toMatchObject({ auth: { apiKey: "fake-env-only" } });
		vi.stubEnv("JOI_NETWORK_MODULE_TEST_KEY", undefined);
		await loader.refresh();
		expect(await native.getAuth("joi-network:env")).toBeUndefined();
		const other = new ModelNetworkRuntime(path, native);
		await expect(other.refresh()).rejects.toThrow("already registered");
		registry.registerProvider({ ...fauxProvider().provider, id: "joi-network:env" });
		expect(loader.resolve("env", "same/model")).toBeUndefined();
		await expect(loader.refresh()).rejects.toThrow("changed owner");
	});
	it.each(NETWORK_PROTOCOLS)(
		"passes literal credentials through %s in headers, never the request URL",
		async (api) => {
			const path = root();
			await saveModelNetworks(path, { ...readModelNetworks(path), networks: [network("wire", api)] });
			const { native } = await runtime();
			const loader = new ModelNetworkRuntime(path, native);
			await loader.refresh();
			const model = loader.resolve("wire", "same/model");
			if (!model) throw new Error("No fixture model");
			const observed: Request[] = [];
			const fixtureFetch: typeof fetch = async (input, init) => {
				observed.push(new Request(input, init));
				return new Response(
					JSON.stringify({ error: { message: "Offline fixture", code: 400, status: "INVALID_ARGUMENT" } }),
					{ status: 400, headers: { "Content-Type": "application/json" } },
				);
			};
			const result = await native.completeSimple(
				model,
				{ messages: [{ role: "user", content: "offline", timestamp: 0 }] },
				{ fetch: fixtureFetch },
			);
			expect(result.stopReason).toBe("error");
			expect(observed).toHaveLength(1);
			const request = observed[0];
			expect(request.url).toMatch(/^http:\/\/127\.0\.0\.1:12345\//);
			expect(request.url).not.toContain("literal");
			expect(new URL(request.url).searchParams.has("key")).toBe(false);
			const header =
				api === "anthropic-messages"
					? "x-api-key"
					: api === "google-generative-ai"
						? "x-goog-api-key"
						: "authorization";
			expect(request.headers.get(header)).toBe(
				api.startsWith("openai-") ? "Bearer !literal-$NETWORK_TEST_VALUE" : "!literal-$NETWORK_TEST_VALUE",
			);
		},
	);
	it("automatically adapts Anthropic API keys to Bearer on 401 and remembers the successful header", async () => {
		const observed: { key?: string; authorization?: string; body: string }[] = [];
		const server = createServer(async (request, response) => {
			let body = "";
			for await (const chunk of request) body += String(chunk);
			observed.push({
				key: request.headers["x-api-key"] as string | undefined,
				authorization: request.headers.authorization,
				body,
			});
			// Replicate the LAN forwarder which requires canonical framing and auth header spelling.
			if (
				!request.rawHeaders.includes("Content-Type") ||
				!request.rawHeaders.includes("Content-Length") ||
				request.headers.connection !== "close"
			) {
				response.writeHead(400);
				response.end();
				return;
			}
			if (request.headers.authorization !== "Bearer !literal-$NETWORK_TEST_VALUE") {
				response.writeHead(401, { "Content-Type": "application/json" });
				response.end(JSON.stringify({ error: { message: "Bearer required" } }));
				return;
			}
			if (!request.rawHeaders.includes("Authorization")) {
				response.writeHead(400);
				response.end();
				return;
			}
			response.setHeader("Content-Type", "text/event-stream");
			const events = [
				{ type: "message_start", message: { id: "local", usage: { input_tokens: 12, output_tokens: 0 } } },
				{ type: "content_block_start", index: 0, content_block: { type: "text", text: "" } },
				{ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "Bearer works" } },
				{ type: "content_block_stop", index: 0 },
				{ type: "message_delta", delta: { stop_reason: "end_turn" }, usage: { output_tokens: 5 } },
				{ type: "message_stop" },
			];
			response.end(events.map((event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join(""));
		});
		servers.push(server);
		await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
		const address = server.address();
		if (!address || typeof address === "string") throw new Error("No fixture port");
		const path = root();
		const entry = { ...network("bearer", "anthropic-messages"), baseUrl: `http://127.0.0.1:${address.port}` };
		await saveModelNetworks(path, { ...readModelNetworks(path), networks: [entry] });
		const { native } = await runtime();
		const loader = new ModelNetworkRuntime(path, native);
		await loader.refresh();
		const model = loader.resolve("bearer", "same/model");
		if (!model) throw new Error("No fixture model");
		for (let i = 0; i < 2; i++) {
			const result = await native.completeSimple(model, {
				messages: [{ role: "user", content: "hi", timestamp: 0 }],
			});
			expect(result.errorMessage).toBeUndefined();
			expect(result.content).toMatchObject([{ type: "text", text: "Bearer works" }]);
		}
		expect(observed.map(({ key, authorization }) => ({ key, authorization }))).toEqual([
			{ key: "!literal-$NETWORK_TEST_VALUE", authorization: undefined },
			{ key: undefined, authorization: "Bearer !literal-$NETWORK_TEST_VALUE" },
			{ key: undefined, authorization: "Bearer !literal-$NETWORK_TEST_VALUE" },
		]);
		expect(observed[0].body).toBe(observed[1].body);
	});
	it("bounds Anthropic auth fallback to one retry when both headers are rejected", async () => {
		const path = root();
		await saveModelNetworks(path, {
			...readModelNetworks(path),
			networks: [network("rejected", "anthropic-messages")],
		});
		const { native } = await runtime();
		const loader = new ModelNetworkRuntime(path, native);
		await loader.refresh();
		const model = loader.resolve("rejected", "same/model");
		if (!model) throw new Error("No fixture model");
		const fetch: typeof globalThis.fetch = vi.fn(
			async () => new Response('{"error":{"message":"unauthorized"}}', { status: 401 }),
		);
		const result = await native.completeSimple(
			model,
			{ messages: [{ role: "user", content: "hi", timestamp: 0 }] },
			{ fetch },
		);
		expect(result.stopReason).toBe("error");
		expect(fetch).toHaveBeenCalledTimes(2);
	});
	it("uses the real OpenAI adapter against a local fixture with no key on the URL or keyless wire headers", async () => {
		const observed: { path: string; authorization?: string; model: string }[] = [];
		const server = createServer(async (request, response) => {
			let body = "";
			for await (const chunk of request) body += String(chunk);
			observed.push({
				path: request.url ?? "",
				authorization: request.headers.authorization,
				model: JSON.parse(body).model,
			});
			response.setHeader("Content-Type", "text/event-stream");
			response.end(
				`data: ${JSON.stringify({ id: "local", object: "chat.completion.chunk", choices: [{ index: 0, delta: { role: "assistant", content: "local adapter ok" }, finish_reason: null }] })}\n\ndata: ${JSON.stringify({ choices: [{ index: 0, delta: {}, finish_reason: "stop" }] })}\n\ndata: [DONE]\n\n`,
			);
		});
		servers.push(server);
		await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
		const address = server.address();
		if (!address || typeof address === "string") throw new Error("No fixture port");
		const path = root();
		await saveModelNetworks(path, {
			...readModelNetworks(path),
			networks: [{ ...network("local"), baseUrl: `http://127.0.0.1:${address.port}/v1`, auth: { kind: "none" } }],
		});
		const { native } = await runtime();
		const loader = new ModelNetworkRuntime(path, native);
		await loader.refresh();
		const model = loader.resolve("local", "same/model");
		if (!model) throw new Error("No local model");
		const result = await native.completeSimple(model, {
			messages: [{ role: "user", content: "local", timestamp: 0 }],
		});
		expect(result.errorMessage).toBeUndefined();
		expect(result.content).toMatchObject([{ type: "text", text: "local adapter ok" }]);
		expect(observed).toEqual([{ path: "/v1/chat/completions", authorization: undefined, model: "same/model" }]);
	});
	it("derives open presets from Pi's catalog without choosing a real model or resolving auth", () => {
		const catalog = modelNetworkPresets();
		expect(catalog.protocols).toEqual(NETWORK_PROTOCOLS);
		for (const provider of ["openai", "anthropic", "google", "deepseek", "openrouter"])
			expect(catalog.presets.some((preset) => preset.provider === provider)).toBe(true);
		expect(JSON.stringify(catalog)).not.toContain("secret");
	});
	it("persists native catalog metadata for common vendor presets", async () => {
		const path = root();
		const catalog = modelNetworkPresets();
		const networks = ["openai", "anthropic", "google", "deepseek", "openrouter"].map((provider) => {
			const preset = catalog.presets.find((entry) => entry.provider === provider)!;
			return {
				...network(provider, preset.api),
				provider,
				baseUrl: preset.baseUrl,
				models: preset.models.slice(0, 1),
			};
		});
		const saved = await saveModelNetworks(path, { ...readModelNetworks(path), networks });
		expect(saved.networks).toHaveLength(5);
		const { native } = await runtime();
		const loader = new ModelNetworkRuntime(path, native);
		await loader.refresh();
		for (const entry of networks) {
			const model = loader.resolve(entry.id, entry.models[0].id);
			expect(model?.compat).toEqual(entry.models[0].compat);
			expect(model?.thinkingLevelMap).toEqual(entry.models[0].thinkingLevelMap);
		}
	});
});
