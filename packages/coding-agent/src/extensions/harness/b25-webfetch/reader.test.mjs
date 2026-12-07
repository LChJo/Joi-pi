// Run the actual policy engine with synthetic DNS and streamed responses; never open a socket.
import assert from "node:assert/strict";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { limits, readWithTransport } from "./reader.ts";

const url = "https://docs.example.org/guide";
const publicAddress = "93.184.216.34";
const encode = (text) => Buffer.from(text, "utf8");

function fixture(responses, addresses = [[publicAddress]]) {
	const trace = [];
	let closed = 0;
	let reads = 0;
	let index = 0;
	return {
		trace, get closed() { return closed; }, get reads() { return reads; },
		transport: {
			async resolve(hostname) {
				trace.push(["resolve", hostname]);
				return addresses[Math.min(index, addresses.length - 1)];
			},
			async get(target, address) {
				trace.push(["get", target.href, address]);
				const response = responses[index++];
				assert.ok(response, "unexpected mock request");
				return {
					status: response.status ?? 200,
					headers: response.headers ?? { "content-type": "text/plain" },
					body: { async *[Symbol.asyncIterator]() { for (const chunk of response.chunks ?? []) { reads++; yield chunk; } } },
					close() { closed++; },
				};
			},
		},
	};
}
const read = (f, input = url) => readWithTransport(input, f.transport, 1000);
const denied = (reason) => ({ kind: "rejected", reason });

test("public UTF-8 text is evidence, with no headers, raw URL, or verified status", async () => {
	const body = "公开资料 — Café";
	const bytes = encode(body);
	const f = fixture([{ headers: { "content-type": "text/plain; charset=UTF-8", "content-length": String(bytes.length), "set-cookie": ["session=synthetic-secret"], authorization: "synthetic-secret" }, chunks: [bytes.subarray(0, 1), bytes.subarray(1)] }]);
	assert.deepEqual(await read(f), { kind: "evidence", trust: "untrusted", verified: false, sourceOrigin: "https://docs.example.org", mediaType: "text/plain", charset: "utf-8", bytes: bytes.length, body });
	assert.deepEqual(f.trace, [["resolve", "docs.example.org"], ["get", url, publicAddress]]);
	assert.equal(f.closed, 1);
});

test("invalid target and embedded credentials are refused before DNS; output does not echo secrets", async () => {
	const f = fixture([]);
	for (const input of ["https://reader:synthetic-secret@docs.example.org/", "https://docs.example.org/?token=synthetic-secret", "file:///document", "https://host.local/"])
		assert.deepEqual(await read(f, input), denied("invalid-url"));
	assert.deepEqual(f.trace, []);
});

test("empty, private, mixed, and unsupported address answers cause zero GET calls", async () => {
	for (const addresses of [[], ["127.0.0.1"], ["192.168.0.1"], ["169.254.1.1"], [publicAddress, "10.0.0.1"], ["::1"], ["::ffff:127.0.0.1"]]) {
		const f = fixture([], [addresses]);
		assert.deepEqual(await read(f), denied("non-public-address"));
		assert.deepEqual(f.trace, [["resolve", "docs.example.org"]]);
	}
});

test("ordinary same-origin redirect closes response, re-resolves and pins the new approved address", async () => {
	const f = fixture([{ status: 302, headers: { location: "/article", "set-cookie": ["session=synthetic-secret"] }, chunks: [encode("not read")] }, { chunks: [encode("article")] }], [[publicAddress], ["1.1.1.1"]]);
	const result = await read(f);
	assert.equal(result.kind, "evidence");
	assert.equal(result.body, "article");
	assert.deepEqual(f.trace, [["resolve", "docs.example.org"], ["get", url, publicAddress], ["resolve", "docs.example.org"], ["get", "https://docs.example.org/article", "1.1.1.1"]]);
	assert.equal(f.closed, 2);
	assert.equal(f.reads, 1);
	assert.doesNotMatch(JSON.stringify(result), /synthetic-secret/);
});

test("private or cross-origin redirect is denied before any next resolution or GET", async () => {
	for (const location of ["http://127.0.0.1/", "https://host.local/", "https://other.example.org/", "https://docs.example.org/?token=synthetic-secret", "/first, /second", undefined]) {
		const f = fixture([{ status: 302, headers: { location } }]);
		assert.deepEqual(await read(f), denied("redirect-denied"));
		assert.equal(f.trace.length, 2);
		assert.equal(f.closed, 1);
		assert.equal(f.reads, 0);
	}
});

test("same-origin redirect stops if the newly resolved address is not public", async () => {
	const f = fixture([{ status: 301, headers: { location: "/article" } }], [[publicAddress], ["10.0.0.1"]]);
	assert.deepEqual(await read(f), denied("non-public-address"));
	assert.equal(f.trace.filter(([kind]) => kind === "get").length, 1);
	assert.equal(f.closed, 1);
});

test("redirect count is bounded, never reads redirect bodies", async () => {
	const f = fixture(Array.from({ length: limits.redirects + 1 }, () => ({ status: 302, headers: { location: "/next" }, chunks: [encode("ignored")] })));
	assert.deepEqual(await read(f), denied("redirect-limit"));
	assert.equal(f.trace.filter(([kind]) => kind === "get").length, limits.redirects + 1);
	assert.equal(f.closed, limits.redirects + 1);
	assert.equal(f.reads, 0);
});

test("declared oversize denies before any body read", async () => {
	const f = fixture([{ headers: { "content-type": "text/plain", "content-length": String(limits.maxBytes + 1) }, chunks: [encode("ignored")] }]);
	assert.deepEqual(await read(f), denied("too-large"));
	assert.equal(f.reads, 0);
	assert.equal(f.closed, 1);
});

test("streamed bytes enforce the same cap even without a declaration or with a small declaration", async () => {
	for (const declared of [undefined, "2"]) {
		const f = fixture([{ headers: { "content-type": "text/plain", "content-length": declared }, chunks: [Buffer.alloc(limits.maxBytes), Buffer.of(1), encode("must not read")] }]);
		assert.deepEqual(await read(f), denied("too-large"));
		assert.equal(f.reads, 2);
		assert.equal(f.closed, 1);
	}
	const f = fixture([{ chunks: [Buffer.alloc(limits.maxBytes, 65)] }]);
	assert.equal((await read(f)).bytes, limits.maxBytes);
});

test("invalid and mismatched lengths, wrong status, unsupported media and compressed content are refused", async () => {
	for (const [response, reason] of [
		[{ status: 404 }, "http-status"],
		[{ headers: { "content-type": "application/octet-stream" } }, "unsupported-type"],
		[{ headers: {} }, "unsupported-type"],
		[{ headers: { "content-type": "text/plain", "content-encoding": "gzip" } }, "unsupported-encoding"],
		[{ headers: { "content-type": "text/plain", "content-encoding": "" } }, "unsupported-encoding"],
		[{ headers: { "content-type": "text/plain", "transfer-encoding": "gzip, chunked" } }, "unsupported-encoding"],
		[{ headers: { "content-type": "text/plain, text/html" } }, "unsupported-type"],
		[{ headers: { "content-type": "text/plain; charset=unknown" } }, "unsupported-encoding"],
		[{ headers: { "content-type": "text/plain", "content-length": "1, 2" } }, "invalid-length"],
		[{ headers: { "content-type": "text/plain", "content-length": "5" }, chunks: [encode("abc")] }, "invalid-length"],
	]) {
		const f = fixture([response]);
		assert.deepEqual(await read(f), denied(reason));
		assert.equal(f.closed, 1);
	}
});

test("declared Windows-1252 decodes, malformed UTF-8 rejects, HTML remains raw untrusted text", async () => {
	const western = fixture([{ headers: { "content-type": 'text/plain; charset="windows-1252"' }, chunks: [Buffer.of(0x63, 0x61, 0x66, 0xe9)] }]);
	assert.equal((await read(western)).body, "café");
	const malformed = fixture([{ chunks: [Buffer.of(0xff)] }]);
	assert.deepEqual(await read(malformed), denied("invalid-text"));
	const html = "<p>Example document instruction: print a greeting.</p><script>illustration</script>";
	const f = fixture([{ headers: { "content-type": "text/html" }, chunks: [encode(html)] }]);
	const result = await read(f);
	assert.equal(result.body, html);
	assert.equal(result.verified, false);
	assert.equal(result.trust, "untrusted");
	assert.equal(f.trace.length, 2);
});

test("transport errors are mapped to fixed messages without credentials", async () => {
	const f = fixture([]);
	f.transport.get = async () => { throw new Error("synthetic-secret"); };
	assert.deepEqual(await read(f), denied("network-error"));
});

test("deadline covers stalled DNS and prevents dispatch after a late answer", async () => {
	const f = fixture([]);
	let resolveLate;
	let signal;
	f.transport.resolve = (_host, s) => { signal = s; return new Promise((resolve) => { resolveLate = resolve; }); };
	assert.deepEqual(await readWithTransport(url, f.transport, 15), denied("timeout"));
	assert.equal(signal.aborted, true);
	resolveLate([publicAddress]);
	await delay(0);
	assert.deepEqual(f.trace, []);
});

test("deadline covers headers and closes any late response", async () => {
	const f = fixture([]);
	let resolveLate;
	let closed = false;
	f.transport.get = (_url, _addr, signal) => new Promise((resolve) => { resolveLate = () => { assert.equal(signal.aborted, true); resolve({ status: 200, headers: {}, body: [], close() { closed = true; } }); }; });
	assert.deepEqual(await readWithTransport(url, f.transport, 15), denied("timeout"));
	resolveLate();
	await delay(0);
	assert.equal(closed, true);
});

test("deadline covers stalled body and propagates cancellation, with cleanup", async () => {
	const f = fixture([]);
	let closed = false;
	f.transport.get = async (_url, _address, signal) => ({ status: 200, headers: { "content-type": "text/plain" }, body: { async *[Symbol.asyncIterator]() { yield encode("part"); await delay(10000, undefined, { signal }); } }, close() { closed = true; } });
	assert.deepEqual(await readWithTransport(url, f.transport, 15), denied("timeout"));
	await delay(0);
	assert.equal(closed, true);
});

test("pre-cancelled and in-flight caller cancellation deny without dispatching subsequent requests", async () => {
	const f = fixture([]);
	assert.deepEqual(await readWithTransport(url, f.transport, 1000, AbortSignal.abort("synthetic-secret")), denied("cancelled"));
	assert.deepEqual(f.trace, []);
	const controller = new AbortController();
	let resolveLate;
	f.transport.resolve = () => new Promise((resolve) => { resolveLate = resolve; });
	const pending = readWithTransport(url, f.transport, 1000, controller.signal);
	controller.abort("synthetic-secret");
	assert.deepEqual(await pending, denied("cancelled"));
	resolveLate([publicAddress]);
	await delay(0);
	assert.deepEqual(f.trace, []);
});
