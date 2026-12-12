// Stage a Joi-owned npm package from the repository's offline-built Node distribution.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { extractHarness } from "./harness.mjs";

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

const embedded = join(destination, "node_modules", "harnessl3");
const joiManifest = JSON.parse(readFileSync(join(destination, "package.json"), "utf8"));
const info = extractHarness(embedded, joiManifest);
// Install the reviewed production lock into the embedded package, then npm's bundleDependencies carries it into the single tgz.
const dependencyCache = process.env.JOI_HARNESS_NPM_CACHE;
npm(["ci", "--omit=dev", "--ignore-scripts", "--no-audit", "--no-fund", ...(dependencyCache ? ["--cache", dependencyCache] : [])], embedded, { stdio: ["ignore", "ignore", "inherit"] });
writeFileSync(join(destination, "UPSTREAM.json"), JSON.stringify({
	upstream: `Pi v${JSON.parse(readFileSync(join(source, "package.json"), "utf8")).version}`, head: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim(),
	uncommittedProductSlice: Boolean(execFileSync("git", ["status", "--porcelain", "--untracked-files=no"], { cwd: root, encoding: "utf8" }).trim()), cliSha256: hash(join(destination, "dist/bundle/joi-cli.js")),
	serverSha256: hash(join(destination, "dist/bundle/joi-server.js")),
	harness: { version: info.packageVersion, archiveSha256: joiManifest.joiHarnessSha256, sourceCommit: info.sourceCommit, sourceDirty: info.sourceDirty, runtimeHash: info.runtimeHash, lockHash: info.lockHash, webSha256: hash(join(embedded, "build/web/index.html")) },
}, null, 2));
const args = ["pack", "--ignore-scripts", "--json", "--pack-destination", destination];
const output = npm(args, destination);
console.log(output);
