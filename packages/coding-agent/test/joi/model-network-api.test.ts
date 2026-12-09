import { randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as config from "../../src/config.ts";
import { getPackageDir } from "../../src/config.ts";
import type { modelNetworkPresets } from "../../src/joi/model-network-runtime.ts";
import {
	loadModelNetworks,
	type ModelNetwork,
	type ModelNetworkView,
	modelNetworksPath,
} from "../../src/joi/model-networks.ts";
import { startWebServer } from "../../src/joi/server.ts";
import { inspectWeb, serviceDirectory } from "../../src/joi/service.ts";
import type { ThinkingSettings } from "../../src/joi/settings.ts";

describe("Joi model network HTTP API", () => {
	const roots: string[] = [];
	const servers: Server[] = [];
	async function service() {
		const parent = resolve(getPackageDir(), "../../.artifacts/joi-model-network-tests");
		mkdirSync(parent, { recursive: true });
		const root = mkdtempSync(join(parent, "http-"));
		roots.push(root);
		mkdirSync(serviceDirectory(root));
		servers.push(await startWebServer(root, randomUUID()));
		const descriptor = await inspectWeb(root);
		if (!descriptor) throw new Error("No isolated service");
		const url = `http://127.0.0.1:${descriptor.port}`;
		const bearer = { Authorization: `Bearer ${descriptor.token}` };
		const exchange = await fetch(`${url}/api/session`, { method: "POST", headers: bearer });
		const cookie = exchange.headers.get("set-cookie")!.split(";")[0];
		const headers = { Cookie: cookie, Origin: url, "Content-Type": "application/json" };
		return { root, url, bearer, headers };
	}
	afterEach(async () => {
		vi.restoreAllMocks();
		vi.unstubAllEnvs();
		for (const server of servers.splice(0)) {
			server.closeAllConnections();
			await new Promise<void>((done) => server.close(() => done()));
		}
		for (const path of roots.splice(0))
			rmSync(path, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 });
	});
	it("issues only authenticated, same-origin HarnessL3 embedding links and rejects non-loopback results", async () => {
		const { root, url, headers } = await service();
		const cli = join(root, "fake-harness.mjs");
		const link = "http://127.0.0.1:34567/embed/0123456789abcdef0123456789abcdef#s=abcdefghijklmnopqrstuv";
		writeFileSync(
			cli,
			`const args = process.argv.slice(2); if (!args.includes(${JSON.stringify(`--embed-origin=${url}`)})) process.exit(2); console.log(JSON.stringify({ok:true,data:{result:{url:${JSON.stringify(link)}}}}));`,
		);
		vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
		vi.stubEnv("HARNESS_PI_CLI", "must-not-be-used");
		expect((await fetch(`${url}/api/harness-web`, { method: "POST" })).status).toBe(401);
		expect(
			(
				await fetch(`${url}/api/harness-web`, {
					method: "POST",
					headers: { ...headers, Origin: "https://example.test" },
				})
			).status,
		).toBe(403);
		const response = await fetch(`${url}/api/harness-web`, { method: "POST", headers });
		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ url: link });
		writeFileSync(cli, `console.log(JSON.stringify({ok:true,data:{result:{url:"https://example.test/"}}}));`);
		expect((await fetch(`${url}/api/harness-web`, { method: "POST", headers })).status).toBe(503);
	});
	it("requires existing authentication and same-origin writes, masks secrets and confirms disk persistence", async () => {
		const { root, url, bearer, headers } = await service();
		for (const route of ["model-networks", "model-network-presets"])
			expect((await fetch(`${url}/api/${route}`)).status).toBe(401);
		const current = (await (await fetch(`${url}/api/model-networks`, { headers })).json()) as ModelNetworkView;
		const network: ModelNetwork = {
			id: "web-network",
			name: "中文网络",
			provider: "custom",
			api: "openai-completions",
			baseUrl: "http://127.0.0.1:12345/v1",
			auth: { kind: "api-key", secret: "fake-http-secret" },
			models: [
				{
					id: "local/model",
					name: "模型",
					reasoning: false,
					input: ["text"],
					contextWindow: 8192,
					maxTokens: 1024,
				},
			],
		};
		const body = JSON.stringify({ ...current, networks: [network] });
		for (const invalidHeaders of [
			{ ...headers, Origin: "https://evil.example" },
			{ Cookie: headers.Cookie, "Content-Type": "application/json" },
			{ ...headers, "Sec-Fetch-Site": "cross-site" },
		])
			expect(
				(await fetch(`${url}/api/model-networks`, { method: "PUT", headers: invalidHeaders, body })).status,
			).toBe(403);
		const response = await fetch(`${url}/api/model-networks`, { method: "PUT", headers, body });
		expect(response.status).toBe(200);
		expect(response.headers.get("cache-control")).toBe("no-store");
		const text = await response.text();
		expect(text).not.toContain("fake-http-secret");
		const saved: ModelNetworkView = JSON.parse(text);
		expect(saved.networks[0]).toMatchObject({ name: "中文网络", auth: { kind: "api-key", secretConfigured: true } });
		expect(loadModelNetworks(root).networks).toEqual([network]);
		expect(JSON.parse(readFileSync(modelNetworksPath(root), "utf8")).revision).toBe(saved.revision);
		expect(await (await fetch(`${url}/api/model-networks`, { headers: bearer })).json()).toEqual(saved);
		expect((await fetch(`${url}/api/model-networks`, { method: "PUT", headers, body })).status).toBe(409);
		const retained = { ...network, name: "Edited", auth: { kind: "api-key" } };
		expect(
			(
				await fetch(`${url}/api/model-networks`, {
					method: "PUT",
					headers,
					body: JSON.stringify({ ...saved, networks: [retained] }),
				})
			).status,
		).toBe(200);
		expect(loadModelNetworks(root).networks[0].auth).toEqual(network.auth);
		const settings = (await (await fetch(`${url}/api/settings`, { headers })).json()) as ThinkingSettings;
		expect(
			(
				await fetch(`${url}/api/settings`, {
					method: "PUT",
					headers,
					body: JSON.stringify({ ...settings, effect: undefined, defaultThinkingLevel: "high" }),
				})
			).status,
		).toBe(200);
		expect(JSON.parse(readFileSync(join(root, "settings.json"), "utf8")).defaultThinkingLevel).toBe("high");
	});
	it("rejects invalid JSON, media types and oversized bodies; exposes presets and functional page controls", async () => {
		const { url, headers } = await service();
		for (const [body, contentType, status] of [
			["{", "application/json", 400],
			["{}", "text/plain", 415],
			["x".repeat(1024 * 1024 + 1), "application/json", 413],
		] as const) {
			expect(
				(
					await fetch(`${url}/api/model-networks`, {
						method: "PUT",
						headers: { ...headers, "Content-Type": contentType },
						body,
					})
				).status,
			).toBe(status);
		}
		const catalog = (await (await fetch(`${url}/api/model-network-presets`, { headers })).json()) as ReturnType<
			typeof modelNetworkPresets
		>;
		expect(catalog.presets.length).toBeGreaterThan(5);
		const html = await (await fetch(url)).text();
		for (const id of [
			"network-editor",
			"network-list",
			"network-secret",
			"network-models",
			"network-detect-protocol",
			"thinking",
		])
			expect(html).toContain(`id="${id}"`);
		const script = await (await fetch(`${url}/app.js`)).text();
		expect(script).not.toMatch(/localStorage|sessionStorage/);
	});
	it("detects each supported protocol from validation or metadata, prioritizes Responses, and falls back on inconclusive results", async () => {
		const { root, url, headers } = await service();
		const supported = new Set<string>();
		const observed: { path: string; auth?: string; body: string }[] = [];
		const gateway = createServer(async (request, response) => {
			const path = request.url ?? "";
			let body = "";
			for await (const chunk of request) body += chunk;
			observed.push({ path, auth: request.headers.authorization, body });
			response.setHeader("Content-Type", "application/json");
			if (path === "/v1/messages" && supported.has(path) && request.headers["x-api-key"]) {
				response.writeHead(401).end();
			} else if (path === "/models" && supported.has(path)) {
				expect(request.headers["x-goog-api-key"]).toBe("fixture-key");
				response.end(JSON.stringify({ models: [{ supportedGenerationMethods: ["generateContent"] }] }));
			} else if (path === "/chat/completions" && supported.has(path)) {
				response.writeHead(422).end(JSON.stringify({ detail: [{ type: "missing", loc: ["body", "messages"] }] }));
			} else if (supported.has(path)) {
				response.writeHead(400).end(JSON.stringify({ error: { message: "model is required" } }));
			} else {
				response.writeHead(400).end(JSON.stringify({ error: { message: "Bad request" } }));
			}
		});
		servers.push(gateway);
		await new Promise<void>((done) => gateway.listen(0, "127.0.0.1", done));
		const address = gateway.address();
		if (!address || typeof address === "string") throw new Error("No fixture port");
		const connection = {
			id: "protocol",
			baseUrl: `http://127.0.0.1:${address.port}`,
			api: "openai-responses",
			auth: { kind: "api-key", secret: "fixture-key" },
		};
		const detect = (draft: object = connection, revision = "initial") =>
			fetch(`${url}/api/model-network-protocol`, {
				method: "POST",
				headers,
				body: JSON.stringify({ connection: draft, revision }),
			});
		expect((await fetch(`${url}/api/model-network-protocol`, { method: "POST" })).status).toBe(401);
		expect((await detect(connection, "outdated")).status).toBe(409);
		for (const [paths, api, detected] of [
			[[], "openai-responses", false],
			[["/chat/completions"], "openai-completions", true],
			[["/v1/messages"], "anthropic-messages", true],
			[["/models"], "google-generative-ai", true],
			[["/responses", "/chat/completions", "/v1/messages"], "openai-responses", true],
		] as const) {
			supported.clear();
			for (const path of paths) supported.add(path);
			expect(await (await detect()).json()).toEqual({ api, detected });
		}
		expect(observed.every(({ path, body }) => body === (path === "/models" ? "" : "{}"))).toBe(true);
		expect(observed.some(({ path, auth }) => path === "/v1/messages" && auth === "Bearer fixture-key")).toBe(true);
		const count = observed.length;
		expect(await (await detect({ ...connection, auth: { kind: "api-key" } })).json()).toEqual({
			api: "openai-responses",
			detected: false,
		});
		expect(observed).toHaveLength(count);
		expect(loadModelNetworks(root).networks).toEqual([]);
		const current = (await (await fetch(`${url}/api/model-networks`, { headers })).json()) as ModelNetworkView;
		const saved = await fetch(`${url}/api/model-networks`, {
			method: "PUT",
			headers,
			body: JSON.stringify({
				...current,
				networks: [
					{
						...connection,
						name: "Protocol",
						provider: "custom",
						models: [
							{
								id: "fixture",
								name: "Fixture",
								reasoning: false,
								input: ["text"],
								contextWindow: 8192,
								maxTokens: 1024,
							},
						],
					},
				],
			}),
		});
		expect(saved.status).toBe(200);
		const revision = ((await saved.json()) as ModelNetworkView).revision;
		const retained = { ...connection, auth: { kind: "api-key" } };
		expect(await (await detect(retained, revision)).json()).toEqual({ api: "openai-responses", detected: true });
		const retainedCount = observed.length;
		expect(await (await detect({ ...retained, baseUrl: `${connection.baseUrl}/edited` }, revision)).json()).toEqual({
			api: "openai-responses",
			detected: false,
		});
		expect(observed).toHaveLength(retainedCount);
		expect(loadModelNetworks(root).revision).toBe(revision);
	});
	it("discovers explicit model capabilities without inference and never forwards retained keys to a changed endpoint", async () => {
		const { root, url, headers } = await service();
		const observed: { method?: string; path?: string; auth?: string }[] = [];
		const gateway = createServer((request, response) => {
			observed.push({ method: request.method, path: request.url, auth: request.headers.authorization });
			response.setHeader("Content-Type", "application/json");
			response.end(
				JSON.stringify({
					data: [
						{ id: "vision", architecture: { input_modalities: ["text", "image"] }, reasoning: false },
						{ id: "thinking", modalities: { input: ["text"] }, capabilities: { reasoning: { supported: true } } },
						{ id: "unknown" },
					],
				}),
			);
		});
		servers.push(gateway);
		await new Promise<void>((done) => gateway.listen(0, "127.0.0.1", done));
		const address = gateway.address();
		if (!address || typeof address === "string") throw new Error("No fixture port");
		const connection = {
			id: "capabilities",
			api: "openai-responses",
			baseUrl: `http://127.0.0.1:${address.port}/v1`,
			auth: { kind: "api-key", secret: "fixture-key" },
		};
		const current = (await (await fetch(`${url}/api/model-networks`, { headers })).json()) as ModelNetworkView;
		const discover = async (modelId: string, draft: object, revision = current.revision) =>
			fetch(`${url}/api/model-network-capabilities`, {
				method: "POST",
				headers,
				body: JSON.stringify({ connection: draft, modelId, revision }),
			});
		expect((await fetch(`${url}/api/model-network-capabilities`, { method: "POST" })).status).toBe(401);
		expect(await (await discover("vision", connection)).json()).toEqual({ reasoning: false, image: true });
		expect(await (await discover("thinking", connection)).json()).toEqual({ reasoning: true, image: false });
		expect(await (await discover("unknown", connection)).json()).toEqual({});
		expect(await (await discover("missing", connection)).json()).toEqual({});
		expect(observed).toEqual(
			Array.from({ length: 4 }, () => ({ method: "GET", path: "/v1/models", auth: "Bearer fixture-key" })),
		);
		const saved = await fetch(`${url}/api/model-networks`, {
			method: "PUT",
			headers,
			body: JSON.stringify({
				...current,
				networks: [
					{
						...connection,
						provider: "custom",
						name: "Network",
						models: [
							{
								id: "vision",
								name: "Vision",
								input: ["text"],
								reasoning: true,
								contextWindow: 8192,
								maxTokens: 1024,
							},
						],
					},
				],
			}),
		});
		expect(saved.status).toBe(200);
		const revision = ((await saved.json()) as ModelNetworkView).revision;
		const retained = { ...connection, auth: { kind: "api-key" } };
		expect(await (await discover("vision", retained, revision)).json()).toEqual({ reasoning: false, image: true });
		expect(
			await (await discover("vision", { ...retained, baseUrl: `${connection.baseUrl}/edited` }, revision)).json(),
		).toEqual({});
		expect((await discover("vision", retained)).status).toBe(409);
		expect(observed).toHaveLength(5);
		expect(loadModelNetworks(root).networks[0].models[0]).toMatchObject({ input: ["text"], reasoning: true });
	});
});
