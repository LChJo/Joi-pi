// Verify the downstream release channel reads only its own npm dist-tag and fails closed.
import assert from "node:assert/strict";
import { rm } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { DOWNSTREAM_DIST_TAG, DOWNSTREAM_PACKAGE_NAME, OFFICIAL_PACKAGE_NAME } from "./identity.ts";
import { parseReleaseVersion, readDownstreamRelease } from "./release-channel.ts";
import { makeTestRoot, minimalEnv, readCalls, writeJson, writeMockNpm } from "./test-support.mjs";

test("reads the downstream dist-tag through the configured npm command", async (t) => {
	const root = await makeTestRoot("channel");
	t.after(() => rm(root, { recursive: true, force: true }));
	const calls = path.join(root, "calls.jsonl");
	const feed = path.join(root, "feed.json");
	const mock = await writeMockNpm(root);
	await writeJson(feed, { version: "1.7.0+harness.2" });

	const release = readDownstreamRelease({
		npmCommand: [process.execPath, mock],
		env: minimalEnv({ B33_CALLS: calls, B33_FEED: feed, B33_GLOBAL_ROOT: path.join(root, "global") }),
	});
	assert.deepEqual(release, {
		packageName: DOWNSTREAM_PACKAGE_NAME,
		version: "1.7.0+harness.2",
		distTag: DOWNSTREAM_DIST_TAG,
	});
	const recorded = await readCalls(calls);
	assert.equal(recorded.length, 1);
	assert.deepEqual(recorded[0], ["view", `${DOWNSTREAM_PACKAGE_NAME}@${DOWNSTREAM_DIST_TAG}`, "version", "--json"]);
});

test("refuses to query the official package name", () => {
	assert.throws(
		() => readDownstreamRelease({ packageName: OFFICIAL_PACKAGE_NAME }),
		/Refusing to query the official Pi release channel/,
	);
});

test("a non-downstream package name or missing feed disables the read", async (t) => {
	const root = await makeTestRoot("channel-disabled");
	t.after(() => rm(root, { recursive: true, force: true }));
	const calls = path.join(root, "calls.jsonl");
	const mock = await writeMockNpm(root);
	const env = minimalEnv({ B33_CALLS: calls, B33_FEED: path.join(root, "missing.json"), B33_GLOBAL_ROOT: root });
	assert.equal(
		readDownstreamRelease({ packageName: "@harnessl3-pi/other", npmCommand: [process.execPath, mock], env }),
		undefined,
	);
	assert.equal(
		readDownstreamRelease({ npmCommand: [process.execPath, mock], env: { ...env, B33_VIEW_FAIL: "1" } }),
		undefined,
	);
	assert.equal(readDownstreamRelease({ npmCommand: [process.execPath, mock], env }), undefined);
});

test("release version output must be one valid semver string", () => {
	assert.deepEqual(parseReleaseVersion('"1.7.0+harness.1"', DOWNSTREAM_PACKAGE_NAME, DOWNSTREAM_DIST_TAG), {
		packageName: DOWNSTREAM_PACKAGE_NAME,
		version: "1.7.0+harness.1",
		distTag: DOWNSTREAM_DIST_TAG,
	});
	assert.equal(parseReleaseVersion("1.7.0", DOWNSTREAM_PACKAGE_NAME, DOWNSTREAM_DIST_TAG), undefined);
	assert.equal(parseReleaseVersion('["1.7.0"]', DOWNSTREAM_PACKAGE_NAME, DOWNSTREAM_DIST_TAG), undefined);
	assert.equal(parseReleaseVersion('"not-a-version"', DOWNSTREAM_PACKAGE_NAME, DOWNSTREAM_DIST_TAG), undefined);
});
