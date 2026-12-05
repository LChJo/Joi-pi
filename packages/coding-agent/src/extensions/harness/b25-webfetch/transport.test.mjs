// Exercise native adapter construction using mocked Node APIs; no DNS packet or socket is created.
import assert from "node:assert/strict";
import { Resolver } from "node:dns/promises";
import { EventEmitter } from "node:events";
import http from "node:http";
import https from "node:https";
import { PassThrough } from "node:stream";
import { test } from "node:test";
import { directTransport } from "./transport.ts";

test("resolver uses a fully qualified A lookup and can cancel", async (t) => {
	const controller = new AbortController();
	let complete;
	const lookup = t.mock.method(Resolver.prototype, "resolve4", () => new Promise((resolve) => { complete = resolve; }));
	const cancel = t.mock.method(Resolver.prototype, "cancel", () => { complete([]); });
	const pending = directTransport.resolve("docs.example.org", controller.signal);
	assert.deepEqual(lookup.mock.calls[0].arguments, ["docs.example.org."]);
	controller.abort();
	assert.deepEqual(await pending, []);
	assert.equal(cancel.mock.callCount(), 1);
});

for (const protocol of ["https:", "http:"]) {
	test(`${protocol} native request uses pinned numeric address, fixed headers and owned agent`, async (t) => {
		const secure = protocol === "https:";
		const controller = new AbortController();
		const api = secure ? https : http;
		const mockRequest = t.mock.method(api, "request", (options, callback) => {
			const request = new EventEmitter();
			request.end = () => {
				const response = new PassThrough();
				response.statusCode = 200;
				response.headers = { "content-type": "text/plain" };
				callback(response);
				response.end("public text");
			};
			return request;
		});
		const response = await directTransport.get(new URL(`${protocol}//docs.example.org/guide`), "93.184.216.34", controller.signal);
		const [options] = mockRequest.mock.calls[0].arguments;
		assert.equal(mockRequest.mock.callCount(), 1);
		assert.equal(options.hostname, "93.184.216.34");
		assert.equal(options.port, secure ? 443 : 80);
		assert.equal(options.path, "/guide");
		assert.equal(options.method, "GET");
		assert.equal(options.signal, controller.signal);
		assert.equal(options.maxHeaderSize, 16384);
		assert.equal(options.insecureHTTPParser, false);
		assert.equal(options.joinDuplicateHeaders, true);
		assert.notEqual(options.agent, api.globalAgent);
		assert.equal(options.agent.options.keepAlive, false);
		assert.equal(options.agent.options.proxyEnv, undefined);
		assert.deepEqual(options.headers, { Host: "docs.example.org", Accept: "text/plain, text/html, text/markdown", "Accept-Encoding": "identity", "User-Agent": "Harness-Public-Reader/1" });
		assert.equal(options.auth, undefined);
		if (secure) {
			assert.equal(options.servername, "docs.example.org");
			assert.equal(options.rejectUnauthorized, true);
		}
		const chunks = [];
		for await (const chunk of response.body) chunks.push(chunk);
		assert.equal(Buffer.concat(chunks).toString(), "public text");
		response.close();
		assert.equal(response.body.destroyed, true);
	});
}

test("protocol upgrade is refused and the simulated socket is destroyed", async (t) => {
	let destroyed = false;
	t.mock.method(https, "request", () => {
		const request = new EventEmitter();
		request.end = () => request.emit("upgrade", {}, { destroy() { destroyed = true; } });
		return request;
	});
	await assert.rejects(directTransport.get(new URL("https://docs.example.org/guide"), "93.184.216.34", new AbortController().signal));
	assert.equal(destroyed, true);
});
