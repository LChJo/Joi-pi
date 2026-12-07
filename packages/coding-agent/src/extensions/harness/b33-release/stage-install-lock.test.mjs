// Verify the install-lock candidate points the installer at the downstream CLI package.
import assert from "node:assert/strict";
import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { stageInstallLock } from "../../../../../../scripts/downstream/b33-stage-install-lock.mjs";
import { DOWNSTREAM_COMMAND_NAME, DOWNSTREAM_PACKAGE_NAME } from "./identity.ts";
import { makeTestRoot } from "./test-support.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../../..");

test("install-lock candidate replaces the official CLI entry and keeps upstream pins", async (t) => {
	const root = await makeTestRoot("install-lock");
	t.after(() => rm(root, { recursive: true, force: true }));
	const result = await stageInstallLock({ outDir: path.join(root, "install-lock"), version: "1.7.0+harness.1" });

	const packageJson = JSON.parse(await readFile(path.join(result.outDir, "package.json"), "utf8"));
	const lock = JSON.parse(await readFile(path.join(result.outDir, "package-lock.json"), "utf8"));
	assert.equal(packageJson.name, "@harnessl3-pi/pi-coding-agent-install");
	assert.equal(packageJson.version, "1.7.0+harness.1");
	assert.deepEqual(packageJson.dependencies, { [DOWNSTREAM_PACKAGE_NAME]: "1.7.0+harness.1" });
	assert.deepEqual(lock.packages[""].dependencies, { [DOWNSTREAM_PACKAGE_NAME]: "1.7.0+harness.1" });

	const entry = lock.packages[`node_modules/${DOWNSTREAM_PACKAGE_NAME}`];
	assert.equal(entry.version, "1.7.0+harness.1");
	assert.equal(entry.bin[DOWNSTREAM_COMMAND_NAME], "dist/bundle/cli.js");
	assert.equal(
		entry.resolved,
		`https://registry.npmjs.org/${DOWNSTREAM_PACKAGE_NAME}/-/pi-coding-agent-1.7.0+harness.1.tgz`,
	);
	assert.equal(lock.packages["node_modules/@earendil-works/pi-coding-agent"], undefined);
	assert.equal(JSON.stringify(lock).includes("@earendil-works/pi-coding-agent"), false);

	const upstream = JSON.parse(
		await readFile(path.join(repoRoot, "packages/coding-agent/install-lock/package-lock.json"), "utf8"),
	);
	assert.equal(Object.keys(lock.packages).length, Object.keys(upstream.packages).length);
	assert.deepEqual(lock.packages["node_modules/@earendil-works/pi-ai"], upstream.packages["node_modules/@earendil-works/pi-ai"]);
});
