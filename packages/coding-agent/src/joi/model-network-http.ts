// Preserve HTTP header spelling and framing for literal LAN model gateways.
import { request as httpRequest, type IncomingMessage } from "node:http";
import { request as httpsRequest } from "node:https";
import { isIP } from "node:net";
import { pipeline, Readable } from "node:stream";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";

/** Use the same explicit LAN gateway transport as Joi desktop; public endpoints retain native fetch. */
export function modelNetworkHttpFetch(baseUrl: string): typeof fetch | undefined {
	const endpoint = new URL(baseUrl);
	if (isIP(endpoint.hostname) !== 4) return undefined;
	const [first, second] = endpoint.hostname.split(".").map(Number);
	if (
		!(
			first === 10 ||
			(first === 172 && second >= 16 && second <= 31) ||
			(first === 192 && second === 168) ||
			endpoint.hostname === "127.0.0.1"
		)
	)
		return undefined;
	return async (input, init) => {
		const request = new Request(input, init);
		let url = new URL(request.url);
		let method = request.method;
		let body = request.body === null ? undefined : Buffer.from(await request.arrayBuffer());
		const headers = new Headers(request.headers);
		for (let redirects = 0; ; redirects++) {
			if (url.origin !== endpoint.origin || url.username || url.password)
				throw new TypeError("Model network redirect changed origin");
			request.signal.throwIfAborted();
			const incoming = await send(url, method, headers, body, request.signal);
			const status = incoming.statusCode ?? 500;
			const location = incoming.headers.location;
			if (![301, 302, 303, 307, 308].includes(status) || !location || request.redirect === "manual") {
				return responseFrom(incoming, url, redirects > 0, method);
			}
			incoming.destroy();
			if (request.redirect === "error" || redirects >= 20) throw new TypeError("Model network redirect rejected");
			if ((status === 303 && method !== "HEAD") || ((status === 301 || status === 302) && method === "POST")) {
				method = "GET";
				body = undefined;
				headers.delete("content-type");
			}
			url = new URL(location, url);
		}
	};
}

function send(
	url: URL,
	method: string,
	headers: Headers,
	body: Buffer | undefined,
	signal: AbortSignal,
): Promise<IncomingMessage> {
	const wire = Object.fromEntries(headers);
	for (const name of [
		"authorization",
		"content-type",
		"content-length",
		"transfer-encoding",
		"host",
		"connection",
		"accept-encoding",
	])
		delete wire[name];
	// Some LAN forwarders incorrectly depend on canonical casing and explicit body length.
	wire.Host = url.host;
	wire.Connection = "close";
	wire["Accept-Encoding"] = "identity";
	const authorization = headers.get("authorization");
	if (authorization !== null) wire.Authorization = authorization;
	const contentType = headers.get("content-type");
	if (contentType !== null) wire["Content-Type"] = contentType;
	if (body !== undefined) wire["Content-Length"] = String(body.length);
	return new Promise((resolve, reject) => {
		const request = (url.protocol === "https:" ? httpsRequest : httpRequest)(
			url,
			{ method, headers: wire, signal, agent: false },
			resolve,
		);
		request.once("error", reject);
		request.end(body);
	});
}

function responseFrom(incoming: IncomingMessage, url: URL, redirected: boolean, method: string): Response {
	const headers = new Headers();
	for (const [name, value] of Object.entries(incoming.headers)) {
		if (value === undefined) continue;
		for (const item of Array.isArray(value) ? value : [value]) headers.append(name, item);
	}
	const status = incoming.statusCode ?? 500;
	const noBody = method === "HEAD" || status === 204 || status === 205 || status === 304;
	let stream: Readable = incoming;
	if (noBody) incoming.resume();
	else {
		const encoding = headers.get("content-encoding");
		const decoder =
			encoding === "gzip"
				? createGunzip()
				: encoding === "deflate"
					? createInflate()
					: encoding === "br"
						? createBrotliDecompress()
						: undefined;
		if (decoder) {
			stream = decoder;
			pipeline(incoming, decoder, () => {
				/* The response stream delivers errors to its consumer. */
			});
			headers.delete("content-encoding");
			headers.delete("content-length");
		}
	}
	const response = new Response(noBody ? null : (Readable.toWeb(stream) as ReadableStream<Uint8Array>), {
		status,
		statusText: incoming.statusMessage ?? "",
		headers,
	});
	Object.defineProperties(response, { url: { value: url.href }, redirected: { value: redirected } });
	return response;
}
