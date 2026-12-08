// Stage a Joi-owned npm package from the repository's offline-built Node distribution.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const destination = resolve(process.argv[2] ?? join(root, ".artifacts", "joi-agent-package"));
if (!destination.startsWith(join(root, ".artifacts") + (process.platform === "win32" ? "\\" : "/"))) throw new Error("Package destination must be inside workspace .artifacts");
if (existsSync(destination)) throw new Error("Use a fresh package destination; existing artifacts are preserved");
const source = join(root, "packages", "coding-agent");
for (const path of ["dist/bundle/joi-cli.js", "dist/bundle/joi-server.js", "dist/joi/web/index.html"]) {
	if (!existsSync(join(source, path))) throw new Error(`Missing ${path}; run npm run build:offline first`);
}
mkdirSync(destination, { recursive: true });
for (const path of ["dist", "docs", "examples", "schemas", "README.md", "CHANGELOG.md"]) cpSync(join(source, path), join(destination, path), { recursive: true });
cpSync(join(root, "LICENSE"), join(destination, "LICENSE"));
cpSync(new URL("package.json", import.meta.url), join(destination, "package.json"));
const hash = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");
const npmCli = process.env.npm_execpath;
function npm(args, cwd, options = {}) {
	return npmCli
		? execFileSync(process.execPath, [npmCli, ...args], { cwd, encoding: "utf8", maxBuffer: 32 * 1024 * 1024, ...options })
		: execFileSync(process.platform === "win32" ? "npm.cmd" : "npm", args, { cwd, encoding: "utf8", maxBuffer: 32 * 1024 * 1024, shell: process.platform === "win32", ...options });
}

// Build input is the explicitly selected sibling checkout, not a global installation or registry package.
const harnessSource = resolve(process.env.JOI_HARNESS_SOURCE ?? join(root, "..", "HarnessL3"));
const harnessManifest = JSON.parse(readFileSync(join(harnessSource, "package.json"), "utf8"));
const joiManifest = JSON.parse(readFileSync(join(destination, "package.json"), "utf8"));
if (harnessManifest.name !== "harnessl3" || harnessManifest.version !== joiManifest.dependencies.harnessl3) throw new Error("Embedded HarnessL3 source identity mismatch");
const info = JSON.parse(readFileSync(join(harnessSource, "build/build-info.json"), "utf8"));
const patchHash = hash(fileURLToPath(new URL("harness-embed.patch", import.meta.url)));
const actualDiff = execFileSync("git", ["-C", harnessSource, "diff", "--full-index", "--binary", "--no-ext-diff", "--no-color", "HEAD"]);
const actualPatchHash = createHash("sha256").update(actualDiff).digest("hex");
const untracked = execFileSync("git", ["-C", harnessSource, "ls-files", "--others", "--exclude-standard"], { encoding: "utf8" }).trim();
if (info.sourceCommit !== joiManifest.joiHarnessCommit || info.sourceDirty !== true || patchHash !== joiManifest.joiHarnessPatchSha256 || actualPatchHash !== patchHash || untracked) throw new Error("HarnessL3 source must match the pinned commit and exact Joi embedding patch");
const fingerprint = createHash("sha256");
for (const directory of ["cli", "core", "service"]) {
	for (const file of readdirSync(join(harnessSource, "build", directory)).filter(file => file.endsWith(".js")).sort()) {
		fingerprint.update(`${directory}/${file}\0`);
		fingerprint.update(readFileSync(join(harnessSource, "build", directory, file)));
		fingerprint.update("\0");
	}
}
if (info.packageVersion !== harnessManifest.version || info.runtimeHash !== fingerprint.digest("hex") || info.lockHash !== hash(join(harnessSource, "package-lock.json"))) throw new Error("HarnessL3 build or lock fingerprint mismatch; build HarnessL3 first");
if (!existsSync(join(harnessSource, "build/web/index.html"))) throw new Error("Missing built HarnessL3 Web resources");
const embedded = join(destination, "node_modules", "harnessl3");
mkdirSync(embedded, { recursive: true });
for (const path of [...harnessManifest.files, "package.json", "package-lock.json"]) cpSync(join(harnessSource, path), join(embedded, path), { recursive: true });
// Install the reviewed production lock into the embedded package, then npm's bundleDependencies carries it into the single tgz.
const dependencyCache = process.env.JOI_HARNESS_NPM_CACHE;
npm(["ci", "--omit=dev", "--ignore-scripts", "--no-audit", "--no-fund", ...(dependencyCache ? ["--cache", dependencyCache] : [])], embedded, { stdio: ["ignore", "ignore", "inherit"] });
writeFileSync(join(destination, "UPSTREAM.json"), JSON.stringify({
	upstream: `Pi v${JSON.parse(readFileSync(join(source, "package.json"), "utf8")).version}`, head: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim(),
	uncommittedProductSlice: Boolean(execFileSync("git", ["status", "--porcelain", "--untracked-files=no"], { cwd: root, encoding: "utf8" }).trim()), cliSha256: hash(join(destination, "dist/bundle/joi-cli.js")),
	serverSha256: hash(join(destination, "dist/bundle/joi-server.js")),
	harness: { version: harnessManifest.version, sourceCommit: info.sourceCommit, sourceDirty: info.sourceDirty, patchSha256: patchHash, runtimeHash: info.runtimeHash, lockHash: info.lockHash, webSha256: hash(join(embedded, "build/web/index.html")) },
}, null, 2));
const args = ["pack", "--ignore-scripts", "--json", "--pack-destination", destination];
const output = npm(args, destination);
console.log(output);
