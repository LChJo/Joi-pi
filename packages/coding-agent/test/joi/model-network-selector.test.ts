import { randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { join, resolve } from "node:path";
import { fauxAssistantMessage, fauxProvider } from "@earendil-works/pi-ai/providers/faux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ENV_AGENT_DIR, getPackageDir } from "../../src/config.ts";
import type { AgentSession } from "../../src/core/agent-session.ts";
import { createAgentSessionFromServices, createAgentSessionServices } from "../../src/core/agent-session-services.ts";
import { AuthStorage } from "../../src/core/auth-storage.ts";
import type { ExtensionUIContext } from "../../src/core/extensions/types.ts";
import { ModelRuntime } from "../../src/core/model-runtime.ts";
import { SessionManager } from "../../src/core/session-manager.ts";
import { setAgentEdition } from "../../src/joi/edition.ts";
import {
	loadModelNetworks,
	type ModelNetwork,
	type ModelNetworkView,
	modelNetworksPath,
} from "../../src/joi/model-networks.ts";
import { startWebServer } from "../../src/joi/server.ts";
import { inspectWeb, serviceDirectory } from "../../src/joi/service.ts";
import { createTestUiContext } from "../suite/harness.ts";

describe("Joi /llm web-to-session selection", () => {
	const roots: string[] = [];
	const servers: Server[] = [];
	const sessions: AgentSession[] = [];
	async function fixture() {
		const parent = resolve(getPackageDir(), "../../.artifacts/joi-llm-tests");
		mkdirSync(parent, { recursive: true });
		const root = mkdtempSync(join(parent, "selection-"));
		roots.push(root);
		vi.stubEnv(ENV_AGENT_DIR, root);
		vi.stubEnv("PI_OFFLINE", "1");
		setAgentEdition("joi");
		mkdirSync(serviceDirectory(root));
		servers.push(await startWebServer(root, randomUUID()));
		const descriptor = await inspectWeb(root);
		if (!descriptor) throw new Error("No fixture server");
		const url = `http://127.0.0.1:${descriptor.port}`;
		const headers = { Authorization: `Bearer ${descriptor.token}`, "Content-Type": "application/json" };
		const observed: { path: string; model: string; authorization?: string }[] = [];
		const provider = createServer(async (request, response) => {
			let body = "";
			for await (const chunk of request) body += String(chunk);
			const input: { model: string } = JSON.parse(body);
			observed.push({ path: request.url ?? "", model: input.model, authorization: request.headers.authorization });
			response.setHeader("Content-Type", "text/event-stream");
			response.end(
				`data: ${JSON.stringify({ id: "local", object: "chat.completion.chunk", choices: [{ index: 0, delta: { role: "assistant", content: "LOCAL_NETWORK_OK" }, finish_reason: null }] })}\n\ndata: ${JSON.stringify({ choices: [{ index: 0, delta: {}, finish_reason: "stop" }] })}\n\ndata: [DONE]\n\n`,
			);
		});
		servers.push(provider);
		await new Promise<void>((done) => provider.listen(0, "127.0.0.1", done));
		const address = provider.address();
		if (!address || typeof address === "string") throw new Error("No fixture listener");
		const port = address.port;
		function network(id: string, vendor = "openai"): ModelNetwork {
			return {
				id,
				name: `Network ${id}`,
				provider: vendor,
				baseUrl: `http://127.0.0.1:${port}/${id}/v1`,
				api: "openai-completions",
				auth: { kind: "api-key", secret: `fake-${id}` },
				models: [
					{
						id: "same/model",
						name: "Local model",
						reasoning: false,
						input: ["text"],
						contextWindow: 8192,
						maxTokens: 128,
					},
				],
			};
		}
		async function save(networks: ModelNetwork[], selection?: { networkId: string; modelId: string }) {
			const current: ModelNetworkView = await (await fetch(`${url}/api/model-networks`, { headers })).json();
			const response = await fetch(`${url}/api/model-networks`, {
				method: "PUT",
				headers,
				body: JSON.stringify({ ...current, networks, ...(selection ? { default: selection } : {}) }),
			});
			expect(response.status).toBe(200);
			const saved: { revision: string } = await response.json();
			expect(loadModelNetworks(root)).toMatchObject({ revision: saved.revision, networks });
			return saved;
		}
		async function agent(
			ui: Partial<ExtensionUIContext> = {},
			manager = SessionManager.inMemory(root),
			initialModel = true,
		) {
			const runtime = await ModelRuntime.create({
				credentials: AuthStorage.inMemory(),
				modelsPath: null,
				refreshOnCreate: false,
			});
			const faux = fauxProvider({ models: [{ id: "initial" }] });
			faux.setResponses([fauxAssistantMessage("initial faux")]);
			runtime.registerNativeProvider(faux.provider);
			const services = await createAgentSessionServices({
				cwd: root,
				agentDir: root,
				modelRuntime: runtime,
				resourceLoaderOptions: {
					noExtensions: true,
					noContextFiles: true,
					noSkills: true,
					noPromptTemplates: true,
					noThemes: true,
				},
			});
			const { session } = await createAgentSessionFromServices({
				services,
				sessionManager: manager,
				model:
					initialModel && manager.buildSessionContext().messages.length === 0
						? faux.provider.getModels()[0]
						: undefined,
			});
			sessions.push(session);
			const notify = vi.fn();
			await session.bindExtensions({ mode: "tui", uiContext: createTestUiContext({ notify, ...ui }) });
			return { session, services, notify, faux };
		}
		return { root, network, save, agent, observed };
	}
	afterEach(async () => {
		for (const session of sessions.splice(0)) {
			await session.abort();
			session.dispose();
		}
		for (const server of servers.splice(0)) {
			server.closeAllConnections();
			await new Promise<void>((done) => server.close(() => done()));
		}
		for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
		setAgentEdition("pi");
		vi.unstubAllEnvs();
	});
	it("refreshes a running agent, selects exact same-vendor endpoints and custom models, and routes actual requests", async () => {
		const f = await fixture();
		let selectedId = "second";
		const select = vi.fn<ExtensionUIContext["select"]>(async (_title, options) =>
			options.find((option) => option.includes(`; ${selectedId}]`)),
		);
		const { session, services, notify } = await f.agent({ select });
		await f.save([f.network("first"), f.network("second"), f.network("generic", "custom-gateway")]);
		await session.prompt("/llm");
		expect(select.mock.calls[0][1]).toHaveLength(3);
		for (const id of ["first", "second", "generic"])
			expect(select.mock.calls[0][1].some((label) => label.includes(f.network(id).baseUrl))).toBe(true);
		expect(session.model).toMatchObject({
			provider: "joi-network:second",
			id: "same/model",
			baseUrl: f.network("second").baseUrl,
		});
		await session.prompt("Route locally");
		expect(f.observed).toEqual([
			{ path: "/second/v1/chat/completions", model: "same/model", authorization: "Bearer fake-second" },
		]);
		const edited = {
			...f.network("generic", "custom-gateway"),
			models: [{ ...f.network("generic").models[0], id: "edited/model" }],
		};
		await f.save([f.network("first"), f.network("second"), edited]);
		selectedId = "generic";
		await session.prompt("/llm");
		await session.prompt("Route edited custom model");
		expect(f.observed[1]).toEqual({
			path: "/generic/v1/chat/completions",
			model: "edited/model",
			authorization: "Bearer fake-generic",
		});
		expect(
			session.sessionManager
				.getBranch()
				.some(
					(entry) =>
						entry.type === "model_change" &&
						entry.provider === "joi-network:generic" &&
						entry.modelId === "edited/model",
				),
		).toBe(true);
		expect(JSON.parse(readFileSync(join(f.root, "settings.json"), "utf8"))).toMatchObject({
			defaultProvider: "joi-network:generic",
			defaultModel: "edited/model",
		});
		expect(services.settingsManager.getDefaultProvider()).toBe("joi-network:generic");
		expect(notify).toHaveBeenLastCalledWith(expect.stringContaining("default for new sessions"));
		const restarted = await f.agent({}, SessionManager.inMemory(f.root), false);
		expect(restarted.session.model).toMatchObject({ provider: "joi-network:generic", id: "edited/model" });
		const resumed = await f.agent({}, session.sessionManager);
		expect(resumed.session.model).toMatchObject({
			provider: "joi-network:generic",
			id: "edited/model",
			baseUrl: edited.baseUrl,
		});
		await resumed.session.prompt("Restored local route");
		expect(f.observed[2].path).toBe("/generic/v1/chat/completions");
	});
	it("starts with the web default until /llm saves a selection, and never persists the web default", async () => {
		const f = await fixture();
		await f.save([f.network("first"), f.network("second")], { networkId: "second", modelId: "same/model" });
		const started = await f.agent({}, SessionManager.inMemory(f.root), false);
		expect(started.session.model).toMatchObject({ provider: "joi-network:second", id: "same/model" });
		expect(started.services.settingsManager.getDefaultProvider()).toBe("joi-network:second");
		expect(started.services.settingsManager.getGlobalSettings().defaultProvider).toBeUndefined();
		const select = vi.fn<ExtensionUIContext["select"]>(async (_title, options) =>
			options.find((option) => option.includes("; first]")),
		);
		const chosen = await f.agent({ select }, SessionManager.inMemory(f.root), false);
		await chosen.session.prompt("/llm");
		expect(chosen.session.model?.provider).toBe("joi-network:first");
		await f.save([f.network("first"), f.network("second")], { networkId: "second", modelId: "same/model" });
		const restarted = await f.agent({}, SessionManager.inMemory(f.root), false);
		expect(restarted.session.model).toMatchObject({ provider: "joi-network:first", id: "same/model" });
	});
	it("registers networks before startup resolution, keeps /model and native tools, and isolates the Pi edition", async () => {
		const f = await fixture();
		await f.save([f.network("startup")]);
		const { session, services } = await f.agent();
		expect(services.modelRuntime.getModel("joi-network:startup", "same/model")).toBeDefined();
		expect(session.getAllTools().map((tool) => tool.name)).toEqual(expect.arrayContaining(["read", "write", "edit"]));
		expect(session.extensionRunner.getCommand("llm")).toBeDefined();
		setAgentEdition("pi");
		const pi = await f.agent();
		expect(pi.services.modelRuntime.getModel("joi-network:startup", "same/model")).toBeUndefined();
		expect(pi.session.extensionRunner.getCommand("llm")).toBeUndefined();
	});
	it("guides empty, corrupt and unauthenticated configurations to /web without confirming a selection", async () => {
		const f = await fixture();
		const select = vi.fn<ExtensionUIContext["select"]>(async (_title, options) => options[0]);
		const { session, notify } = await f.agent({ select });
		const initial = session.model;
		await session.prompt("/llm");
		expect(notify).toHaveBeenLastCalledWith(expect.stringContaining("/web"), "warning");
		expect(select).not.toHaveBeenCalled();
		writeFileSync(modelNetworksPath(f.root), "corrupt");
		await session.prompt("/llm");
		expect(notify).toHaveBeenLastCalledWith(expect.stringContaining("no selection was confirmed"), "error");
		rmSync(modelNetworksPath(f.root));
		vi.stubEnv("JOI_ABSENT_SELECTION_KEY", undefined);
		await f.save([{ ...f.network("missing-auth"), auth: { kind: "env", variable: "JOI_ABSENT_SELECTION_KEY" } }]);
		await session.prompt("/llm");
		expect(notify).toHaveBeenLastCalledWith(expect.stringContaining("authentication is unavailable"), "warning");
		expect(session.model).toBe(initial);
		expect(f.observed).toHaveLength(0);
	});
	it("rejects a changed revision during selection, including deletion, and permits a fresh retry", async () => {
		const f = await fixture();
		await f.save([f.network("changing")]);
		const select = vi.fn<ExtensionUIContext["select"]>(async (_title, options) => {
			await f.save([]);
			return options[0];
		});
		const { session, notify } = await f.agent({ select });
		const initial = session.model;
		await session.prompt("/llm");
		expect(session.model).toBe(initial);
		expect(notify).toHaveBeenLastCalledWith(expect.stringContaining("changed while selecting"), "warning");
		await f.save([f.network("retry")]);
		select.mockImplementationOnce(async (_title, options) => options[0]);
		await session.prompt("/llm");
		expect(session.model?.provider).toBe("joi-network:retry");
	});
	it("blocks stale endpoint and removed-model requests after cancelling a refreshed selector", async () => {
		const f = await fixture();
		await f.save([f.network("selected")]);
		const select = vi.fn<ExtensionUIContext["select"]>(async (_title, options) => options[0]);
		const { session } = await f.agent({ select });
		await session.prompt("/llm");
		const changed = {
			...f.network("selected"),
			baseUrl: f.network("new-endpoint").baseUrl,
			auth: { kind: "api-key" as const, secret: "fake-replaced" },
		};
		await f.save([changed]);
		select.mockResolvedValueOnce(undefined);
		await session.prompt("/llm");
		await session.prompt("must not send refreshed key to old endpoint");
		expect(f.observed).toHaveLength(0);
		expect(session.messages.at(-1)).toMatchObject({
			role: "assistant",
			stopReason: "error",
			errorMessage: expect.stringContaining("/llm"),
		});
		await session.prompt("/llm");
		await session.prompt("valid replacement");
		expect(f.observed).toEqual([
			{ path: "/new-endpoint/v1/chat/completions", model: "same/model", authorization: "Bearer fake-replaced" },
		]);
		await f.save([{ ...changed, models: [{ ...changed.models[0], id: "replacement-model" }] }]);
		select.mockResolvedValueOnce(undefined);
		await session.prompt("/llm");
		await session.prompt("removed model cannot run");
		expect(f.observed).toHaveLength(1);
	});
	it("serializes selectors, rejects busy agents and cancels without changing the session", async () => {
		const f = await fixture();
		await f.save([f.network("busy")]);
		let finish: (choice: string | undefined) => void = () => {};
		const select = vi.fn<ExtensionUIContext["select"]>(
			() =>
				new Promise((done) => {
					finish = done;
				}),
		);
		const { session, notify } = await f.agent({ select });
		const initial = session.model;
		const command = session.prompt("/llm");
		await vi.waitFor(() => expect(select).toHaveBeenCalledOnce());
		await session.prompt("/llm");
		expect(notify).toHaveBeenLastCalledWith(expect.stringContaining("Wait for"), "warning");
		finish(undefined);
		await command;
		expect(session.model).toBe(initial);
		vi.spyOn(session, "isIdle", "get").mockReturnValue(false);
		await session.prompt("/llm");
		expect(select).toHaveBeenCalledOnce();
		vi.restoreAllMocks();
	});
	it("refuses to refresh during a real response or apply a selection after a response starts", async () => {
		const f = await fixture();
		await f.save([f.network("streaming")]);
		let finishResponse: () => void = () => {};
		let finishSelection: (choice: string | undefined) => void = () => {};
		let selectedLabel = "";
		const select = vi.fn<ExtensionUIContext["select"]>(
			(_title, options) =>
				new Promise((done) => {
					selectedLabel = options[0];
					finishSelection = done;
				}),
		);
		const { session, notify, faux } = await f.agent({ select });
		faux.setResponses([
			async () => {
				await new Promise<void>((done) => {
					finishResponse = done;
				});
				return fauxAssistantMessage("stream finished");
			},
		]);
		const initial = session.model;
		const selection = session.prompt("/llm");
		await vi.waitFor(() => expect(select).toHaveBeenCalledOnce());
		const prompt = session.prompt("wait for local faux");
		await vi.waitFor(() => expect(faux.state.callCount).toBe(1));
		finishSelection(selectedLabel);
		await selection;
		expect(notify).toHaveBeenLastCalledWith(expect.stringContaining("became busy"), "warning");
		await session.prompt("/llm");
		expect(select).toHaveBeenCalledOnce();
		expect(session.model).toBe(initial);
		finishResponse();
		await prompt;
	});
	it("handles non-UI invocation and recovers from invalid startup storage without restarting", async () => {
		const f = await fixture();
		writeFileSync(modelNetworksPath(f.root), "corrupt");
		const select = vi.fn<ExtensionUIContext["select"]>(async (_title, options) => options[0]);
		const { session, services, notify } = await f.agent({ select });
		expect(services.diagnostics).toContainEqual({ type: "warning", message: expect.stringContaining("/web") });
		rmSync(modelNetworksPath(f.root));
		await f.save([f.network("repaired")]);
		await session.bindExtensions({ mode: "print" });
		await session.prompt("/llm");
		expect(notify).toHaveBeenLastCalledWith(expect.stringContaining("interactive UI"), "warning");
		expect(select).not.toHaveBeenCalled();
		await session.bindExtensions({ mode: "tui" });
		await session.prompt("/llm");
		expect(session.model?.provider).toBe("joi-network:repaired");
	});
});
