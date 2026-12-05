// End-to-end semantics with isolated install roots and a mock npm/update command.
import assert from "node:assert/strict";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { DOWNSTREAM_PACKAGE_NAME, OFFICIAL_PACKAGE_NAME } from "./identity.ts";
import { runDownstreamSelfUpdate } from "./run.ts";
import { makeTestRoot, minimalEnv, readCalls, writeJson, writeMockNpm } from "./test-support.mjs";

const installed = { packageName: DOWNSTREAM_PACKAGE_NAME, version: "1.7.0+harness.1" };

async function fixture(t, name) {
	const root = await makeTestRoot(name);
	t.after(() => rm(root, { recursive: true, force: true }));
	const calls = path.join(root, "calls.jsonl");
	const feed = path.join(root, "feed.json");
	const globalRoot = path.join(root, "global");
	const installRoot = path.join(globalRoot, "node_modules", "@harnessl3-pi", "pi-coding-agent");
	const mock = await writeMockNpm(root);
	await writeJson(feed, { version: "1.7.0+harness.2" });
	const env = minimalEnv({
		B33_CALLS: calls,
		B33_FEED: feed,
		B33_GLOBAL_ROOT: globalRoot,
		B33_INSTALL_ROOT: installRoot,
	});
	return {
		root,
		calls,
		feed,
		globalRoot,
		installRoot,
		mock,
		env,
		request(overrides = {}) {
			return {
				platform: process.platform,
				installMethod: "npm",
				installed,
				installRoot,
				packageManagerManaged: true,
				npmCommand: [process.execPath, mock],
				env,
				...overrides,
			};
		},
	};
}

test("unknown install methods do not read the channel or run a command", async (t) => {
	const f = await fixture(t, "unknown");
	const result = await runDownstreamSelfUpdate(
		f.request({
			installMethod: "unknown",
			readRelease: () => {
				throw new Error("channel must not be read");
			},
		}),
	);
	assert.equal(result.kind, "disabled");
	assert.equal(result.reason, "unknown-install-method");
	assert.deepEqual(await readCalls(f.calls), []);
});

test("an official installation is left untouched", async (t) => {
	const f = await fixture(t, "official");
	const result = await runDownstreamSelfUpdate(
		f.request({
			installed: { packageName: OFFICIAL_PACKAGE_NAME, version: "1.7.0" },
			readRelease: () => {
				throw new Error("channel must not be read");
			},
		}),
	);
	assert.equal(result.kind, "disabled");
	assert.equal(result.reason, "not-downstream-install");
	assert.deepEqual(await readCalls(f.calls), []);
});

test("an unmanaged npm install is disabled before the channel is read", async (t) => {
	const f = await fixture(t, "unmanaged");
	const result = await runDownstreamSelfUpdate(
		f.request({
			packageManagerManaged: false,
			readRelease: () => {
				throw new Error("channel must not be read");
			},
		}),
	);
	assert.equal(result.kind, "disabled");
	assert.equal(result.reason, "unmanaged-install");
});

test("npm installs the exact downstream version from the downstream dist-tag", async (t) => {
	const f = await fixture(t, "npm-update");
	const result = await runDownstreamSelfUpdate(f.request());
	assert.equal(result.kind, "updated");
	assert.equal(result.from, "1.7.0+harness.1");
	assert.equal(result.to, "1.7.0+harness.2");
	const calls = await readCalls(f.calls);
	assert.equal(calls.length, 2);
	assert.deepEqual(calls[0], ["view", `${DOWNSTREAM_PACKAGE_NAME}@harness-latest`, "version", "--json"]);
	assert.equal(calls[1][0], "install");
	assert.equal(calls[1].at(-1), `${DOWNSTREAM_PACKAGE_NAME}@1.7.0+harness.2`);
	assert.equal(calls.flat().some((arg) => arg.includes(OFFICIAL_PACKAGE_NAME)), false);
	const installedPackage = JSON.parse(await readFile(path.join(f.installRoot, "package.json"), "utf8"));
	assert.deepEqual(installedPackage, { name: DOWNSTREAM_PACKAGE_NAME, version: "1.7.0+harness.2" });
});

test("a failed channel read disables the update without falling back", async (t) => {
	const f = await fixture(t, "channel-fail");
	const result = await runDownstreamSelfUpdate({
		...f.request(),
		env: { ...f.env, B33_VIEW_FAIL: "1" },
	});
	assert.equal(result.kind, "disabled");
	assert.equal(result.reason, "channel-unavailable");
	const calls = await readCalls(f.calls);
	assert.equal(calls.length, 1);
	assert.equal(calls[0][0], "view");
});

test("a malicious feed naming the official package is rejected", async (t) => {
	const f = await fixture(t, "wrong-package");
	const result = await runDownstreamSelfUpdate(
		f.request({
			release: {
				packageName: OFFICIAL_PACKAGE_NAME,
				version: "1.7.0+harness.2",
				distTag: "harness-latest",
			},
		}),
	);
	assert.equal(result.kind, "disabled");
	assert.equal(result.reason, "wrong-release-package");
	assert.deepEqual(await readCalls(f.calls), []);
});

test("a managed install runs the downstream updater instead of npm", async (t) => {
	const f = await fixture(t, "managed");
	const managedRoot = path.join(f.root, "managed");
	const installRoot = path.join(managedRoot, "releases", "1.7.0");
	const updater = path.join(managedRoot, "update.mjs");
	const argsFile = path.join(f.root, "update-args.json");
	await mkdir(managedRoot, { recursive: true });
	await writeFile(
		updater,
		`import { writeFileSync } from "node:fs";\nwriteFileSync(${JSON.stringify(argsFile)}, JSON.stringify(process.argv.slice(2)));\n`,
	);
	const result = await runDownstreamSelfUpdate(
		f.request({
			installMethod: "unknown",
			managedRoot,
			managedUpdater: updater,
			installRoot,
			nodeExecutable: process.execPath,
		}),
	);
	assert.equal(result.kind, "updated");
	assert.equal(result.command.command, process.execPath);
	assert.deepEqual(JSON.parse(await readFile(argsFile, "utf8")), [
		"--package",
		DOWNSTREAM_PACKAGE_NAME,
		"--version",
		"1.7.0+harness.2",
	]);
	const calls = await readCalls(f.calls);
	assert.equal(calls.length, 1);
	assert.equal(calls[0][0], "view");
});

test("a newer installed revision is up to date and does not execute", async (t) => {
	const f = await fixture(t, "up-to-date");
	let executed = false;
	const result = await runDownstreamSelfUpdate(
		f.request({
			installed: { packageName: DOWNSTREAM_PACKAGE_NAME, version: "1.7.0+harness.3" },
			execute: async () => {
				executed = true;
				return 0;
			},
		}),
	);
	assert.equal(result.kind, "up-to-date");
	assert.equal(executed, false);
	const calls = await readCalls(f.calls);
	assert.equal(calls.length, 1);
});

test("force runs the update even when the revision is equal", async (t) => {
	const f = await fixture(t, "force");
	const result = await runDownstreamSelfUpdate(
		f.request({
			installed: { packageName: DOWNSTREAM_PACKAGE_NAME, version: "1.7.0+harness.2" },
			force: true,
			execute: async () => 0,
		}),
	);
	assert.equal(result.kind, "updated");
});

test("an explicit user command is expanded with downstream placeholders", async (t) => {
	const f = await fixture(t, "configured");
	const script = path.join(f.root, "configured-update.mjs");
	const argsFile = path.join(f.root, "configured-args.json");
	await writeFile(
		script,
		`import { writeFileSync } from "node:fs";\nwriteFileSync(${JSON.stringify(argsFile)}, JSON.stringify(process.argv.slice(2)));\n`,
	);
	const result = await runDownstreamSelfUpdate(
		f.request({
			installMethod: "unknown",
			configuredArgv: [process.execPath, script, "npm:{packageName}@{version}"],
		}),
	);
	assert.equal(result.kind, "updated");
	assert.deepEqual(JSON.parse(await readFile(argsFile, "utf8")), ["npm:@harnessl3-pi/pi-coding-agent@1.7.0+harness.2"]);
});

test("an explicit command naming the official package is rejected", async (t) => {
	const f = await fixture(t, "configured-official");
	const result = await runDownstreamSelfUpdate(
		f.request({
			installMethod: "unknown",
			configuredArgv: ["npm", "install", "-g", OFFICIAL_PACKAGE_NAME],
		}),
	);
	assert.equal(result.kind, "disabled");
	assert.equal(result.reason, "official-package-reference");
});

test("a failing update command is reported without claiming success", async (t) => {
	const f = await fixture(t, "failed");
	const result = await runDownstreamSelfUpdate(
		f.request({
			execute: async () => 7,
		}),
	);
	assert.equal(result.kind, "failed");
	assert.equal(result.exitCode, 7);
	assert.equal(result.command.args.at(-1), `${DOWNSTREAM_PACKAGE_NAME}@1.7.0+harness.2`);
});
