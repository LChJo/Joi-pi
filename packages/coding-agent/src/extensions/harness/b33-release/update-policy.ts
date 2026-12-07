// Decide whether and how a downstream build may update itself; unknown layouts stay disabled.
import { compare, valid } from "semver";
import {
	DOWNSTREAM_PACKAGE_NAME,
	isDownstreamReleaseIdentity,
	isOfficialPackageName,
	isSameOrInside,
	OFFICIAL_PACKAGE_NAME,
	parseDownstreamVersion,
	type ReleaseIdentity,
} from "./identity.ts";
import type { DownstreamRelease } from "./release-channel.ts";

export type InstallMethod = "bun-binary" | "npm" | "pnpm" | "yarn" | "bun" | "unknown";

export type DisabledReason =
	| "not-downstream-install"
	| "unknown-install-method"
	| "unsupported-install-method"
	| "unmanaged-install"
	| "managed-root-mismatch"
	| "managed-updater-missing"
	| "channel-unavailable"
	| "wrong-release-package"
	| "invalid-release-version"
	| "invalid-configured-command"
	| "official-package-reference";

export interface UpdateCommand {
	command: string;
	args: string[];
	display: string;
}

export interface UpdateEnvironment {
	platform: NodeJS.Platform;
	installMethod: InstallMethod;
	installed: ReleaseIdentity;
	installRoot: string;
	packageManagerManaged: boolean;
	managedRoot?: string;
	managedUpdater?: string;
	nodeExecutable?: string;
	npmCommand?: string[];
}

export interface UpdateContext extends UpdateEnvironment {
	release: DownstreamRelease | undefined;
}

export type Eligibility =
	| { kind: "eligible"; layout: "managed" | "package-manager" }
	| { kind: "disabled"; reason: DisabledReason; detail: string };

export type UpdatePlan =
	| {
			kind: "update";
			layout: "managed" | "package-manager" | "configured";
			command: UpdateCommand;
			release: DownstreamRelease;
	  }
	| { kind: "disabled"; reason: DisabledReason; detail: string };

export type ConfiguredCommandResult =
	| { kind: "command"; command: UpdateCommand }
	| { kind: "invalid"; reason: DisabledReason; detail: string };

/** Check everything that does not need a release feed; unknown methods fail closed here. */
export function checkEligibility(environment: UpdateEnvironment): Eligibility {
	if (!isDownstreamReleaseIdentity(environment.installed)) {
		return disabled(
			"not-downstream-install",
			`Installed package ${environment.installed.packageName}@${environment.installed.version} is not a downstream build`,
		);
	}

	// A managed layout is explicit and checked before path-based method detection, which cannot
	// recognize such installs. A caller that cannot validate its marker must not pass a managed root.
	if (environment.managedRoot) {
		if (!environment.managedUpdater) {
			return disabled("managed-updater-missing", "Managed install has no downstream updater");
		}
		if (!isSameOrInside(environment.installRoot, environment.managedRoot, environment.platform)) {
			return disabled("managed-root-mismatch", "Running package is outside the managed install root");
		}
		return { kind: "eligible", layout: "managed" };
	}

	if (environment.installMethod === "unknown") {
		return disabled("unknown-install-method", "Install method is unknown; refusing to replace files");
	}
	if (environment.installMethod === "bun-binary") {
		return disabled("unsupported-install-method", "Compiled Bun binaries cannot be updated by this channel");
	}
	if (!environment.packageManagerManaged) {
		return disabled("unmanaged-install", "Package is not owned by a managed global package-manager root");
	}
	if (
		environment.platform === "win32" &&
		(environment.installMethod === "yarn" || environment.installMethod === "bun")
	) {
		return disabled("unsupported-install-method", "Windows self-update supports npm and pnpm only");
	}
	return { kind: "eligible", layout: "package-manager" };
}

/** Build a complete plan from an already-read release; the command never names the official package. */
export function planSelfUpdate(context: UpdateContext): UpdatePlan {
	const eligibility = checkEligibility(context);
	if (eligibility.kind === "disabled") return eligibility;
	if (!context.release) {
		return disabled("channel-unavailable", "Downstream release channel did not return a version");
	}
	if (context.release.packageName !== DOWNSTREAM_PACKAGE_NAME) {
		return disabled("wrong-release-package", `Release feed returned ${context.release.packageName}`);
	}
	if (!parseDownstreamVersion(context.release.version)) {
		return disabled(
			"invalid-release-version",
			`Release version ${context.release.version} is not a downstream version`,
		);
	}

	const command =
		eligibility.layout === "managed"
			? managedCommand(context, context.release)
			: packageManagerCommand(context, context.release);
	if (!command) {
		return disabled("unsupported-install-method", `No safe update command for ${context.installMethod}`);
	}
	assertNoOfficialReference(command);
	return { kind: "update", layout: eligibility.layout, command, release: context.release };
}

/** Expand an explicit user command with downstream placeholders and reject official package names. */
export function makeConfiguredUpdateCommand(argv: string[], release: DownstreamRelease): ConfiguredCommandResult {
	const parts = argv.map((arg) => arg.trim()).filter(Boolean);
	if (parts.length === 0) {
		return {
			kind: "invalid",
			reason: "invalid-configured-command",
			detail: "Configured self-update command is empty",
		};
	}
	const values: Record<string, string> = {
		packageName: release.packageName,
		version: release.version,
		installSpec: `${release.packageName}@${release.version}`,
	};
	const expanded = parts.map((arg) =>
		arg.replace(/\{(packageName|version|installSpec)\}/g, (_, name: string) => values[name]),
	);
	const [command = "", ...args] = expanded;
	if (!command) {
		return {
			kind: "invalid",
			reason: "invalid-configured-command",
			detail: "Configured self-update command is empty",
		};
	}
	const expandedCommand = formatCommand(command, args);
	if (referencesOfficialPackage(expandedCommand)) {
		return {
			kind: "invalid",
			reason: "official-package-reference",
			detail: "Configured self-update command references the official Pi package",
		};
	}
	return { kind: "command", command: expandedCommand };
}

/** Compare downstream versions including the `+harness.N` revision that semver itself ignores. */
export function compareDownstreamVersions(left: string, right: string): number | undefined {
	const leftValid = valid(left.trim());
	const rightValid = valid(right.trim());
	if (!leftValid || !rightValid) return undefined;
	const base = compare(leftValid, rightValid);
	if (base !== 0) return base;
	const leftParsed = parseDownstreamVersion(left);
	const rightParsed = parseDownstreamVersion(right);
	if (leftParsed && rightParsed) return leftParsed.revision - rightParsed.revision;
	if (leftParsed) return 1;
	if (rightParsed) return -1;
	return 0;
}

function managedCommand(context: UpdateEnvironment, release: DownstreamRelease): UpdateCommand | undefined {
	if (!context.managedUpdater) return undefined;
	return formatCommand(context.nodeExecutable ?? process.execPath, [
		context.managedUpdater,
		"--package",
		release.packageName,
		"--version",
		release.version,
	]);
}

function packageManagerCommand(context: UpdateEnvironment, release: DownstreamRelease): UpdateCommand | undefined {
	const spec = `${release.packageName}@${release.version}`;
	switch (context.installMethod) {
		case "npm": {
			const [command = "npm", ...args] = context.npmCommand ?? [];
			return formatCommand(command, [...args, "install", "-g", "--ignore-scripts", "--min-release-age=0", spec]);
		}
		case "pnpm":
			return formatCommand("pnpm", ["install", "-g", "--ignore-scripts", "--config.minimumReleaseAge=0", spec]);
		case "yarn":
			return formatCommand("yarn", ["global", "add", "--ignore-scripts", spec]);
		case "bun":
			return formatCommand("bun", ["install", "-g", "--ignore-scripts", "--minimum-release-age=0", spec]);
		case "bun-binary":
		case "unknown":
			return undefined;
	}
}

function formatCommand(command: string, args: string[]): UpdateCommand {
	const display = [command, ...args].map((arg) => (/\s/.test(arg) ? `"${arg}"` : arg)).join(" ");
	return { command, args, display };
}

function referencesOfficialPackage(command: UpdateCommand): boolean {
	return [command.command, ...command.args].some(
		(arg) => arg.includes(OFFICIAL_PACKAGE_NAME) || isOfficialPackageName(arg),
	);
}

function assertNoOfficialReference(command: UpdateCommand): void {
	if (referencesOfficialPackage(command)) {
		throw new Error(`Downstream update command references the official package: ${command.display}`);
	}
}

function disabled(
	reason: DisabledReason,
	detail: string,
): { kind: "disabled"; reason: DisabledReason; detail: string } {
	return { kind: "disabled", reason, detail };
}
