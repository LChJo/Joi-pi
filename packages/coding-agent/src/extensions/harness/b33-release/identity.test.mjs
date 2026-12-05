// Verify the fixed downstream identity, version mapping and install-root separation.
import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import {
	defaultInstallRoot,
	DOWNSTREAM_COMMAND_NAME,
	DOWNSTREAM_PACKAGE_NAME,
	isDownstreamPackageName,
	isDownstreamReleaseIdentity,
	isSameOrInside,
	makeDownstreamVersion,
	OFFICIAL_PACKAGE_NAME,
	parseDownstreamVersion,
} from "./identity.ts";

test("downstream package and command names are exact and distinct from the official release", () => {
	assert.equal(DOWNSTREAM_PACKAGE_NAME, "@harnessl3-pi/pi-coding-agent");
	assert.equal(DOWNSTREAM_COMMAND_NAME, "harness-pi");
	assert.equal(isDownstreamPackageName(DOWNSTREAM_PACKAGE_NAME), true);
	assert.equal(isDownstreamPackageName(OFFICIAL_PACKAGE_NAME), false);
	assert.equal(isDownstreamPackageName("@harnessl3-pi/pi-coding-agent-extra"), false);
	assert.equal(isDownstreamPackageName("@harnessl3-pi"), false);
});

test("version mapping uses build metadata and a positive downstream revision", () => {
	assert.equal(makeDownstreamVersion("1.7.0", 1), "1.7.0+harness.1");
	assert.deepEqual(parseDownstreamVersion("1.7.0+harness.12"), { upstreamVersion: "1.7.0", revision: 12 });
	assert.equal(parseDownstreamVersion("1.7.0"), undefined);
	assert.equal(parseDownstreamVersion("1.7.0+harness.0"), undefined);
	assert.equal(parseDownstreamVersion("1.7.0-harness.1"), undefined);
	assert.equal(parseDownstreamVersion("1.7+harness.1"), undefined);
	assert.throws(() => makeDownstreamVersion("1.7", 1));
	assert.throws(() => makeDownstreamVersion("1.7.0", 0));
});

test("a downstream identity is recognized by package name or version suffix", () => {
	assert.equal(isDownstreamReleaseIdentity({ packageName: DOWNSTREAM_PACKAGE_NAME, version: "1.7.0" }), true);
	assert.equal(isDownstreamReleaseIdentity({ packageName: OFFICIAL_PACKAGE_NAME, version: "1.7.0+harness.3" }), true);
	assert.equal(isDownstreamReleaseIdentity({ packageName: OFFICIAL_PACKAGE_NAME, version: "1.7.0" }), false);
	assert.equal(isDownstreamReleaseIdentity({ packageName: "other", version: "1.7.0+other.1" }), false);
});

test("default install roots are separated from the official Pi root", () => {
	assert.equal(
		defaultInstallRoot("win32", { LOCALAPPDATA: "C:\\Users\\alice\\AppData\\Local" }, "C:\\Users\\alice"),
		path.win32.join("C:\\Users\\alice\\AppData\\Local", "harness-pi"),
	);
	assert.equal(
		defaultInstallRoot("win32", {}, "C:\\Users\\alice"),
		path.win32.join("C:\\Users\\alice", "AppData", "Local", "harness-pi"),
	);
	assert.equal(
		defaultInstallRoot("darwin", {}, "/Users/alice"),
		path.posix.join("/Users/alice", "Library", "Application Support", "harness-pi"),
	);
	assert.equal(
		defaultInstallRoot("linux", { XDG_DATA_HOME: "/home/alice/data" }, "/home/alice"),
		path.posix.join("/home/alice/data", "harness-pi"),
	);
	assert.equal(
		defaultInstallRoot("linux", {}, "/home/alice"),
		path.posix.join("/home/alice", ".local", "share", "harness-pi"),
	);
});

test("managed-root containment does not accept sibling prefixes", () => {
	assert.equal(isSameOrInside("C:\\pi\\harness-pi\\releases\\1.7.0", "C:\\pi\\harness-pi", "win32"), true);
	assert.equal(isSameOrInside("C:\\pi\\harness-pi-evil\\releases\\1.7.0", "C:\\pi\\harness-pi", "win32"), false);
	assert.equal(isSameOrInside("/opt/harness-pi/releases/1.7.0", "/opt/harness-pi", "linux"), true);
	assert.equal(isSameOrInside("/opt/harness-pi-evil/1.7.0", "/opt/harness-pi", "linux"), false);
});
