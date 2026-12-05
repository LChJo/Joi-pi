// Verify release staging produces a downstream package identity and the staged CLI reports it.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { stageRelease } from "../../../../../../scripts/downstream/b33-stage-release.mjs";
import { DOWNSTREAM_COMMAND_NAME, DOWNSTREAM_PACKAGE_NAME } from "./identity.ts";
import { makeTestRoot, minimalEnv } from "./test-support.mjs";

const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(moduleDir, "../../../../../..");
const sourceDir = path.join(repoRoot, "packages/coding-agent");
const bundleEntry = path.join(sourceDir, "dist", "bundle", "cli.js");

test("staging rewrites only release identity and keeps pinned upstream dependencies", async (t) => {
	if (!existsSync(bundleEntry)) {
		t.skip("built CLI is missing; run the build before this test");
		return;
	}
	const root = await makeTestRoot("stage");
	t.after(() => rm(root, { recursive: true, force: true }));
	const outputDir = path.join(root, "package");
	const result = await stageRelease({ sourceDir, outDir: outputDir, revision: 7 });

	assert.equal(result.packageJson.name, DOWNSTREAM_PACKAGE_NAME);
	assert.equal(result.packageJson.version, "1.7.0+harness.7");
	assert.deepEqual(result.packageJson.bin, { [DOWNSTREAM_COMMAND_NAME]: "dist/bundle/cli.js" });
	assert.equal(result.packageJson.dependencies["@earendil-works/pi-ai"], "1.7.0");
	assert.equal(result.packageJson.dependencies["@earendil-works/pi-coding-agent"], undefined);
	assert.equal(result.packageJson.devDependencies, undefined);

	const stagedPackage = JSON.parse(await readFile(path.join(outputDir, "package.json"), "utf8"));
	assert.equal(stagedPackage.name, DOWNSTREAM_PACKAGE_NAME);
	assert.equal(stagedPackage.version, "1.7.0+harness.7");

	const identity = JSON.parse(await readFile(path.join(outputDir, "release-identity.json"), "utf8"));
	const sourceBytes = await readFile(path.join(sourceDir, "package.json"));
	assert.equal(identity.sourcePackageJson.bytes, sourceBytes.length);
	assert.equal(identity.sourcePackageJson.sha256, createHash("sha256").update(sourceBytes).digest("hex"));
	assert.equal(identity.bundleEntry, "dist/bundle/cli.js");
	assert.equal(existsSync(path.join(outputDir, "dist", "bundle", "cli.js")), true);
});

test("the staged CLI --version reports the downstream version", async (t) => {
	if (!existsSync(bundleEntry)) {
		t.skip("built CLI is missing; run the build before this test");
		return;
	}
	const root = await makeTestRoot("stage-version");
	t.after(() => rm(root, { recursive: true, force: true }));
	const outputDir = path.join(root, "package");
	await stageRelease({ sourceDir, outDir: outputDir, revision: 7 });
	const home = path.join(root, "home");
	const result = spawnSync(process.execPath, [path.join(outputDir, "dist", "bundle", "cli.js"), "--version"], {
		cwd: outputDir,
		encoding: "utf8",
		env: minimalEnv({
			HOME: home,
			USERPROFILE: home,
			PI_OFFLINE: "1",
			PI_CODING_AGENT_DIR: path.join(root, "agent"),
			PI_SKIP_VERSION_CHECK: "1",
		}),
		windowsHide: true,
	});
	assert.equal(result.status, 0, result.stderr);
	assert.equal(result.stdout.trim(), "1.7.0+harness.7");
});
