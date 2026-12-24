// Stage the four SDK packages without changing Pi's workspaces or Joi's CLI package.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { execNpmSync } from "../../npm-command.mjs";
import { extractHarness } from "../agent-edition/harness.mjs";
import joi from "../agent-edition/package.json" with { type: "json" };
import sdk from "./version.json" with { type: "json" };

const { version } = sdk;
const root = fileURLToPath(new URL("../../../", import.meta.url));
const artifacts = join(root, ".artifacts");
const packages = [
	{ dir: "ai", name: "pi-ai", upstream: "pi-ai" },
	{ dir: "agent", name: "pi-agent-core", upstream: "pi-agent-core" },
	{ dir: "coding-agent", name: "pi-agent", upstream: "pi-coding-agent" },
	{ dir: "coding-agent", name: "pi-harness", upstream: "pi-coding-agent" },
];

assert.match(version, /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/);
mkdirSync(artifacts, { recursive: true });
const out = process.argv[2] ? resolve(process.argv[2]) : mkdtempSync(join(artifacts, `joi-sdk-${version}-`));
if (process.argv[2]) {
	assert(out.startsWith(artifacts + sep), "Use a fresh directory under .artifacts");
	mkdirSync(out);
}

const work = mkdtempSync(join(tmpdir(), "joi-sdk-"));
try {
	const archives = [];
	for (const spec of packages) {
		const stage = join(work, spec.name);
		stagePackage(join(root, "packages", spec.dir), stage, spec);
		const filename = execNpmSync(["pack", "--ignore-scripts", "--silent", "--pack-destination", work], {
			cwd: stage, encoding: "utf8",
		}).trim();
		assert.equal(filename, `joi-pi-${spec.name}-${version}.tgz`);
		const archive = join(work, filename.slice("joi-pi-".length));
		renameSync(join(work, filename), archive);
		archives.push(archive);
	}
	verifyConsumer(join(work, "consumer"), archives);
	const hashes = archives.map((path) => {
		const archive = join(out, basename(path));
		cpSync(path, archive);
		const digest = createHash("sha256").update(readFileSync(archive)).digest("hex");
		return `${digest}  ${basename(path)}\n`;
	});
	writeFileSync(join(out, "SHA256SUMS"), hashes.join(""));
	console.log(`Verified Joi SDK ${version} in ${out}`);
} finally {
	rmSync(work, { recursive: true, force: true });
}

function stagePackage(source, stage, spec) {
	const { name, upstream: upstreamPackage } = spec;
	const manifest = JSON.parse(readFileSync(join(source, "package.json"), "utf8"));
	assert.equal(manifest.name, `@earendil-works/${upstreamPackage}`);
	assert(existsSync(join(source, "dist/index.js")), "Run npm run build:offline first");
	const upstream = manifest.version;
	manifest.name = `@joi-pi/${name}`;
	manifest.version = version;
	manifest.repository.url = "git+https://github.com/LChJo/Joi-pi.git";
	delete manifest.bin;
	delete manifest.scripts;
	delete manifest.devDependencies;
	delete manifest.overrides;
	// Peers let the consumer supply local tarballs without resolving unpublished names on npm.
	for (const sibling of packages) {
		if (sibling.upstream === upstreamPackage) continue;
		const original = `@earendil-works/${sibling.upstream}`;
		if (!Object.hasOwn(manifest.dependencies, original)) continue;
		assert.equal(manifest.dependencies[original], upstream);
		delete manifest.dependencies[original];
		manifest.peerDependencies ??= {};
		manifest.peerDependencies[`@joi-pi/${sibling.name}`] = version;
	}
	if (name === "pi-harness" || name === "pi-agent") {
		const harness = name === "pi-harness";
		manifest.description = harness
			? "Joi coding agent SDK with built-in workflows and embedded HarnessL3"
			: "Joi coding agent SDK with built-in workflows without HarnessL3";
		manifest.main = harness ? "./dist/joi/sdk.js" : "./dist/joi/sdk-agent.js";
		manifest.types = harness ? "./dist/joi/sdk.d.ts" : "./dist/joi/sdk-agent.d.ts";
		manifest.exports["."] = { types: manifest.types, import: manifest.main };
		manifest.exports["./rpc-entry"].import = "./dist/rpc-entry.js";
	}
	mkdirSync(stage);
	if (name === "pi-harness") stageHarness(stage, manifest);
	for (const file of manifest.files) {
		const path = join(source, file);
		if (file === "README.md" || !existsSync(path)) continue;
		cpSync(path, join(stage, file), {
			recursive: true,
			filter: (entry) => !["node_modules", "bundle", "bun"].includes(basename(entry)) && !entry.endsWith(".map"),
		});
	}
	cpSync(join(root, "LICENSE"), join(stage, "LICENSE"));
	cpSync(join(root, "docs/downstream/joi-sdk.md"), join(stage, "README.md"));
	writeFileSync(join(stage, "package.json"), JSON.stringify(manifest, null, "\t") + "\n");
	const dist = join(stage, "dist");
	for (const path of readdirSync(dist, { recursive: true })) {
		if (!path.endsWith(".js") && !path.endsWith(".d.ts")) continue;
		const target = join(dist, path);
		const text = readFileSync(target, "utf8");
		const updated = sdkModule(path.replaceAll("\\", "/"), text, upstream, name);
		if (updated !== text) writeFileSync(target, updated);
	}
}

function stageHarness(stage, manifest) {
	const embedded = join(stage, "node_modules", "harnessl3");
	const info = extractHarness(embedded, joi);
	manifest.dependencies.harnessl3 = info.packageVersion;
	manifest.bundleDependencies = ["harnessl3"];
	manifest.joiHarnessCommit = info.sourceCommit;
	manifest.joiHarnessSha256 = joi.joiHarnessSha256;
	manifest.engines = joi.engines;
	// Keep the JS runtime in the tarball. npm selects the consumer's native bindings,
	// not those of the build machine, from the same reviewed production lock.
	const lock = JSON.parse(readFileSync(join(embedded, "package-lock.json"), "utf8"));
	manifest.optionalDependencies ??= {};
	for (const [path, entry] of Object.entries(lock.packages)) {
		if (entry.dev || !entry.optional) continue;
		assert(entry.os || entry.cpu, path);
		assert.match(path, /^node_modules\/(?:@[^/]+\/)?[^/]+$/);
		const name = path.slice("node_modules/".length);
		assert(!Object.hasOwn(manifest.optionalDependencies, name));
		manifest.optionalDependencies[name] = entry.version;
	}
	execNpmSync(["ci", "--omit=dev", "--omit=optional", "--ignore-scripts", "--prefer-offline", "--no-audit", "--no-fund"], {
		cwd: embedded, stdio: "inherit",
	});
}

function sdkModule(path, text, upstream, packageName) {
	// Include type augmentations, lazy imports and subpaths. Keep Pi aliases for existing extensions.
	const target = (upstreamName) => (upstreamName === "pi-coding-agent" ? packageName : upstreamName);
	let result = text.replace(/^\/\/# sourceMappingURL=.*$/gm, "")
		.replace(/(from |import |import\(|declare module |resolveWorkspaceOrImport\("[^"]+", )(["'])@earendil-works\/(pi-(?:ai|agent-core|coding-agent))(?=[/"'])/g,
			(_, prefix, quote, upstreamName) => `${prefix}${quote}@joi-pi/${target(upstreamName)}`);
	if (path === "core/resource-loader.js" || path.startsWith("core/extensions/")) {
		result = result.replace(/^([ \t]*)"@earendil-works\/(pi-(?:ai|agent-core|coding-agent)(?:\/[^"]+)?)"(: \w+)?,\r?$/gm,
			(line, indent, upstreamPath, suffix = "") => {
				const [upstreamName, ...subpath] = upstreamPath.split("/");
				return `${line}\n${indent}"${["@joi-pi", target(upstreamName), ...subpath].join("/")}"${suffix},`;
			});
	}
	if (path === "utils/version.js" || path === "utils/version.d.ts") {
		result = result.replace(`PI_AI_VERSION = "${upstream}"`, `PI_AI_VERSION = "${version}"`);
	}
	if (path === "rpc-entry.js") {
		result = result.replace('import { main } from "./main.js";', 'import { runJoi as main } from "./joi/launcher.js";');
		assert(result.includes("runJoi as main"));
	}
	// NodeNext checks declarations too. Catalog JSON is only used in typeof queries,
	// and Node's path type is not named PlatformPath across all @types/node releases.
	if (path.endsWith(".models.d.ts")) {
		result = result.replace('import values from "./data/', 'import type values from "./data/');
	}
	if (path === "core/tools/find.d.ts") {
		result = result.replace("path.PlatformPath", "typeof path.posix");
	}
	// Pi's Google OAuth registration is app-specific. SDK hosts can register their own provider.
	if (path === "core/client-identity.js" || path === "core/client-identity.d.ts") {
		result = result.replace(/^import type \{ GoogleAiUltraClient \}.*$/m, "")
			.replace(/\/\*\*[\s\S]*?export (?:declare )?const PI_GOOGLE_AI_ULTRA_CLIENT[^;]+;/, "");
		assert(!result.includes("clientSecret"));
	}
	if (path === "core/model-runtime.js") {
		result = result.replace('import { PI_GOOGLE_AI_ULTRA_CLIENT } from "./client-identity.js";', "")
			.replace("builtinProviderCatalog.googleAiUltraProvider(PI_GOOGLE_AI_ULTRA_CLIENT),", "");
	}
	assert(!result.includes("PI_GOOGLE_AI_ULTRA_CLIENT"), path);
	return result;
}

function verifyConsumer(cwd, archives) {
	mkdirSync(cwd);
	const { devDependencies } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
	writeFileSync(join(cwd, "package.json"), JSON.stringify({
		private: true, type: "module", devDependencies: { "@types/node": devDependencies["@types/node"] },
	}));
	execNpmSync(["install", "--ignore-scripts", "--prefer-offline", "--no-audit", "--no-fund", ...archives], { cwd, stdio: "inherit" });
	const lock = JSON.parse(readFileSync(join(cwd, "package-lock.json"), "utf8"));
	const embedded = join(cwd, "node_modules/@joi-pi/pi-harness/node_modules/harnessl3");
	const build = JSON.parse(readFileSync(join(embedded, "build/build-info.json"), "utf8"));
	assert.equal(build.sourceCommit, joi.joiHarnessCommit);
	assert.equal(build.packageVersion, joi.dependencies.harnessl3);
	const agentManifest = JSON.parse(readFileSync(join(cwd, "node_modules/@joi-pi/pi-agent/package.json"), "utf8"));
	assert.equal(Object.hasOwn(agentManifest.dependencies ?? {}, "harnessl3"), false);
	assert.equal(Object.hasOwn(agentManifest, "bundleDependencies"), false);
	assert.equal(existsSync(join(cwd, "node_modules/@joi-pi/pi-agent/node_modules/harnessl3")), false);
	assert.equal(Object.hasOwn(lock.packages, "node_modules/@joi-pi/pi-coding-agent"), false);
	for (const { name } of packages) {
		const installed = Object.keys(lock.packages).filter((path) =>
			path.endsWith(`node_modules/@earendil-works/${name}`) || path.endsWith(`node_modules/@joi-pi/${name}`));
		assert.deepEqual(installed, [`node_modules/@joi-pi/${name}`]);
		assert.equal(lock.packages[installed[0]].version, version);
	}
	cpSync(new URL("consumer.mts", import.meta.url), join(cwd, "consumer.mts"));
	execFileSync(process.execPath, [join(root, "node_modules/typescript/bin/tsc"), "--noEmit", "--strict",
		"--target", "es2023", "--module", "nodenext", "--types", "node", "consumer.mts"], { cwd, stdio: "inherit" });
	execFileSync(process.execPath, ["consumer.mts", version, build.runtimeHash], {
		cwd, stdio: "inherit", env: { ...process.env, PI_OFFLINE: "1", PI_CODING_AGENT_DIR: join(cwd, "profile") },
	});
}
