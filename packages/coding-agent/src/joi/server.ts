// Serve a narrowly scoped authenticated configuration page on IPv4 loopback only.
import { randomBytes, timingSafeEqual } from "node:crypto";
import { closeSync, openSync, readFileSync } from "node:fs";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { join } from "node:path";
import lockfile from "proper-lockfile";
import { getJoiWebDir, PACKAGE_NAME, VERSION } from "../config.ts";
import { harnessEmbedUrl } from "./harness-runtime.ts";
import { discoverModelCapabilities, discoverModelProtocol } from "./model-network-capabilities.ts";
import { modelNetworkPresets } from "./model-network-runtime.ts";
import { readModelNetworks, saveModelNetworks } from "./model-networks.ts";
import { publishDescriptor, serviceDirectory, type WebDescriptor } from "./service.ts";
import { readThinkingSettings, saveThinkingSettings, WebError } from "./settings.ts";

/** Bind a resident server and publish its identity only once its static resources and listener are ready. */
export async function startWebServer(root: string, instanceId: string): Promise<Server> {
	// A server-owned lease prevents late startup or a lost launcher from publishing two live instances.
	const directory = serviceDirectory(root);
	const release = await lockfile.lock(directory, {
		lockfilePath: join(directory, "resident.lock"),
		stale: 5000,
		update: 1000,
		retries: { retries: 30, minTimeout: 200, maxTimeout: 200, factor: 1 },
	});
	let html: Buffer;
	let script: Buffer;
	try {
		html = readFileSync(join(getJoiWebDir(), "index.html"));
		script = readFileSync(join(getJoiWebDir(), "app.js"));
		// Pi reads under its file lock when the file exists; establish that before launching the first agent.
		closeSync(openSync(join(root, "settings.json"), "a", 0o600));
	} catch (error) {
		await release();
		throw error;
	}
	let descriptor: WebDescriptor;
	const sessions = new Map<string, number>();
	// Cookies ignore TCP ports, so independent configuration roots need distinct browser session names.
	const cookieName = `joi_session_${instanceId}`;
	const startedAt = new Date().toISOString();
	const server = createServer((request, response) => {
		void handle(request, response).catch((error: unknown) => {
			if (response.headersSent) {
				response.destroy();
				return;
			}
			response.statusCode = error instanceof WebError ? error.status : 500;
			response.setHeader("Content-Type", "application/json");
			response.end(JSON.stringify({ error: error instanceof WebError ? error.message : "Web request failed" }));
		});
	});
	server.once("close", () => {
		void release().catch(() => {});
	});
	server.requestTimeout = 5000;
	server.headersTimeout = 5000;
	try {
		await new Promise<void>((resolve, reject) => {
			server.once("error", reject);
			server.listen(0, "127.0.0.1", () => {
				server.off("error", reject);
				resolve();
			});
		});
	} catch (error) {
		await release();
		throw error;
	}
	const address = server.address();
	if (address === null || typeof address === "string") throw new Error("Expected loopback TCP listener");
	try {
		descriptor = publishDescriptor(root, instanceId, address.port);
	} catch (error) {
		server.close();
		throw error;
	}
	return server;

	async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
		const host = `127.0.0.1:${descriptor.port}`;
		const origin = `http://${host}`;
		response.setHeader("Cache-Control", "no-store");
		response.setHeader("X-Content-Type-Options", "nosniff");
		response.setHeader("Referrer-Policy", "no-referrer");
		response.setHeader(
			"Content-Security-Policy",
			"default-src 'self'; style-src 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-src http://127.0.0.1:*; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
		);
		if (
			request.headers.host !== host ||
			(request.headers.origin !== undefined && request.headers.origin !== origin) ||
			(request.headers["sec-fetch-site"] !== undefined &&
				!["same-origin", "none"].includes(String(request.headers["sec-fetch-site"])))
		) {
			throw new WebError(403, "Cross-site request refused");
		}
		const path = request.url;
		if (request.method === "GET" && (path === "/" || path === "/app.js")) {
			response.setHeader(
				"Content-Type",
				path === "/" ? "text/html; charset=utf-8" : "text/javascript; charset=utf-8",
			);
			response.end(path === "/" ? html : script);
			return;
		}
		const authorization = request.headers.authorization;
		const candidate = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "";
		const bearer =
			/^[a-f0-9]{64}$/.test(candidate) && timingSafeEqual(Buffer.from(candidate), Buffer.from(descriptor.token));
		const cookie = request.headers.cookie
			?.split(";")
			.map((part) => part.trim())
			.find((part) => part.startsWith(`${cookieName}=`))
			?.slice(cookieName.length + 1);
		const session = cookie !== undefined && (sessions.get(cookie) ?? 0) > Date.now();
		if (!bearer && !session) throw new WebError(401, "Open the authenticated URL from joi web status");
		if (request.method !== "GET" && !bearer && request.headers.origin !== origin)
			throw new WebError(403, "Same-origin confirmation required");
		response.setHeader("Content-Type", "application/json");
		if (path === "/api/session" && request.method === "POST" && bearer) {
			for (const [key, expires] of sessions) if (expires < Date.now()) sessions.delete(key);
			if (sessions.size >= 32) sessions.delete(sessions.keys().next().value ?? "");
			const key = randomBytes(32).toString("hex");
			sessions.set(key, Date.now() + 8 * 60 * 60 * 1000);
			response.setHeader("Set-Cookie", `${cookieName}=${key}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=28800`);
			response.end(JSON.stringify({ authenticated: true }));
		} else if (path === "/api/identity" && request.method === "GET") {
			response.end(
				JSON.stringify({
					protocol: descriptor.protocol,
					version: VERSION,
					package: PACKAGE_NAME,
					instanceId,
					rootId: descriptor.rootId,
					status: "ready",
					startedAt,
					listener: "127.0.0.1",
					scope: "global default; next agent start",
					precedence:
						"CLI/model thinking > restored session or trusted project > global default > Pi fallback; model capability can clamp levels",
					modelAvailability: "Not remotely verified; no inference session is created by this page",
				}),
			);
		} else if (path === "/api/harness-web" && request.method === "POST") {
			try {
				response.end(JSON.stringify({ url: await harnessEmbedUrl(origin, root) }));
			} catch {
				throw new WebError(
					503,
					"Joi's embedded HarnessL3 Web is unavailable. Check the bundled runtime and its resident service.",
				);
			}
		} else if (path === "/api/model-network-presets" && request.method === "GET") {
			response.end(JSON.stringify(modelNetworkPresets()));
		} else if (path === "/api/model-network-capabilities" && request.method === "POST") {
			response.end(JSON.stringify(await discoverModelCapabilities(root, await readJson(request, 65536))));
		} else if (path === "/api/model-network-protocol" && request.method === "POST") {
			response.end(JSON.stringify(await discoverModelProtocol(root, await readJson(request, 65536))));
		} else if (path === "/api/model-networks" && request.method === "GET") {
			response.end(JSON.stringify(readModelNetworks(root)));
		} else if (path === "/api/model-networks" && request.method === "PUT") {
			response.end(JSON.stringify(await saveModelNetworks(root, await readJson(request, 1024 * 1024))));
		} else if (path === "/api/settings" && request.method === "GET") {
			response.end(JSON.stringify(readThinkingSettings(root, descriptor.rootId)));
		} else if (path === "/api/settings" && request.method === "PUT") {
			response.end(
				JSON.stringify(await saveThinkingSettings(root, descriptor.rootId, await readJson(request, 4096))),
			);
		} else if (path === "/api/stop" && request.method === "POST" && bearer) {
			response.end(JSON.stringify({ stopping: true, instanceId }));
			server.close();
			server.closeAllConnections();
		} else throw new WebError(404, "Unknown operation");
	}
}

async function readJson(request: IncomingMessage, limit: number): Promise<unknown> {
	if (request.headers["content-type"] !== "application/json") throw new WebError(415, "Expected application/json");
	const chunks: Buffer[] = [];
	let size = 0;
	for await (const chunk of request) {
		const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
		size += bytes.length;
		if (size > limit) throw new WebError(413, "Request is too large");
		chunks.push(bytes);
	}
	try {
		return JSON.parse(Buffer.concat(chunks).toString("utf8"));
	} catch {
		throw new WebError(400, "Invalid JSON");
	}
}
