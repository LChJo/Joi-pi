// Verify the bundled pi config in ConPTY using the already pinned B-06 test dependencies.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import pty from "../../poc/b06-tui-widgets/node_modules/node-pty/lib/index.js";
import xterm from "../../poc/b06-tui-widgets/node_modules/@xterm/headless/lib-headless/xterm-headless.js";

const root = resolve(import.meta.dirname, "../..");
const evidence = join(root, "docs/downstream/b10-evidence");
const sandbox = mkdtempSync(join(root, ".artifacts/b10-config-"));
const env = Object.fromEntries(["SystemRoot", "WINDIR", "COMSPEC", "PATH", "PATHEXT"].filter(key => process.env[key]).map(key => [key, process.env[key]]));
Object.assign(env, { HOME: sandbox, USERPROFILE: sandbox, APPDATA: sandbox, LOCALAPPDATA: sandbox, TEMP: sandbox, TMP: sandbox, PI_CODING_AGENT_DIR: sandbox, PI_OFFLINE: "1", TERM: "xterm-256color" });
const args = [join(root, "packages/coding-agent/dist/bundle/cli.js"), "config"];
const terminal = new xterm.Terminal({ cols: 100, rows: 40, allowProposedApi: true });
let raw = "";
let exit = null;
let failure = null;
const child = pty.spawn(process.execPath, args, { cwd: sandbox, env, cols: 100, rows: 40, useConpty: true });
child.onData(data => { raw += data; terminal.write(data); });
terminal.onData(data => child.write(data));
child.onExit(event => { exit = event; });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
let screen = "";
try {
	await delay(6000);
	await new Promise(resolve => terminal.write("", resolve));
	const buffer = terminal.buffer.active;
	screen = Array.from({ length: terminal.rows }, (_, i) => buffer.getLine(buffer.viewportY + i)?.translateToString(true) ?? "").join("\n");
	assert.match(screen, /harness/);
	child.write("\x1b");
	await delay(1500);
	assert.equal(exit?.exitCode, 0);
	const chunks = join(root, "packages/coding-agent/dist/bundle/chunks");
	const bundled = readdirSync(chunks).filter(name => name.endsWith(".js")).flatMap(name => {
		const bytes = readFileSync(join(chunks, name));
		return bytes.includes(Buffer.from("Harness: skeleton")) ? [{ path: `packages/coding-agent/dist/bundle/chunks/${name}`, sha256: createHash("sha256").update(bytes).digest("hex"), bytes: bytes.length }] : [];
	});
	assert.ok(bundled.length > 0);
	writeFileSync(join(evidence, "bundle.json"), JSON.stringify(bundled, null, 2));
} catch (error) { failure = error.stack; }
finally {
	if (exit === null) { child.kill(); await delay(500); }
	mkdirSync(evidence, { recursive: true });
	writeFileSync(join(evidence, "config.ansi.txt"), raw);
	writeFileSync(join(evidence, "config-screen.txt"), screen);
	writeFileSync(join(evidence, "config-execution.json"), JSON.stringify({ command: [process.execPath, ...args], node: process.version, platform: process.platform, exit, failure, environment: "OS allowlist; isolated home/config/temp; no provider credentials" }, null, 2));
	terminal.dispose();
	rmSync(sandbox, { recursive: true, force: true });
}
console.log(JSON.stringify({ exit, failure, screen }, null, 2));
// The ConPTY transport can retain handles after exit; all evidence is flushed synchronously.
process.exit(failure ? 1 : 0);
