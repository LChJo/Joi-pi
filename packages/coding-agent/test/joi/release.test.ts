import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ENV_AGENT_DIR } from "../../src/config.ts";
import { setAgentEdition } from "../../src/joi/edition.ts";
import { checkForNewAgentVersion, getLatestJoiRelease } from "../../src/joi/release.ts";
import * as selfUpdate from "../../src/joi/self-update.ts";
import { handlePackageCommand } from "../../src/package-manager-cli.ts";

const payload = Buffer.from("release archive fixture");
const sha256 = createHash("sha256").update(payload).digest("hex");
const version = "1.7.0-agent.8";
const name = `joi-${version}-${process.platform}-${process.arch}.tgz`;
const url = `https://github.com/LChJo/Joi-pi/releases/download/joi-v${version}/${name}`;
const asset = { name, state: "uploaded", size: payload.length, digest: `sha256:${sha256}` };
const published = { tag_name: `joi-v${version}`, draft: false, prerelease: false, assets: [asset] };

describe("Joi release channel", () => {
	beforeEach(() => {
		setAgentEdition("joi");
		vi.stubEnv("PI_OFFLINE", undefined);
		vi.stubEnv("PI_SKIP_VERSION_CHECK", undefined);
	});
	afterEach(() => {
		setAgentEdition("pi");
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		vi.unstubAllEnvs();
	});
	it("chooses only the native platform and derives the download URL from the pinned repository", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(async () =>
				Response.json({
					...published,
					assets: [
						{ ...asset, name: "other-platform.tgz" },
						{ ...asset, browser_download_url: "https://example.com/wrong" },
					],
				}),
			),
		);
		await expect(getLatestJoiRelease()).resolves.toEqual({ version, url, sha256, size: payload.length });
	});
	it.each([
		{ ...published, draft: true },
		{ ...published, prerelease: true },
		{ ...published, tag_name: "v1.8.0" },
		{ ...published, assets: [{ ...asset, digest: null }] },
		{ ...published, assets: [{ ...asset, name: "other.tgz" }] },
	])("rejects a release without a validated native asset", async (release) => {
		vi.stubGlobal(
			"fetch",
			vi.fn(async () => Response.json(release)),
		);
		await expect(getLatestJoiRelease()).resolves.toBeUndefined();
	});
	it("does not notify for equal or older Joi versions or disabled checks", async () => {
		const fetchMock = vi.fn(async () => Response.json(published));
		vi.stubGlobal("fetch", fetchMock);
		await expect(checkForNewAgentVersion(version)).resolves.toBeUndefined();
		await expect(checkForNewAgentVersion("1.7.0-agent.9")).resolves.toBeUndefined();
		vi.stubEnv("PI_SKIP_VERSION_CHECK", "1");
		await expect(checkForNewAgentVersion("1.7.0-agent.7")).resolves.toBeUndefined();
		expect(fetchMock).toHaveBeenCalledTimes(2);
	});
	it("keeps the native Pi release channel unchanged", async () => {
		setAgentEdition("pi");
		const fetchMock = vi.fn(async () => Response.json({ version: "1.8.0" }));
		vi.stubGlobal("fetch", fetchMock);
		await expect(checkForNewAgentVersion("1.7.0")).resolves.toEqual({ version: "1.8.0" });
		expect(fetchMock).toHaveBeenCalledWith("https://pi.dev/api/latest-version", expect.anything());
	});
	it("routes the existing self-update command to Joi, including aliases", async () => {
		const root = mkdtempSync(join(tmpdir(), "joi-update-test-"));
		vi.stubEnv(ENV_AGENT_DIR, root);
		const run = vi.spyOn(selfUpdate, "runJoiSelfUpdate").mockResolvedValue(undefined);
		try {
			for (const args of [["update"], ["update", "--self"], ["update", "joi"], ["update", "pi", "--force"]]) {
				await expect(handlePackageCommand(args)).resolves.toBe(true);
				expect(run).toHaveBeenLastCalledWith(root, args.includes("--force"));
			}
			expect(run).toHaveBeenCalledTimes(4);
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	});
});

describe("Joi release download", () => {
	const release = { version, url, sha256, size: payload.length };
	const directories: string[] = [];
	function destination(): string {
		const directory = mkdtempSync(join(tmpdir(), "joi-download-test-"));
		directories.push(directory);
		return join(directory, "joi.tgz");
	}
	afterEach(() => {
		vi.unstubAllGlobals();
		for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true });
	});
	it("checks size and SHA-256 before returning the archive", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(async () => new Response(payload)),
		);
		const path = destination();
		await selfUpdate.downloadJoiRelease(release, path);
		expect(readFileSync(path)).toEqual(payload);
	});
	it("rejects mismatched content and excess bytes", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(async () => new Response(payload)),
		);
		await expect(
			selfUpdate.downloadJoiRelease({ ...release, sha256: "0".repeat(64) }, destination()),
		).rejects.toThrow("SHA-256");
		await expect(selfUpdate.downloadJoiRelease({ ...release, size: 1 }, destination())).rejects.toThrow(
			"published size",
		);
	});
});
