// Read the downstream release from its own npm dist-tag; the official release feed is never used.
import { valid } from "semver";
import { spawnProcessSync } from "../../../utils/child-process.ts";
import {
	DOWNSTREAM_DIST_TAG,
	DOWNSTREAM_PACKAGE_NAME,
	isDownstreamPackageName,
	isOfficialPackageName,
	type ReleaseIdentity,
} from "./identity.ts";

export interface DownstreamRelease extends ReleaseIdentity {
	distTag: string;
}

export interface ReadReleaseOptions {
	packageName?: string;
	distTag?: string;
	npmCommand?: string[];
	cwd?: string;
	env?: NodeJS.ProcessEnv;
	timeoutMs?: number;
}

const DIST_TAG_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/**
 * Query `npm view <downstream-package>@<dist-tag> version --json`. Failure, a missing version or a
 * malformed tag returns undefined; callers must disable the update rather than fall back to an
 * official channel.
 */
export function readDownstreamRelease(options: ReadReleaseOptions = {}): DownstreamRelease | undefined {
	const packageName = options.packageName ?? DOWNSTREAM_PACKAGE_NAME;
	const distTag = options.distTag ?? DOWNSTREAM_DIST_TAG;
	if (isOfficialPackageName(packageName)) {
		throw new Error("Refusing to query the official Pi release channel");
	}
	if (!isDownstreamPackageName(packageName) || !DIST_TAG_PATTERN.test(distTag)) {
		return undefined;
	}

	const [command = "npm", ...commandArgs] = options.npmCommand ?? ["npm"];
	const result = spawnProcessSync(
		command,
		[...commandArgs, "view", `${packageName}@${distTag}`, "version", "--json"],
		{
			cwd: options.cwd,
			encoding: "utf-8",
			env: options.env ?? process.env,
			stdio: ["ignore", "pipe", "pipe"],
			timeout: options.timeoutMs ?? 10_000,
			windowsHide: true,
		},
	);
	if (result.status !== 0) return undefined;
	return parseReleaseVersion(result.stdout, packageName, distTag);
}

/** Parse the JSON version output of `npm view`; accepts only one valid semver string. */
export function parseReleaseVersion(
	stdout: string,
	packageName: string,
	distTag: string,
): DownstreamRelease | undefined {
	let parsed: unknown;
	try {
		parsed = JSON.parse(stdout);
	} catch {
		return undefined;
	}
	if (typeof parsed !== "string") return undefined;
	const version = parsed.trim();
	if (!version || !valid(version)) return undefined;
	return { packageName, version, distTag };
}
