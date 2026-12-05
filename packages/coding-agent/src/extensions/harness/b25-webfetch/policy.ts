// Restrict read targets and classify addresses before any connection is made.
import { BlockList, isIP } from "node:net";

const nonPublic = new BlockList();
for (const [network, prefix] of [
	["0.0.0.0", 8],
	["10.0.0.0", 8],
	["100.64.0.0", 10],
	["127.0.0.0", 8],
	["169.254.0.0", 16],
	["172.16.0.0", 12],
	["192.0.0.0", 24],
	["192.0.2.0", 24],
	["192.88.99.0", 24],
	["192.168.0.0", 16],
	["198.18.0.0", 15],
	["198.51.100.0", 24],
	["203.0.113.0", 24],
	["224.0.0.0", 3],
] as const)
	nonPublic.addSubnet(network, prefix);

/** Only globally routable IPv4 candidates are eligible; IPv6 is deliberately unsupported. */
export function isPublicAddress(address: string): boolean {
	return isIP(address) === 4 && !nonPublic.check(address);
}

const invalidUrlChars = /[\s\x00-\x1f\x7f\\?#]/u;
const localSuffixes = /(?:^|\.)(?:localhost|local|internal|lan|corp|home|arpa|onion|test|invalid|example)$/i;

/** Accept only public-intended DNS names, default ports, and credential-free URL syntax. */
export function parsePublicUrl(input: string): URL | undefined {
	if (input.length > 2048 || invalidUrlChars.test(input)) return undefined;
	// Check the raw authority too: normalization can erase empty credential fields.
	const authority = /^https?:\/\/([a-z0-9.-]+(?::[0-9]+)?)(?:\/|$)/i.exec(input);
	if (!authority) return undefined;
	try {
		const url = new URL(input);
		const host = url.hostname;
		if (url.port || url.username || url.password || isIP(host) || host.length > 253 || localSuffixes.test(host))
			return undefined;
		const labels = host.split(".");
		if (labels.length < 2 || labels.some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)))
			return undefined;
		return url;
	} catch {
		return undefined;
	}
}

/** Follow relative or absolute same-origin references only, and revalidate the resulting URL. */
export function redirectTarget(current: URL, location: string): URL | undefined {
	if (!location || invalidUrlChars.test(location) || location.startsWith("//")) return undefined;
	try {
		const next = parsePublicUrl(/^[a-z][a-z0-9+.-]*:/i.test(location) ? location : new URL(location, current).href);
		return next?.origin === current.origin ? next : undefined;
	} catch {
		return undefined;
	}
}
