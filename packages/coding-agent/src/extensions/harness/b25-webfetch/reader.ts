// Read bounded public text as untrusted evidence; never return transport errors or response headers.
import { isPublicAddress, parsePublicUrl, redirectTarget } from "./policy.ts";
import { directTransport, type PageResponse, type PageTransport } from "./transport.ts";

export const limits = Object.freeze({ timeoutMs: 15000, maxBytes: 128 * 1024, redirects: 3 });

type Rejection =
	| "invalid-url"
	| "non-public-address"
	| "redirect-denied"
	| "redirect-limit"
	| "http-status"
	| "unsupported-type"
	| "unsupported-encoding"
	| "invalid-length"
	| "too-large"
	| "invalid-text"
	| "timeout"
	| "cancelled"
	| "network-error";

export type PageResult =
	| {
			kind: "evidence";
			trust: "untrusted";
			verified: false;
			sourceOrigin: string;
			mediaType: string;
			charset: string;
			bytes: number;
			body: string;
	  }
	| { kind: "rejected"; reason: Rejection };

/** Read a single public page under a deadline covering DNS, connection, redirects and the complete body. */
export function readPublicPage(input: string, signal?: AbortSignal): Promise<PageResult> {
	return readWithTransport(input, directTransport, limits.timeoutMs, signal);
}

/** Shared policy engine; transport is an internal seam for deterministic offline tests. */
export async function readWithTransport(
	input: string,
	transport: PageTransport,
	timeoutMs: number,
	signal?: AbortSignal,
): Promise<PageResult> {
	if (signal?.aborted) return rejected("cancelled");
	const url = parsePublicUrl(input);
	if (!url) return rejected("invalid-url");
	const controller = new AbortController();
	let timer: ReturnType<typeof setTimeout> | undefined;
	let cancel = () => {};
	try {
		const interrupted = new Promise<PageResult>((resolve) => {
			cancel = () => {
				resolve(rejected("cancelled"));
				controller.abort();
			};
			signal?.addEventListener("abort", cancel, { once: true });
			timer = setTimeout(() => {
				resolve(rejected("timeout"));
				controller.abort();
			}, timeoutMs);
		});
		return await Promise.race([interrupted, readHops(url, transport, controller.signal)]);
	} catch {
		return rejected("network-error");
	} finally {
		clearTimeout(timer);
		signal?.removeEventListener("abort", cancel);
		controller.abort();
	}
}

async function readHops(url: URL, transport: PageTransport, signal: AbortSignal): Promise<PageResult> {
	for (let redirects = 0; ; redirects++) {
		signal.throwIfAborted();
		const addresses = await transport.resolve(url.hostname, signal);
		signal.throwIfAborted();
		if (!addresses.length || addresses.some((address) => !isPublicAddress(address)))
			return rejected("non-public-address");
		const response = await transport.get(url, addresses[0], signal);
		try {
			signal.throwIfAborted();
			if ([301, 302, 303, 307, 308].includes(response.status)) {
				if (redirects >= limits.redirects) return rejected("redirect-limit");
				const location = response.headers.location;
				const next = location && redirectTarget(url, location);
				if (!next) return rejected("redirect-denied");
				url = next;
				continue;
			}
			if (response.status !== 200) return rejected("http-status");
			return await readBody(url, response, signal);
		} finally {
			response.close();
		}
	}
}

async function readBody(url: URL, response: PageResponse, signal: AbortSignal): Promise<PageResult> {
	const { headers } = response;
	const encoding = headers["content-encoding"];
	const transfer = headers["transfer-encoding"];
	if (
		(encoding !== undefined && encoding.toLowerCase() !== "identity") ||
		(transfer !== undefined && transfer.toLowerCase() !== "chunked")
	)
		return rejected("unsupported-encoding");
	// Restrict to textual media and a small explicit charset set; no sniffing or HTML execution.
	const match = /^(text\/(?:plain|html|markdown))(?:\s*;\s*charset\s*=\s*(?:"([a-z0-9-]+)"|([a-z0-9-]+)))?\s*$/i.exec(
		headers["content-type"] ?? "",
	);
	if (!match) return rejected("unsupported-type");
	const charset = (match[2] ?? match[3] ?? "utf-8").toLowerCase();
	if (!["utf-8", "utf8", "windows-1252", "iso-8859-1"].includes(charset)) return rejected("unsupported-encoding");
	const declared = headers["content-length"];
	if (declared !== undefined && !/^\d+$/.test(declared)) return rejected("invalid-length");
	if (declared !== undefined && Number(declared) > limits.maxBytes) return rejected("too-large");
	const chunks: Uint8Array[] = [];
	let bytes = 0;
	for await (const chunk of response.body) {
		signal.throwIfAborted();
		bytes += chunk.byteLength;
		if (bytes > limits.maxBytes) return rejected("too-large");
		chunks.push(chunk);
	}
	signal.throwIfAborted();
	if (declared !== undefined && Number(declared) !== bytes) return rejected("invalid-length");
	try {
		const body = new TextDecoder(charset, { fatal: true }).decode(Buffer.concat(chunks, bytes));
		return {
			kind: "evidence",
			trust: "untrusted",
			verified: false,
			sourceOrigin: url.origin,
			mediaType: match[1].toLowerCase(),
			charset,
			bytes,
			body,
		};
	} catch {
		return rejected("invalid-text");
	}
}

function rejected(reason: Rejection): PageResult {
	return { kind: "rejected", reason };
}
