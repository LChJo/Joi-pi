// B-33 downstream release identity and self-update policy.
export {
	DOWNSTREAM_COMMAND_NAME,
	DOWNSTREAM_DIST_TAG,
	DOWNSTREAM_INSTALL_DIR_NAME,
	DOWNSTREAM_PACKAGE_NAME,
	DOWNSTREAM_SCOPE,
	defaultInstallRoot,
	isDownstreamPackageName,
	isDownstreamReleaseIdentity,
	isOfficialPackageName,
	isSameOrInside,
	makeDownstreamVersion,
	OFFICIAL_PACKAGE_NAME,
	type ParsedDownstreamVersion,
	parseDownstreamVersion,
	type ReleaseIdentity,
} from "./identity.ts";
export { type DownstreamRelease, parseReleaseVersion, readDownstreamRelease } from "./release-channel.ts";
export { type RunUpdateRequest, type RunUpdateResult, runDownstreamSelfUpdate } from "./run.ts";
export {
	type ConfiguredCommandResult,
	checkEligibility,
	compareDownstreamVersions,
	type DisabledReason,
	type Eligibility,
	type InstallMethod,
	makeConfiguredUpdateCommand,
	planSelfUpdate,
	type UpdateCommand,
	type UpdateContext,
	type UpdateEnvironment,
	type UpdatePlan,
} from "./update-policy.ts";
