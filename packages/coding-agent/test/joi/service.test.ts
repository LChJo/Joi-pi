import { randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer, request as httpRequest, type Server } from "node:http";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { afterEach, describe, expect, it } from "vitest";
import { getPackageDir } from "../../src/config.ts";
import { startWebServer } from "../../src/joi/server.ts";
import {
	canonicalRoot,
	ensureWeb,
	inspectWeb,
	rootIdentity,
	serviceDirectory,
	stopWeb,
} from "../../src/joi/service.ts";

describe("Joi resident loopback service", () => {
	const directories: string[] = [];
	const servers: Server[] = [];
	function root(): string {
		const parent = resolve(getPackageDir(), "../../.artifacts/joi-service-tests");
		mkdirSync(parent, { recursive: true });
		const path = canonicalRoot(mkdtempSync(join(parent, "root-")));
		mkdirSync(serviceDirectory(path));
		directories.push(path);
		return path;
	}
	afterEach(async () => {
		for (const server of servers.splice(0)) {
			server.closeAllConnections();
			await new Promise<void>((done) => server.close(() => done()));
		}
		for (const path of directories.splice(0)) {
			await stopWeb(path);
			rmSync(path, { recursive: true, force: true, maxRetries: 20, retryDelay: 50 });
		}
	});
	it("protects reads and writes, exchanges a browser session, and saves a whitelist setting", async () => {
		const path = root();
		const server = await startWebServer(path, randomUUID());
		servers.push(server);
		expect(readFileSync(join(path, "settings.json"), "utf8")).toBe("");
		const descriptor = await inspectWeb(path);
		if (!descriptor) throw new Error("No service");
		const url = `http://127.0.0.1:${descriptor.port}`;
		const headers = { Authorization: `Bearer ${descriptor.token}` };
		expect(server.address()).toMatchObject({ address: "127.0.0.1" });
		expect((await fetch(`${url}/api/identity`)).status).toBe(401);
		expect(
			(await fetch(`${url}/api/settings`, { headers: { ...headers, Origin: "https://evil.example" } })).status,
		).toBe(403);
		const invalidHostStatus = await new Promise<number | undefined>((done, reject) => {
			const request = httpRequest(
				`${url}/api/settings`,
				{ headers: { ...headers, Host: "evil.example" } },
				(response) => {
					response.resume();
					done(response.statusCode);
				},
			);
			request.on("error", reject);
			request.end();
		});
		expect(invalidHostStatus).toBe(403);
		expect(
			(await fetch(`${url}/api/settings`, { headers: { ...headers, "Sec-Fetch-Site": "cross-site" } })).status,
		).toBe(403);
		const exchange = await fetch(`${url}/api/session`, { method: "POST", headers });
		const cookie = exchange.headers.get("set-cookie")?.split(";")[0] ?? "";
		expect(cookie).toMatch(/^joi_session_[a-f0-9-]+=/);
		expect(exchange.headers.get("set-cookie")).toContain("HttpOnly; SameSite=Strict");
		const current = await (await fetch(`${url}/api/settings`, { headers: { Cookie: cookie } })).json();
		const body = JSON.stringify({
			version: current.version,
			rootId: current.rootId,
			revision: current.revision,
			defaultThinkingLevel: "high",
		});
		expect(
			(
				await fetch(`${url}/api/settings`, {
					method: "PUT",
					headers: { Cookie: cookie, "Content-Type": "application/json" },
					body,
				})
			).status,
		).toBe(403);
		const saved = await fetch(`${url}/api/settings`, {
			method: "PUT",
			headers: { Cookie: cookie, Origin: url, "Content-Type": "application/json" },
			body,
		});
		expect(saved.status).toBe(200);
		expect(await saved.json()).toMatchObject({ defaultThinkingLevel: "high", effect: "next-start" });
		const identity = await (await fetch(`${url}/api/identity`, { headers })).text();
		expect(identity).not.toContain(descriptor.token);
		expect(identity).not.toContain(path);
	});
	it("serializes concurrent launchers, reuses the service, stops and recovers a stale descriptor", async () => {
		const path = root();
		const [first, second] = await Promise.all([ensureWeb(path), ensureWeb(path)]);
		expect(first.instanceId).toBe(second.instanceId);
		expect(first.rootId).toBe(rootIdentity(canonicalRoot(join(path, "."))));
		expect((await inspectWeb(path))?.instanceId).toBe(first.instanceId);
		expect(await stopWeb(path)).toBe(true);
		expect(await stopWeb(path)).toBe(false);
		writeFileSync(join(serviceDirectory(path), "service.json"), JSON.stringify(first));
		const replacement = await ensureWeb(path);
		expect(replacement.instanceId).not.toBe(first.instanceId);
	});
	it("does not replace or kill an unknown service at a recorded port", async () => {
		const path = root();
		const known = await ensureWeb(path);
		await stopWeb(path);
		const unknown = createServer((_req, res) => {
			res.end("{}");
		});
		servers.push(unknown);
		await new Promise<void>((done) => unknown.listen(0, "127.0.0.1", done));
		const address = unknown.address();
		if (address === null || typeof address === "string") throw new Error("No port");
		const record = JSON.stringify({ ...known, port: address.port });
		writeFileSync(join(serviceDirectory(path), "service.json"), record);
		await expect(ensureWeb(path)).rejects.toThrow("identity mismatch");
		expect(readFileSync(join(serviceDirectory(path), "service.json"), "utf8")).toBe(record);
		expect(unknown.listening).toBe(true);
		rmSync(join(serviceDirectory(path), "service.json"));
	});
	it("recovers a crashed owned instance after its resident lease expires", async () => {
		const path = root();
		const crashed = await ensureWeb(path);
		expect((await inspectWeb(path))?.instanceId).toBe(crashed.instanceId);
		process.kill(crashed.pid);
		await delay(200);
		const replacement = await ensureWeb(path);
		expect(replacement.instanceId).not.toBe(crashed.instanceId);
	});
	it("rejects an incompatible descriptor without changing its ownership record", async () => {
		const path = root();
		const descriptor = await ensureWeb(path);
		await stopWeb(path);
		const invalid = JSON.stringify({ ...descriptor, version: "incompatible" });
		const file = join(serviceDirectory(path), "service.json");
		writeFileSync(file, invalid);
		await expect(ensureWeb(path)).rejects.toThrow("Unrecognized Joi web descriptor");
		expect(readFileSync(file, "utf8")).toBe(invalid);
		rmSync(file);
	});
	it("keeps browser sessions for distinct configuration roots independent on the same host", async () => {
		const descriptors = [];
		for (let index = 0; index < 2; index++) {
			const path = root();
			servers.push(await startWebServer(path, randomUUID()));
			const descriptor = await inspectWeb(path);
			if (!descriptor) throw new Error("No service");
			descriptors.push(descriptor);
		}
		const cookies = await Promise.all(
			descriptors.map(async (descriptor) => {
				const response = await fetch(`http://127.0.0.1:${descriptor.port}/api/session`, {
					method: "POST",
					headers: { Authorization: `Bearer ${descriptor.token}` },
				});
				return response.headers.get("set-cookie")?.split(";")[0] ?? "";
			}),
		);
		expect(cookies[0].split("=")[0]).not.toBe(cookies[1].split("=")[0]);
		for (const descriptor of descriptors) {
			const response = await fetch(`http://127.0.0.1:${descriptor.port}/api/settings`, {
				headers: { Cookie: cookies.join("; ") },
			});
			expect(response.status).toBe(200);
			expect(await response.json()).toMatchObject({ rootId: descriptor.rootId });
		}
	});
});
