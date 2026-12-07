// Run one downstream self-update from the fork channel and report the outcome without touching user installs in tests.
import { spawnProcess, waitForChildProcess } from "../../../utils/child-process.ts";
import { DOWNSTREAM_PACKAGE_NAME, isDownstreamReleaseIdentity, parseDownstreamVersion } from "./identity.ts";
import { type DownstreamRelease, readDownstreamRelease } from "./release-channel.ts";
import {
	checkEligibility,
	compareDownstreamVersions,
	type DisabledReason,
	makeConfiguredUpdateCommand,
	planSelfUpdate,
	type UpdateCommand,
	type UpdateEnvironment,
	type UpdatePlan,
} from "./update-policy.ts";

export interface RunUpdateRequest extends Omit<UpdateEnvironment, "release"> {
	force?: boolean;
	configuredArgv?: string[];
	release?: DownstreamRelease;
	readRelease?: () => DownstreamRelease | undefined;
	env?: NodeJS.ProcessEnv;
	execute?: (command: UpdateCommand) => Promise<number | null>;
}

export type RunUpdateResult =
	| { kind: "updated"; from: string; to: string; command: UpdateCommand }
	| { kind: "up-to-date"; version: string }
	| { kind: "disabled"; reason: DisabledReason; detail: string }
	| { kind: "failed"; command: UpdateCommand; exitCode: number | null; detail: string };

/**
 * Plan and optionally execute an update. The default paths query only the downstream npm dist-tag;
 * an explicit `configuredArgv` is expanded with downstream placeholders but may not name the
 * official package. Unknown install methods never reach the channel or an update command.
 */
export async function runDownstreamSelfUpdate(request: RunUpdateRequest): Promise<RunUpdateResult> {
	if (!isDownstreamReleaseIdentity(request.installed)) {
		return disabled(
			"not-downstream-install",
			`Installed package ${request.installed.packageName} is not a downstream build`,
		);
	}
	// Fail before any channel call when the installation itself cannot be updated safely. An explicit
	// user command may still target mise/Nix-style layouts that path detection cannot classify.
	if (!request.configuredArgv?.length) {
		const eligibility = checkEligibility(request);
		if (eligibility.kind === "disabled") return eligibility;
	}

	const release =
		request.release ??
		(request.readRelease ?? (() => readDownstreamRelease({ npmCommand: request.npmCommand, env: request.env })))();
	if (!release) {
		return disabled("channel-unavailable", "Downstream release channel did not return a version");
	}
	if (release.packageName !== DOWNSTREAM_PACKAGE_NAME) {
		return disabled("wrong-release-package", `Release feed returned ${release.packageName}`);
	}
	if (!parseDownstreamVersion(release.version)) {
		return disabled("invalid-release-version", `Release version ${release.version} is not a downstream version`);
	}

	const comparison = compareDownstreamVersions(release.version, request.installed.version);
	if (!request.force && comparison !== undefined && comparison <= 0) {
		return { kind: "up-to-date", version: request.installed.version };
	}

	const plan = request.configuredArgv?.length
		? configuredPlan(request.configuredArgv, release)
		: planSelfUpdate({ ...request, release });
	if (plan.kind === "disabled") return plan;

	const exitCode = request.execute
		? await request.execute(plan.command)
		: await executeCommand(plan.command, request.env);
	if (exitCode !== 0) {
		return {
			kind: "failed",
			command: plan.command,
			exitCode,
			detail: `${plan.command.display} exited with ${exitCode === null ? "no exit code" : `code ${exitCode}`}`,
		};
	}
	return { kind: "updated", from: request.installed.version, to: release.version, command: plan.command };
}

function configuredPlan(argv: string[], release: DownstreamRelease): UpdatePlan {
	const configured = makeConfiguredUpdateCommand(argv, release);
	if (configured.kind === "invalid") {
		return { kind: "disabled", reason: configured.reason, detail: configured.detail };
	}
	return { kind: "update", layout: "configured", command: configured.command, release };
}

async function executeCommand(command: UpdateCommand, env: NodeJS.ProcessEnv | undefined): Promise<number | null> {
	try {
		const child = spawnProcess(command.command, command.args, { stdio: "inherit", env: env ?? process.env });
		return await waitForChildProcess(child);
	} catch {
		return null;
	}
}

function disabled(
	reason: DisabledReason,
	detail: string,
): { kind: "disabled"; reason: DisabledReason; detail: string } {
	return { kind: "disabled", reason, detail };
}
