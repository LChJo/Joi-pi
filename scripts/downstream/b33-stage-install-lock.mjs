// Produce a downstream install-lock candidate from the current generated lock without touching the workspace.
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
	DOWNSTREAM_COMMAND_NAME,
	DOWNSTREAM_PACKAGE_NAME,
	parseDownstreamVersion,
} from "../../packages/coding-agent/src/extensions/harness/b33-release/identity.ts";

const repoRoot = path.resolve(fileURLToPath(new URL("..", import.meta.url)), "..");
const INSTALLER_NAME = "@harnessl3-pi/pi-coding-agent-install";
const OLD_PACKAGE_KEY = "node_modules/@earendil-works/pi-coding-agent";
const NEW_PACKAGE_KEY = `node_modules/${DOWNSTREAM_PACKAGE_NAME}`;

/** Rewrite the generated installer lock to the downstream CLI package identity. */
export async function stageInstallLock(options = {}) {
	const sourceDir = path.resolve(options.sourceDir ?? path.join(repoRoot, "packages/coding-agent/install-lock"));
	const outDir = path.resolve(options.outDir ?? path.join(repoRoot, ".artifacts/b33-stage/install-lock"));
	const version = options.version;
	if (!version || !parseDownstreamVersion(version)) {
		throw new Error(`A downstream version is required: ${version}`);
	}

	const sourcePackage = JSON.parse(await readFile(path.join(sourceDir, "package.json"), "utf8"));
	const sourceLock = JSON.parse(await readFile(path.join(sourceDir, "package-lock.json"), "utf8"));
	const oldEntry = sourceLock.packages[OLD_PACKAGE_KEY];
	if (!oldEntry) {
		throw new Error(`Source install lock has no ${OLD_PACKAGE_KEY} entry`);
	}

	const dependencies = { [DOWNSTREAM_PACKAGE_NAME]: version };
	const installerPackage = {
		...sourcePackage,
		name: INSTALLER_NAME,
		version,
		dependencies,
	};
	const lock = structuredClone(sourceLock);
	lock.name = INSTALLER_NAME;
	lock.version = version;
	lock.packages[""] = {
		name: INSTALLER_NAME,
		version,
		dependencies,
		...(sourcePackage.engines ? { engines: sourcePackage.engines } : {}),
	};
	delete lock.packages[OLD_PACKAGE_KEY];
	lock.packages[NEW_PACKAGE_KEY] = {
		...oldEntry,
		version,
		resolved: `https://registry.npmjs.org/${DOWNSTREAM_PACKAGE_NAME}/-/pi-coding-agent-${version}.tgz`,
		bin: { [DOWNSTREAM_COMMAND_NAME]: "dist/bundle/cli.js" },
	};
	lock.packages = Object.fromEntries(
		Object.entries(lock.packages).sort(([left], [right]) => left.localeCompare(right)),
	);
	validate(lock, version);

	await rm(outDir, { recursive: true, force: true });
	await mkdir(outDir, { recursive: true });
	await writeFile(path.join(outDir, "package.json"), `${JSON.stringify(installerPackage, null, "\t")}\n`);
	await writeFile(path.join(outDir, "package-lock.json"), `${JSON.stringify(lock, null, "\t")}\n`);
	return { outDir, installerPackage, lock };
}

function validate(lock, version) {
	if (lock.packages[OLD_PACKAGE_KEY]) throw new Error("Official coding-agent entry survived the rewrite");
	const entry = lock.packages[NEW_PACKAGE_KEY];
	if (!entry) throw new Error("Downstream coding-agent entry is missing");
	if (entry.version !== version) throw new Error("Downstream coding-agent version does not match");
	if (entry.bin?.[DOWNSTREAM_COMMAND_NAME] !== "dist/bundle/cli.js") throw new Error("Downstream bin is missing");
	if (!String(entry.resolved).includes(DOWNSTREAM_PACKAGE_NAME)) throw new Error("Downstream tarball URL is wrong");
	if (JSON.stringify(lock).includes("@earendil-works/pi-coding-agent")) {
		throw new Error("Install lock still references the official coding-agent package");
	}
	for (const [lockPath, value] of Object.entries(lock.packages)) {
		for (const dependency of Object.keys(value.dependencies ?? {})) {
			if (dependency === "@earendil-works/pi-coding-agent") {
				throw new Error(`Official coding-agent dependency remains at ${lockPath || "root"}`);
			}
		}
	}
}

function parseArgs(argv) {
	const options = {};
	for (let index = 0; index < argv.length; index += 1) {
		const arg = argv[index];
		if (arg === "--source") options.sourceDir = argv[++index];
		else if (arg === "--out") options.outDir = argv[++index];
		else if (arg === "--version") options.version = argv[++index];
		else if (arg === "--release-dir") options.releaseDir = argv[++index];
		else throw new Error(`Unknown argument: ${arg}`);
	}
	return options;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	try {
		const options = parseArgs(process.argv.slice(2));
		if (options.releaseDir) {
			const identityPath = path.join(path.resolve(options.releaseDir), "release-identity.json");
			if (!existsSync(identityPath)) throw new Error(`Missing release identity: ${identityPath}`);
			options.version = JSON.parse(await readFile(identityPath, "utf8")).version;
		}
		const result = await stageInstallLock(options);
		console.log(JSON.stringify({ outDir: result.outDir, version: result.installerPackage.version }, null, 2));
	} catch (error) {
		console.error(error instanceof Error ? error.message : String(error));
		process.exitCode = 1;
	}
}
