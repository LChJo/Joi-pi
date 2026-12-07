// Verify self-update eligibility, exact downstream commands and fail-closed behavior.
import assert from "node:assert/strict";
import test from "node:test";
import {
	DOWNSTREAM_DIST_TAG,
	DOWNSTREAM_PACKAGE_NAME,
	OFFICIAL_PACKAGE_NAME,
} from "./identity.ts";
import {
	checkEligibility,
	compareDownstreamVersions,
	makeConfiguredUpdateCommand,
	planSelfUpdate,
} from "./update-policy.ts";

const release = {
	packageName: DOWNSTREAM_PACKAGE_NAME,
	version: "1.7.0+harness.2",
	distTag: DOWNSTREAM_DIST_TAG,
};

function context(overrides = {}) {
	return {
		platform: "linux",
		installMethod: "npm",
		installed: { packageName: DOWNSTREAM_PACKAGE_NAME, version: "1.7.0+harness.1" },
		installRoot: "/opt/pi/node_modules/@harnessl3-pi/pi-coding-agent",
		packageManagerManaged: true,
		release,
		...overrides,
	};
}

test("unknown install methods fail before any release command is built", () => {
	const result = planSelfUpdate(context({ installMethod: "unknown" }));
	assert.equal(result.kind, "disabled");
	assert.equal(result.reason, "unknown-install-method");
});

test("an official installation is never taken over", () => {
	const result = planSelfUpdate(
		context({ installed: { packageName: OFFICIAL_PACKAGE_NAME, version: "1.7.0" } }),
	);
	assert.equal(result.kind, "disabled");
	assert.equal(result.reason, "not-downstream-install");
});

test("compiled Bun binaries, unmanaged installs and missing managed updaters are disabled", () => {
	assert.equal(
		planSelfUpdate(context({ installMethod: "bun-binary" })).reason,
		"unsupported-install-method",
	);
	assert.equal(
		planSelfUpdate(context({ packageManagerManaged: false })).reason,
		"unmanaged-install",
	);
	assert.equal(
		planSelfUpdate(context({ managedRoot: "/opt/pi", managedUpdater: undefined })).reason,
		"managed-updater-missing",
	);
	assert.equal(
		planSelfUpdate(context({ managedRoot: "/opt/pi", managedUpdater: "/opt/pi/update.mjs", installRoot: "/opt/other" })).reason,
		"managed-root-mismatch",
	);
});

test("Windows yarn and bun installs are disabled; npm and pnpm are allowed", () => {
	assert.equal(
		planSelfUpdate(context({ platform: "win32", installMethod: "yarn" })).reason,
		"unsupported-install-method",
	);
	assert.equal(
		planSelfUpdate(context({ platform: "win32", installMethod: "bun" })).reason,
		"unsupported-install-method",
	);
	assert.equal(planSelfUpdate(context({ platform: "win32", installMethod: "npm" })).kind, "update");
	assert.equal(planSelfUpdate(context({ platform: "win32", installMethod: "pnpm" })).kind, "update");
});

test("npm, pnpm, yarn and bun commands install the exact downstream version", () => {
	const expected = {
		npm: ["install", "-g", "--ignore-scripts", "--min-release-age=0", `${DOWNSTREAM_PACKAGE_NAME}@1.7.0+harness.2`],
		pnpm: [
			"install",
			"-g",
			"--ignore-scripts",
			"--config.minimumReleaseAge=0",
			`${DOWNSTREAM_PACKAGE_NAME}@1.7.0+harness.2`,
		],
		yarn: ["global", "add", "--ignore-scripts", `${DOWNSTREAM_PACKAGE_NAME}@1.7.0+harness.2`],
		bun: ["install", "-g", "--ignore-scripts", "--minimum-release-age=0", `${DOWNSTREAM_PACKAGE_NAME}@1.7.0+harness.2`],
	};
	for (const [method, args] of Object.entries(expected)) {
		const result = planSelfUpdate(context({ installMethod: method }));
		assert.equal(result.kind, "update");
		assert.deepEqual(result.command.args, args);
		assert.equal(result.command.command, method);
		assert.equal(result.command.display.includes(OFFICIAL_PACKAGE_NAME), false);
	}
});

test("a custom npm command keeps its prefix and still targets only the downstream package", () => {
	const result = planSelfUpdate(context({ npmCommand: ["mise", "exec", "npm", "--"] }));
	assert.equal(result.kind, "update");
	assert.deepEqual(result.command.args.slice(0, 4), ["exec", "npm", "--", "install"]);
	assert.equal(result.command.args.at(-1), `${DOWNSTREAM_PACKAGE_NAME}@1.7.0+harness.2`);
	assert.equal(result.command.display.includes(OFFICIAL_PACKAGE_NAME), false);
});

test("a managed install runs the downstream updater, never npm or the official package", () => {
	const result = planSelfUpdate(
		context({
			managedRoot: "/opt/pi",
			managedUpdater: "/opt/pi/update.mjs",
			nodeExecutable: "/usr/bin/node",
		}),
	);
	assert.equal(result.kind, "update");
	assert.equal(result.layout, "managed");
	assert.equal(result.command.command, "/usr/bin/node");
	assert.deepEqual(result.command.args, [
		"/opt/pi/update.mjs",
		"--package",
		DOWNSTREAM_PACKAGE_NAME,
		"--version",
		"1.7.0+harness.2",
	]);
	assert.equal(result.command.display.includes(OFFICIAL_PACKAGE_NAME), false);
});

test("a feed naming the official package or a non-downstream version is rejected", () => {
	assert.equal(
		planSelfUpdate(context({ release: { ...release, packageName: OFFICIAL_PACKAGE_NAME } })).reason,
		"wrong-release-package",
	);
	assert.equal(
		planSelfUpdate(context({ release: { ...release, version: "1.7.0" } })).reason,
		"invalid-release-version",
	);
	assert.equal(
		planSelfUpdate(context({ release: undefined })).reason,
		"channel-unavailable",
	);
});

test("explicit commands expand downstream placeholders and reject official references", () => {
	const expanded = makeConfiguredUpdateCommand(
		["mise", "use", "-g", "npm:{packageName}@{version}"],
		release,
	);
	assert.equal(expanded.kind, "command");
	assert.deepEqual(expanded.command.args, ["use", "-g", `npm:${DOWNSTREAM_PACKAGE_NAME}@1.7.0+harness.2`]);

	const official = makeConfiguredUpdateCommand(["npm", "install", "-g", OFFICIAL_PACKAGE_NAME], release);
	assert.equal(official.kind, "invalid");
	assert.equal(official.reason, "official-package-reference");

	assert.equal(makeConfiguredUpdateCommand([], release).reason, "invalid-configured-command");
});

test("downstream revisions are compared even though semver ignores build metadata", () => {
	assert.equal(compareDownstreamVersions("1.7.0+harness.2", "1.7.0+harness.1"), 1);
	assert.equal(compareDownstreamVersions("1.7.0+harness.1", "1.7.0+harness.2"), -1);
	assert.equal(compareDownstreamVersions("1.7.0+harness.2", "1.7.0+harness.2"), 0);
	assert.equal(compareDownstreamVersions("1.7.0+harness.1", "1.7.0"), 1);
	assert.equal(compareDownstreamVersions("1.7.0", "1.7.0+harness.1"), -1);
	assert.equal(compareDownstreamVersions("1.7.1+harness.1", "1.7.0+harness.9"), 1);
	assert.equal(compareDownstreamVersions("not-a-version", "1.7.0"), undefined);
});

test("eligibility reports the managed layout before method detection", () => {
	const eligibility = checkEligibility(
		context({
			installMethod: "unknown",
			managedRoot: "/opt/pi",
			managedUpdater: "/opt/pi/update.mjs",
		}),
	);
	assert.deepEqual(eligibility, { kind: "eligible", layout: "managed" });
});
