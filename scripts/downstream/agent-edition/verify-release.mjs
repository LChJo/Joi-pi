// Pack, install and smoke-test a distinct Joi release entirely inside a fresh workspace artifact directory.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, openSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { request as httpRequest } from "node:http";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = realpathSync(fileURLToPath(new URL("../../../", import.meta.url)));
const output = resolve(process.argv[2] ?? join(root, ".artifacts", `joi-agent-release-${Date.now()}`));
const artifactRoot = realpathSync(join(root, ".artifacts"));
const suffix = relative(artifactRoot, output);
assert(suffix && !suffix.startsWith(`..${sep}`) && suffix !== ".." && !isAbsolute(suffix), "Use a workspace .artifacts destination");
assert(!existsSync(output), "Use a fresh destination; prior evidence is immutable");
let parent = dirname(output);
while (!existsSync(parent)) parent = dirname(parent);
assert.equal(realpathSync(parent).toLowerCase(), parent.toLowerCase(), "Destination parents must not redirect writes");
const manifest = JSON.parse(readFileSync(new URL("package.json", import.meta.url), "utf8"));
assert.equal(manifest.name, "@joi-pi/joi");
assert.match(manifest.version, /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/);
for (const path of ["dist/bundle/joi-cli.js", "dist/bundle/joi-server.js", "dist/joi/web/index.html", "dist/joi/web/app.js"])
  assert(existsSync(join(root, "packages/coding-agent", path)), `Missing ${path}; run npm run build:offline first`);
mkdirSync(output, { recursive: true });
const npmCli = process.env.npm_execpath ?? join(dirname(process.execPath), "node_modules/npm/bin/npm-cli.js");
const online = process.env.JOI_RELEASE_ONLINE === "1";
const cacheSource = join(root, ".artifacts/joi-incremental-20261206/npm-cache");
const previousInstall = process.argv[4] ? realpathSync(process.argv[4]) : undefined;
if (previousInstall) {
  const path = relative(artifactRoot, previousInstall);
  assert(path && !path.startsWith(`..${sep}`) && path !== ".." && !isAbsolute(path), "Reuse only a completed isolated installation");
  assert.equal(JSON.parse(readFileSync(join(previousInstall, "install.json"), "utf8")).exit, 0);
}
const consumer = join(previousInstall ?? output, "consumer");
const home = join(output, "home");
const config = join(output, "smoke-config");
for (const path of [...(previousInstall ? [] : [consumer]), home, config]) mkdirSync(path);
for (const name of ["npmrc", "npm-globalrc"]) writeFileSync(join(output, name), "");
const environment = Object.fromEntries(["SystemRoot", "WINDIR", "COMSPEC", "PATH", "PATHEXT"].filter(key => process.env[key]).map(key => [key, process.env[key]]));
Object.assign(environment, {
  HOME: home, USERPROFILE: home, APPDATA: home, LOCALAPPDATA: home, TEMP: output, TMP: output,
  PI_OFFLINE: "1", PI_SKIP_VERSION_CHECK: "1", npm_config_cache: join(output, "cache"),
  HARNESS_PI_CLI: join(output, "external-cli-must-not-be-used"), HARNESSL3_HOME: join(output, "external-data-must-not-be-used"),
  npm_config_userconfig: join(output, "npmrc"), npm_config_globalconfig: join(output, "npm-globalrc"),
  npm_execpath: npmCli,
  ...(process.env.JOI_HARNESS_NPM_CACHE ? { JOI_HARNESS_NPM_CACHE: process.env.JOI_HARNESS_NPM_CACHE } : {}),
});
const records = [];
const redact = text => text.replace(/#[a-f0-9]{64}|#s=[A-Za-z0-9_-]{22}/g, "#<redacted>");
// Each smoke request uses a fresh loopback socket. Long-running CLI steps must not reuse an expired keepalive.
function freshHttp(url, { method = "GET", headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const request = httpRequest(url, { method, headers: { ...headers, ...(body ? { "Content-Length": Buffer.byteLength(body) } : {}) }, agent: false, timeout: 30000 }, response => {
      const chunks = [];
      response.on("data", chunk => chunks.push(chunk));
      response.once("error", reject);
      response.once("end", () => resolve(new Response(Buffer.concat(chunks), { status: response.statusCode, headers: response.headers })));
    });
    request.once("error", reject);
    request.once("timeout", () => request.destroy(new Error("Loopback HTTP request timed out")));
    request.end(body);
  });
}
function run(name, args, cwd = root) {
  const stdoutPath = join(output, `${name}.stdout.tmp`);
  const stderrPath = join(output, `${name}.stderr.tmp`);
  const descriptors = [openSync(stdoutPath, "w"), openSync(stderrPath, "w")];
  let result;
  try { result = spawnSync(process.execPath, args, { cwd, env: environment, stdio: ["ignore", ...descriptors], windowsHide: true, timeout: name === "pack" || name === "install" ? 600000 : 120000 }); }
  finally { descriptors.forEach(closeSync); }
  const stdout = readFileSync(stdoutPath, "utf8"), stderr = readFileSync(stderrPath, "utf8");
  // Bootstrap URLs from CLI stderr are retained only in redacted evidence.
  writeFileSync(stdoutPath, redact(stdout)); writeFileSync(stderrPath, redact(stderr));
  const record = { name, command: [process.execPath, ...args], cwd, exit: result.status, error: result.error?.code };
  records.push(record);
  writeFileSync(join(output, `${name}.json`), JSON.stringify(record, null, 2));
  assert.ifError(result.error);
  assert.equal(result.status, 0, `${name} failed; inspect its evidence files`);
  return stdout;
}
let packageDir;
let entry;
let descriptor;
let failure;
let cleanup;
let harnessCleanup;
try {
  const previousPack = process.argv[3] ? realpathSync(process.argv[3]) : undefined;
  if (previousPack) {
    const path = relative(artifactRoot, previousPack);
    assert(path && !path.startsWith(`..${sep}`) && path !== ".." && !isAbsolute(path), "Reuse only an existing workspace package proof");
    assert.equal(JSON.parse(readFileSync(join(previousPack, "pack.json"), "utf8")).exit, 0);
  }
  const packageStage = join(previousPack ?? output, "package");
  const packed = JSON.parse(previousPack ? readFileSync(join(previousPack, "pack.stdout.tmp"), "utf8") : run("pack", ["scripts/downstream/agent-edition/pack.mjs", packageStage]));
  assert.equal(packed.length, 1);
  const tgz = join(packageStage, packed[0].filename);
  assert.equal(packed[0].name, manifest.name);
  assert.equal(packed[0].version, manifest.version);
  if (!online) {
    assert(existsSync(cacheSource), "The reviewed offline dependency cache is required");
    cpSync(cacheSource, join(output, "cache"), { recursive: true });
  }
  if (!previousInstall) {
    writeFileSync(join(consumer, "package.json"), JSON.stringify({ name: "joi-release-verification", version: "1.0.0", private: true }));
    run("install", [npmCli, "install", tgz, "--prefix", consumer, ...(online ? [] : ["--offline"]), "--ignore-scripts", "--save-exact", "--no-audit", "--no-fund", "--no-update-notifier"], consumer);
  }
  packageDir = join(consumer, "node_modules/@joi-pi/joi");
  const installed = JSON.parse(readFileSync(join(packageDir, "package.json"), "utf8"));
  assert.equal(installed.name, manifest.name); assert.equal(installed.version, manifest.version);
  const hash = path => createHash("sha256").update(readFileSync(path)).digest("hex");
  const npmShebangNormalizations = [];
  for (const { path } of packed[0].files) {
    assert(lstatSync(join(packageDir, path)).isFile());
    if (hash(join(packageDir, path)) === hash(join(packageStage, path))) continue;
    // npm bin-links normalizes only the executable shebang's CRLF on Windows; no other byte drift is accepted.
    const raw = readFileSync(join(packageStage, path));
    const lineEnd = raw.indexOf(10);
    assert(raw.subarray(0, 2).toString() === "#!" && lineEnd > 1 && raw[lineEnd - 1] === 13 && readFileSync(join(packageDir, path)).equals(Buffer.concat([raw.subarray(0, lineEnd - 1), raw.subarray(lineEnd)])), `Installed bytes differ: ${path}`);
    npmShebangNormalizations.push(path);
  }
  for (const [name, version] of Object.entries(manifest.dependencies)) {
    const dependencyDir = manifest.bundleDependencies.includes(name) ? join(packageDir, "node_modules", name) : join(consumer, "node_modules", name);
    assert.equal(JSON.parse(readFileSync(join(dependencyDir, "package.json"), "utf8")).version, version);
  }
  entry = join(packageDir, installed.bin.joi);
  assert.equal(run("version", [entry, "--agent-dir", config, "--version"], consumer).trim(), manifest.version);
  const status = JSON.parse(run("status", [entry, "--agent-dir", config, "web", "status"], consumer));
  assert.equal(status.available, true);
  descriptor = JSON.parse(readFileSync(join(config, "joi-web/service.json"), "utf8"));
  const base = `http://127.0.0.1:${descriptor.port}`;
  const identityResponse = await fetch(`${base}/api/identity`, { headers: { Authorization: `Bearer ${descriptor.token}` }, signal: AbortSignal.timeout(3000) });
  assert.equal(identityResponse.status, 200);
  const identity = await identityResponse.json();
  for (const field of ["rootId", "instanceId", "protocol", "version"]) assert.equal(identity[field], descriptor[field]);
  assert.equal(identity.version, manifest.version);
  const canonicalRoot = realpathSync.native(config);
  assert.equal(identity.rootId, createHash("sha256").update(process.platform === "win32" ? canonicalRoot.toLowerCase() : canonicalRoot).digest("hex"));
  for (const [url, path] of [["/", "dist/joi/web/index.html"], ["/app.js", "dist/joi/web/app.js"]]) {
    const response = await fetch(`${base}${url}`);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), readFileSync(join(packageDir, path), "utf8"));
  }
  const embedded = join(packageDir, "node_modules/harnessl3");
  const embeddedBuild = JSON.parse(readFileSync(join(embedded, "build/build-info.json"), "utf8"));
  assert.equal(embeddedBuild.sourceCommit, manifest.joiHarnessCommit);
  assert.equal(embeddedBuild.sourceDirty, false);
  const provenance = JSON.parse(readFileSync(join(packageDir, "UPSTREAM.json"), "utf8")).harness;
  assert.equal(provenance.archiveSha256, manifest.joiHarnessSha256);
  assert.equal(provenance.runtimeHash, embeddedBuild.runtimeHash);
  const fixture = mkdtempSync(join(tmpdir(), "joi-embedded-harness-"));
  const harness = (name, args) => {
    const response = JSON.parse(run(`harness-${name}`, [entry, "--agent-dir", config, "harness", ...args, "--json", "--quiet-progress"], fixture));
    assert.equal(response.ok, true, `Embedded Harness ${name} failed`);
    return response;
  };
  assert.equal(run("harness-version", [entry, "--agent-dir", config, "harness", "--version"], fixture).trim(), embeddedBuild.packageVersion);
  writeFileSync(join(fixture, "README.md"), "Joi embedded HarnessL3 fixture\n");
  const initialized = harness("init", ["init", "--name=Joi embedded fixture"]);
  const task = harness("start", ["task", "start", "--title=Joi embedded fixture"]).data;
  const entity = task.directory.items[0], skill = task.catalog.find(item => item.id === "development/quick");
  assert(task.taskId && entity?.id && skill);
  const selected = harness("select", ["task", "select", task.taskId, `--read=${entity.id}`, `--skill=${skill.id}`, "--reason=Embedded package smoke"]).data;
  const file = selected.skillPlan.skills.find(item => item.id === skill.id).files.find(item => item.path === "SKILL.md");
  const read = harness("read", ["task", "read", task.taskId, `--skill=${skill.id}`, `--path=${file.path}`]).data.files[0];
  assert.equal(createHash("sha256").update(read.file.content).digest("hex"), file.hash);
  const harnessStatus = harness("status", ["serve", "status"]).data.result;
  assert.equal(harnessStatus.state, "running");
  assert.equal(harnessStatus.build.runtimeHash, embeddedBuild.runtimeHash);
  const embeddedResponse = await freshHttp(`${base}/api/harness-web`, { method: "POST", headers: { Authorization: `Bearer ${descriptor.token}` } }).catch(error => { throw new Error(`Joi embed API request: ${error.code ?? error.message}`); });
  assert.equal(embeddedResponse.status, 200);
  const embeddedUrl = new URL((await embeddedResponse.json()).url);
  const embeddedPage = await freshHttp(embeddedUrl).catch(error => { throw new Error(`Embedded HTML request: ${error.code ?? error.message}`); });
  assert.equal(embeddedPage.status, 200);
  assert(embeddedPage.headers.get("content-security-policy").endsWith(`frame-ancestors ${base}`));
  assert.equal(await embeddedPage.text(), readFileSync(join(embedded, "build/web/index.html"), "utf8"));
  const login = await freshHttp(embeddedUrl.origin + "/session", { method: "POST", headers: { origin: embeddedUrl.origin, "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(new URLSearchParams(embeddedUrl.hash.slice(1)))) }).catch(error => { throw new Error(`Embedded session exchange: ${error.code ?? error.message}`); });
  assert.equal(login.ok, true);
  harness("close", ["task", "close", task.taskId]);
  const handoff = harness("handoff", ["task", "handoff", task.taskId]).data;
  assert.equal(handoff.completeness, "complete");
  assert.deepEqual(handoff.packet, selected.packet);
  assert.deepEqual(handoff.skillPlan, selected.skillPlan);
  assert.deepEqual(handoff.binding, selected.binding);
  assert.equal(handoff.binding.worktreeId, initialized.target.worktreeId);
  assert(!existsSync(join(output, "external-data-must-not-be-used")));
  writeFileSync(join(output, "package-readback.json"), JSON.stringify({
    name: installed.name, version: installed.version, tgz, sha256: hash(tgz), checkedFiles: packed[0].files.length, npmShebangNormalizations,
    packageDir, identity, assetsMatchInstalledBytes: true, dependencyVersions: installed.dependencies,
    harness: { embedded: true, commit: embeddedBuild.sourceCommit, archiveSha256: manifest.joiHarnessSha256, version: embeddedBuild.packageVersion, runtimeHash: embeddedBuild.runtimeHash, fixture, taskCyclePassed: true, embeddedWebPassed: true },
    scope: "Isolated package smoke including embedded Harness task, skill, archive and Web lifecycle",
  }, null, 2));
} catch (error) { failure = error.message; }
finally {
  if (entry && existsSync(join(config, "harnessl3/service.json"))) {
    try {
      const stopped = JSON.parse(run("harness-stop", [entry, "--agent-dir", config, "harness", "serve", "stop", "--json", "--quiet-progress"], consumer));
      assert.equal(stopped.ok, true);
      assert.equal(stopped.data.result.state, "stopped");
      harnessCleanup = { stopped: true };
    } catch (error) { harnessCleanup = { error: error.message }; failure ??= "Embedded Harness cleanup incomplete"; }
  }
  if (entry && existsSync(join(config, "joi-web/service.json"))) {
    try {
      const stopped = JSON.parse(run("stop", [entry, "--agent-dir", config, "web", "stop"], consumer));
      assert.equal(stopped.stopped, true);
      cleanup = { stopped: true, onlyRoot: config };
    } catch (error) { cleanup = { error: error.message }; failure ??= "Isolated service cleanup incomplete"; }
  }
  writeFileSync(join(output, "result.json"), JSON.stringify({ at: new Date().toISOString(), manifest, records, failure, cleanup, harnessCleanup }, null, 2));
}
console.log(JSON.stringify({ output, version: manifest.version, failure: failure ?? null, cleanup }));
if (failure) process.exitCode = 1;
