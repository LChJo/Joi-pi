// Fixed downstream release identity: package name, command, install root and version mapping.
import path from "node:path";

export const OFFICIAL_PACKAGE_NAME = "@earendil-works/pi-coding-agent";
export const DOWNSTREAM_SCOPE = "@harnessl3-pi";
export const DOWNSTREAM_PACKAGE_NAME = "@harnessl3-pi/pi-coding-agent";
export const DOWNSTREAM_COMMAND_NAME = "harness-pi";
export const DOWNSTREAM_DIST_TAG = "harness-latest";
export const DOWNSTREAM_INSTALL_DIR_NAME = "harness-pi";

export interface ReleaseIdentity {
	packageName: string;
	version: string;
}

export interface ParsedDownstreamVersion {
	upstreamVersion: string;
	revision: number;
}

/** True only for the exact downstream CLI package; scope prefixes and globs never authorize it. */
export function isDownstreamPackageName(packageName: string): boolean {
	return packageName === DOWNSTREAM_PACKAGE_NAME;
}

/** True for the exact official CLI package, which must never be installed by the downstream updater. */
export function isOfficialPackageName(packageName: string): boolean {
	return packageName === OFFICIAL_PACKAGE_NAME;
}

/**
 * A running build belongs to the downstream release when its package name or its version build
 * metadata says so. The version form lets a staged release keep an upstream package name until the
 * publish step rewrites it, without losing the identity at runtime.
 */
export function isDownstreamReleaseIdentity(identity: ReleaseIdentity): boolean {
	return isDownstreamPackageName(identity.packageName) || parseDownstreamVersion(identity.version) !== undefined;
}

/** Parse the downstream version form `<upstream>+harness.<revision>`; revision starts at 1. */
export function parseDownstreamVersion(version: string): ParsedDownstreamVersion | undefined {
	const match = /^(\d+\.\d+\.\d+)\+harness\.(\d+)$/.exec(version.trim());
	if (!match) return undefined;
	const revision = Number(match[2]);
	if (!Number.isSafeInteger(revision) || revision < 1) return undefined;
	return { upstreamVersion: match[1], revision };
}

/** Build the downstream version for an upstream release; build metadata keeps semver ordering equal. */
export function makeDownstreamVersion(upstreamVersion: string, revision: number): string {
	if (!/^\d+\.\d+\.\d+$/.test(upstreamVersion)) {
		throw new Error(`Upstream version must be a plain major.minor.patch version: ${upstreamVersion}`);
	}
	if (!Number.isSafeInteger(revision) || revision < 1) {
		throw new Error(`Downstream revision must be a positive integer: ${revision}`);
	}
	return `${upstreamVersion}+harness.${revision}`;
}

/**
 * Default managed install root. It is deliberately separate from the official Pi install root so an
 * update can never replace an official installation through a shared path.
 */
export function defaultInstallRoot(platform: NodeJS.Platform, env: NodeJS.ProcessEnv, home: string): string {
	if (platform === "win32") {
		const base = env.LOCALAPPDATA?.trim() || path.win32.join(home, "AppData", "Local");
		return path.win32.join(base, DOWNSTREAM_INSTALL_DIR_NAME);
	}
	if (platform === "darwin") {
		return path.posix.join(home, "Library", "Application Support", DOWNSTREAM_INSTALL_DIR_NAME);
	}
	const base = env.XDG_DATA_HOME?.trim() || path.posix.join(home, ".local", "share");
	return path.posix.join(base, DOWNSTREAM_INSTALL_DIR_NAME);
}

/** Platform-aware containment check used before a managed update may replace files. */
export function isSameOrInside(candidate: string, root: string, platform: NodeJS.Platform): boolean {
	const pathApi = platform === "win32" ? path.win32 : path.posix;
	const normalize = (value: string) => {
		const normalized = pathApi.resolve(value);
		return platform === "win32" ? normalized.toLowerCase() : normalized;
	};
	const relative = pathApi.relative(normalize(root), normalize(candidate));
	return relative === "" || (!relative.startsWith("..") && !pathApi.isAbsolute(relative));
}
