// Drive the built CLI through ConPTY and record ANSI plus parsed screen assertions.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import pty from "node-pty";
import xterm from "@xterm/headless";

const root = fileURLToPath(new URL("../../", import.meta.url));
const evidence = join(root, "docs/downstream/b06-evidence");
const attempt = process.argv[2] ?? "conpty";
const sandbox = mkdtempSync(join(root, ".artifacts/b06-pty-"));
const env = {};
for (const key of ["SystemRoot", "SYSTEMROOT", "WINDIR", "COMSPEC", "PATHEXT", "PATH", "Path"]) {
	if (process.env[key] !== undefined) env[key] = process.env[key];
}
Object.assign(env, { HOME: sandbox, USERPROFILE: sandbox, APPDATA: sandbox, LOCALAPPDATA: sandbox, TEMP: sandbox, TMP: sandbox, PI_CODING_AGENT_DIR: sandbox, PI_OFFLINE: "1", TERM: "xterm-256color", COLORTERM: "truecolor" });
writeFileSync(join(sandbox, "settings.json"), JSON.stringify({ theme: "dark", tuiMode: "fullscreen" }));
const args = [join(root, "packages/coding-agent/dist/cli.js"), "--no-session", "--no-extensions", "--no-skills", "--no-context-files", "--no-prompt-templates", "--no-mcp", "--no-tools", "--tui-mode", "fullscreen", "-e", join(root, "poc/b06-tui-widgets/pty-extension.ts")];
const terminal = new xterm.Terminal({ cols: 80, rows: 30, allowProposedApi: true, scrollback: 10000 });
const events = [];
const screens = [];
const checks = [];
let raw = "";
let child;
let exit = null;
let failure = null;
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function screen(label) {
	await delay(400);
	await new Promise((resolve) => terminal.write("", resolve));
	const b = terminal.buffer.active;
	const text = Array.from({ length: terminal.rows }, (_, i) => b.getLine(b.viewportY + i)?.translateToString(true) ?? "").join("\n");
	screens.push({ label, at: new Date().toISOString(), text });
	return text;
}
async function send(label, data) {
	events.push({ label, at: new Date().toISOString(), data });
	child.write(data);
	await delay(180);
}
function check(name, condition) {
	checks.push({ name, result: condition ? "PASS" : "FAIL", at: new Date().toISOString() });
	assert.ok(condition, name);
}
try {
	child = pty.spawn(process.execPath, args, { cwd: sandbox, env, cols: 80, rows: 30, useConpty: attempt !== "winpty", useConptyDll: attempt === "conpty-dll" });
	child.onData((data) => { raw += data; terminal.write(data); });
	terminal.onData((data) => { events.push({ label: "terminal-reply", at: new Date().toISOString(), data }); child.write(data); });
	child.onExit((event) => { exit = event; });
	await delay(8000);
	const start = await screen("startup");
	check("complete interactive startup with widget", start.includes("Binding:") && start.includes("Phase:"));
	check("extension loaded without shortcut conflict", !start.includes("Extension shortcut conflict"));
	await send("seed transcript", "/b06-seed\r");
	await delay(2500);
	const bottom = await screen("transcript-bottom");
	check("transcript overflow and widget coexist", bottom.includes("transcript 44") && bottom.includes("Binding:") && !bottom.includes("transcript 00"));
	for (let i = 0; i < 15; i++) await send("wheel up", "\x1b[<64;10;5M");
	const up = await screen("transcript-up");
	check("transcript scroll up", up !== bottom && up.includes("B06 transcript") && !up.includes("transcript 44"));
	for (let i = 0; i < 40; i++) await send("wheel down", "\x1b[<65;10;5M");
	const down = await screen("transcript-down");
	check("transcript scroll down", down.includes("transcript 44"));
	await send("type draft", "B06-draft");
	const draft = await screen("draft");
	check("editor widget transcript coexist", draft.includes("B06-draft") && draft.includes("Binding:") && draft.includes("transcript 44"));
	await send("focus details alt+j", "\x1bj");
	const detail = await screen("detail");
	check("detail focus", detail.includes("Harness details offset=0"));
	await send("non-editor text", "x");
	for (let i = 0; i < 100; i++) await send("detail down", "\x1b[B");
	const end = await screen("detail-end");
	check("details scroll down", end.includes("END-OF-REASON") && end !== detail);
	await send("detail up", "\x1b[A");
	check("details scroll up", (await screen("detail-up")) !== end);
	await send("cancel", "\x1b");
	await send("editor resumed", "!");
	const restored = await screen("restored");
	check("draft and focus restored after cancel", restored.includes("B06-draft!") && !restored.includes("B06-draftx") && restored.includes("cancelled:"));
	await send("reopen details", "\x1bj");
	await send("confirm", "\r");
	await send("editor resumed again", "?");
	check("draft and focus restored after confirm", (await screen("confirmed")).includes("B06-draft!?"));
	await send("clear editor", "\x03");
	await send("exit ctrl+d", "\x04");
	await delay(1500);
	check("clean CLI exit", exit?.exitCode === 0);
} catch (error) {
	failure = error.stack;
	process.exitCode = 1;
} finally {
	if (child && exit === null) { child.kill(); await delay(1000); }
	mkdirSync(evidence, { recursive: true });
	writeFileSync(join(evidence, `real-${attempt}.ansi.txt`), raw);
	writeFileSync(join(evidence, `real-${attempt}-screens.json`), JSON.stringify(screens, null, 2) + "\n");
	writeFileSync(join(evidence, `real-${attempt}-execution.json`), JSON.stringify({ at: new Date().toISOString(), os: os.version(), release: os.release(), node: process.version, implementation: `node-pty@1.1.0 ${attempt}`, emulator: "@xterm/headless@6.0.0", size: [80, 30], command: [process.execPath, ...args], cwd: sandbox, environment: "OS allowlist, isolated home/config/temp, no inherited provider credentials", exit, checks, failure, events }, null, 2) + "\n");
	terminal.dispose();
	rmSync(sandbox, { recursive: true, force: true });
}
console.log(JSON.stringify({ attempt, checks, exit, failure }, null, 2));
// node-pty can retain Windows transport handles after onExit; evidence is flushed synchronously above.
process.exit(process.exitCode ?? 0);
