// Download and install only the authenticated Joi release for the current platform.
import { createHash } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { compare, valid } from "semver";
import { detectInstallMethod, getPackageDir, getSelfUpdateCommand, PACKAGE_NAME, VERSION } from "../config.ts";
import { spawnProcess, waitForChildProcess } from "../utils/child-process.ts";
import { quarantineWindowsNativeDependencies } from "../utils/windows-self-update.ts";
import { harnessAvailable, invokeHarness } from "./harness-runtime.ts";
import { getLatestJoiRelease, type JoiRelease } from "./release.ts";
import { stopWeb } from "./service.ts";

/** Download an archive with a bounded transfer and verify GitHub's asset digest before installation. */
export async function downloadJoiRelease(release: JoiRelease, path: string): Promise<void> {
	const response = await fetch(release.url, { signal: AbortSignal.timeout(300000) });
	if (!response.ok || !response.body) throw new Error(`Joi download failed: HTTP ${response.status}`);
	await pipeline(Readable.from(verifiedChunks(response.body, release)), createWriteStream(path, { flags: "wx" }));
}

async function* verifiedChunks(body: ReadableStream<Uint8Array>, release: JoiRelease): AsyncGenerator<Uint8Array> {
	const reader = body.getReader();
	const hash = createHash("sha256");
	let received = 0;
	try {
		while (true) {
			const chunk = await reader.read();
			if (chunk.done) break;
			received += chunk.value.length;
			if (received > release.size) throw new Error("Joi package exceeds its published size");
			hash.update(chunk.value);
			yield chunk.value;
		}
		if (received !== release.size || hash.digest("hex") !== release.sha256)
			throw new Error("Joi package SHA-256 or size mismatch");
	} finally {
		await reader.cancel().catch(() => {});
		reader.releaseLock();
	}
}

/** Update an existing global npm Joi install; never invoke Pi's release resolver. */
export async function runJoiSelfUpdate(root: string, force: boolean): Promise<void> {
	if (process.env.PI_OFFLINE) throw new Error("Joi self-update is unavailable in offline mode");
	if (PACKAGE_NAME !== "@joi-pi/joi" || !valid(VERSION) || detectInstallMethod() !== "npm")
		throw new Error("Joi self-update requires a global npm installation of @joi-pi/joi");
	const release = await getLatestJoiRelease();
	if (!release) throw new Error("No published Joi package for this platform");
	const comparison = compare(release.version, VERSION);
	if (comparison < 0 || (comparison === 0 && !force)) {
		console.log(`Joi is already up to date (${VERSION})`);
		return;
	}
	const directory = await mkdtemp(join(tmpdir(), "joi-update-"));
	try {
		const path = join(directory, "joi.tgz");
		const command = getSelfUpdateCommand(PACKAGE_NAME, undefined, { packageName: PACKAGE_NAME, installSpec: path });
		if (!command) throw new Error("Joi self-update could not verify the global npm installation");
		await downloadJoiRelease(release, path);
		// Stop only the services belonging to the selected configuration root before replacing package files.
		if (harnessAvailable()) {
			const result = await invokeHarness(["serve", "stop"], root, root);
			if (result.exitCode !== 0) throw new Error("Could not stop the embedded HarnessL3 service");
		}
		await stopWeb(root);
		if (process.platform === "win32") quarantineWindowsNativeDependencies(getPackageDir());
		const code = await waitForChildProcess(spawnProcess(command.command, command.args, { stdio: "inherit" }));
		if (code !== 0) throw new Error(`Joi installation failed (exit ${code ?? "unknown"})`);
		const installed: unknown = JSON.parse(await readFile(join(getPackageDir(), "package.json"), "utf8"));
		if (
			!installed ||
			typeof installed !== "object" ||
			!("name" in installed) ||
			installed.name !== PACKAGE_NAME ||
			!("version" in installed) ||
			installed.version !== release.version
		)
			throw new Error("Joi installation did not report the expected version");
		console.log(`Updated Joi from ${VERSION} to ${release.version}`);
	} finally {
		await rm(directory, { recursive: true, force: true });
	}
}
