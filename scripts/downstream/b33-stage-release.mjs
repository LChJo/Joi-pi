// Stage a downstream release package from the built Pi tree without publishing or touching the workspace.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
	DOWNSTREAM_COMMAND_NAME,
	DOWNSTREAM_PACKAGE_NAME,
	makeDownstreamVersion,
	parseDownstreamVersion,
} from "../../packages/coding-agent/src/extensions/harness/b33-release/identity.ts";

const repoRoot = path.resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

/** Build a release staging directory with the downstream package identity. */
export async function stageRelease(options = {}) {
	const sourceDir = path.resolve(options.sourceDir ?? path.join(repoRoot, "packages/coding-agent"));
	const outputDir = path.resolve(options.outDir ?? path.join(repoRoot, ".artifacts/b33-stage/package"));
	const revision = options.revision ?? 1;

	const sourcePackagePath = path.join(sourceDir, "package.json");
	const sourceBytes = await readFile(sourcePackagePath);
	const sourcePackage = JSON.parse(sourceBytes.toString("utf8"));
	const baseMatch = /^(\d+\.\d+\.\d+)(?:\+harness\.\d+)?$/.exec(String(sourcePackage.version));
	if (!baseMatch) {
		throw new Error(`Source package version is not a plain semver base: ${sourcePackage.version}`);
	}
	const stagedVersion = options.version ?? makeDownstreamVersion(baseMatch[1], revision);
	if (!parseDownstreamVersion(stagedVersion)) {
		throw new Error(`Staged version is not a downstream version: ${stagedVersion}`);
	}

	const sourceAbsolute = path.resolve(sourceDir);
	const outputAbsolute = path.resolve(outputDir);
	if (outputAbsolute === sourceAbsolute || outputAbsolute.startsWith(`${sourceAbsolute}${path.sep}`)) {
		throw new Error("Release staging output must not be inside the source package");
	}
	const distDir = path.join(sourceAbsolute, "dist");
	if (!existsSync(path.join(distDir, "bundle", "cli.js"))) {
		throw new Error(`Built CLI is missing: ${path.join(distDir, "bundle", "cli.js")}. Run the build first.`);
	}

	await rm(outputAbsolute, { recursive: true, force: true });
	await mkdir(outputAbsolute, { recursive: true });
	await cp(distDir, path.join(outputAbsolute, "dist"), { recursive: true });
	for (const entry of ["README.md", "CHANGELOG.md", "schemas", "docs", "examples"]) {
		const from = path.join(sourceAbsolute, entry);
		if (existsSync(from)) {
			await cp(from, path.join(outputAbsolute, entry), { recursive: true });
		}
	}

	const sourceBin = typeof sourcePackage.bin?.pi === "string" ? sourcePackage.bin.pi : "dist/bundle/cli.js";
	const stagedPackage = {
		...sourcePackage,
		name: DOWNSTREAM_PACKAGE_NAME,
		version: stagedVersion,
		bin: { [DOWNSTREAM_COMMAND_NAME]: sourceBin },
		description: `${sourcePackage.description ?? "Pi coding agent"} (downstream ${DOWNSTREAM_COMMAND_NAME})`,
	};
	// The release manifest carries runtime metadata only; workspace scripts and dev dependencies are
	// not part of the published install.
	delete stagedPackage.devDependencies;
	delete stagedPackage.scripts;
	delete stagedPackage.packageManager;
	delete stagedPackage.repository;
	delete stagedPackage.homepage;
	delete stagedPackage.bugs;
	await writeFile(path.join(outputAbsolute, "package.json"), `${JSON.stringify(stagedPackage, null, "\t")}\n`);

	const identity = {
		schemaVersion: 1,
		packageName: DOWNSTREAM_PACKAGE_NAME,
		version: stagedVersion,
		command: DOWNSTREAM_COMMAND_NAME,
		sourcePackage: sourcePackage.name,
		sourceVersion: sourcePackage.version,
		baseVersion: baseMatch[1],
		revision,
		sourcePackageJson: {
			bytes: sourceBytes.length,
			sha256: createHash("sha256").update(sourceBytes).digest("hex"),
		},
		bundleEntry: `dist/bundle/cli.js`,
	};
	await writeFile(path.join(outputAbsolute, "release-identity.json"), `${JSON.stringify(identity, null, "\t")}\n`);
	return { outputDir: outputAbsolute, packageJson: stagedPackage, identity };
}

function parseArgs(argv) {
	const options = {};
	for (let index = 0; index < argv.length; index += 1) {
		const arg = argv[index];
		if (arg === "--source") options.sourceDir = argv[++index];
		else if (arg === "--out") options.outDir = argv[++index];
		else if (arg === "--revision") options.revision = Number(argv[++index]);
		else if (arg === "--version") options.version = argv[++index];
		else throw new Error(`Unknown argument: ${arg}`);
	}
	return options;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	try {
		const result = await stageRelease(parseArgs(process.argv.slice(2)));
		console.log(JSON.stringify({ outputDir: result.outputDir, identity: result.identity }, null, 2));
	} catch (error) {
		console.error(error instanceof Error ? error.message : String(error));
		process.exitCode = 1;
	}
}
