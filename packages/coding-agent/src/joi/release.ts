// Resolve platform-specific Joi packages from the Joi GitHub release channel.
import { compare, valid } from "semver";
import { fetchWithRetry } from "../utils/management-http.ts";
import { checkForNewPiVersion, type LatestPiRelease } from "../utils/version-check.ts";
import { agentEdition } from "./edition.ts";

export const JOI_RELEASE_URL = "https://github.com/LChJo/Joi-pi/releases";
const RELEASE_API = "https://api.github.com/repos/LChJo/Joi-pi/releases/latest";

export interface JoiRelease {
	version: string;
	url: string;
	sha256: string;
	size: number;
}

/** Return the published, verified-metadata asset for the running platform. */
export async function getLatestJoiRelease(): Promise<JoiRelease | undefined> {
	if (process.env.PI_OFFLINE) return undefined;
	const platform = process.platform;
	const arch = process.arch;
	if (!["win32", "linux", "darwin"].includes(platform) || !["x64", "arm64"].includes(arch)) return undefined;
	const response = await fetchWithRetry(
		RELEASE_API,
		{ headers: { accept: "application/vnd.github+json", "User-Agent": "Joi-Pi" } },
		{ timeoutMs: 10000, maxRetries: 0 },
	);
	if (response.status === 404) return undefined;
	if (!response.ok) throw new Error(`Joi release lookup failed: HTTP ${response.status}`);
	// GitHub's release response is a wire boundary; never accept an arbitrary asset URL.
	const release: unknown = await response.json();
	if (!release || typeof release !== "object" || !("tag_name" in release) || typeof release.tag_name !== "string")
		return undefined;
	const version = release.tag_name.slice("joi-v".length);
	if (
		!release.tag_name.startsWith("joi-v") ||
		valid(version) !== version ||
		!("draft" in release) ||
		release.draft !== false ||
		!("prerelease" in release) ||
		release.prerelease !== false ||
		!("assets" in release) ||
		!Array.isArray(release.assets)
	)
		return undefined;
	const name = `joi-${version}-${platform}-${arch}.tgz`;
	for (const asset of release.assets as unknown[]) {
		if (
			!asset ||
			typeof asset !== "object" ||
			!("name" in asset) ||
			asset.name !== name ||
			!("state" in asset) ||
			asset.state !== "uploaded" ||
			!("digest" in asset) ||
			typeof asset.digest !== "string" ||
			!/^sha256:[a-f0-9]{64}$/.test(asset.digest) ||
			!("size" in asset) ||
			typeof asset.size !== "number" ||
			!Number.isSafeInteger(asset.size) ||
			asset.size <= 0
		)
			continue;
		return {
			version,
			url: `${JOI_RELEASE_URL}/download/${release.tag_name}/${name}`,
			sha256: asset.digest.slice(7),
			size: asset.size,
		};
	}
	return undefined;
}

/** Use the selected edition's release channel for startup notifications. */
export async function checkForNewAgentVersion(currentVersion: string): Promise<LatestPiRelease | undefined> {
	if (agentEdition === "pi") return checkForNewPiVersion(currentVersion);
	if (process.env.PI_SKIP_VERSION_CHECK || !valid(currentVersion)) return undefined;
	try {
		const release = await getLatestJoiRelease();
		return release && compare(release.version, currentVersion) > 0 ? { version: release.version } : undefined;
	} catch {
		return undefined;
	}
}
