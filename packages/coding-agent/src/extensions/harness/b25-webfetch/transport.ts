// Direct, credential-free transport using a previously validated numeric address.
import { Resolver } from "node:dns/promises";
import http, { type IncomingHttpHeaders } from "node:http";
import https from "node:https";

export interface PageResponse {
	status: number;
	headers: IncomingHttpHeaders;
	body: AsyncIterable<Uint8Array>;
	close(): void;
}

export interface PageTransport {
	resolve(hostname: string, signal: AbortSignal): Promise<string[]>;
	get(url: URL, address: string, signal: AbortSignal): Promise<PageResponse>;
}

/** Resolve only A records, then dial the exact approved address without a second lookup. */
export const directTransport: PageTransport = {
	async resolve(hostname, signal) {
		signal.throwIfAborted();
		const resolver = new Resolver();
		const cancel = () => resolver.cancel();
		signal.addEventListener("abort", cancel, { once: true });
		try {
			return await resolver.resolve4(`${hostname}.`);
		} finally {
			signal.removeEventListener("abort", cancel);
		}
	},
	get(url, address, signal) {
		signal.throwIfAborted();
		const secure = url.protocol === "https:";
		// Own the agent; neither a global agent nor environment proxy settings should route the request.
		const agent = secure ? new https.Agent({ keepAlive: false }) : new http.Agent({ keepAlive: false });
		const options: https.RequestOptions = {
			protocol: url.protocol,
			hostname: address,
			port: secure ? 443 : 80,
			method: "GET",
			path: url.pathname,
			agent,
			signal,
			maxHeaderSize: 16 * 1024,
			insecureHTTPParser: false,
			joinDuplicateHeaders: true,
			headers: {
				Host: url.hostname,
				Accept: "text/plain, text/html, text/markdown",
				"Accept-Encoding": "identity",
				"User-Agent": "Harness-Public-Reader/1",
			},
			// Preserve the DNS name for TLS identity checking even though the socket uses a numeric IP.
			...(secure ? { servername: url.hostname, rejectUnauthorized: true } : {}),
		};
		return new Promise((resolve, reject) => {
			try {
				const request = (secure ? https : http).request(options, (response) => {
					// A stream can fail between headers and the first read; the iterator will observe that failure.
					response.on("error", () => {});
					resolve({
						status: response.statusCode ?? 0,
						headers: response.headers,
						body: response,
						close() {
							response.destroy();
							agent.destroy();
						},
					});
				});
				request.on("error", (error) => {
					agent.destroy();
					reject(error);
				});
				request.on("upgrade", (_response, socket) => {
					socket.destroy();
					agent.destroy();
					reject(new Error("Protocol upgrade is not a page response"));
				});
				request.end();
			} catch (error) {
				agent.destroy();
				reject(error);
			}
		});
	},
};
