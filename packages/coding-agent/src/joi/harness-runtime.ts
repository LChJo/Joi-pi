// Run Joi's embedded HarnessL3 with an independent data root and no host-provider credentials.
import { execFile, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { getJoiHarnessPath } from "../config.ts";

export interface HarnessInvocation {
	requestId: string;
	exitCode: number | null;
	stdout: string;
	/** True when the call hit the exec timeout and stdout holds an automatic request status receipt. */
	timedOut?: boolean;
}

/** Report whether this installation contains its own Harness runtime. */
export function harnessAvailable(): boolean {
	return existsSync(getJoiHarnessPath());
}

function harnessEnvironment(): NodeJS.ProcessEnv {
	const env: NodeJS.ProcessEnv = {};
	for (const name of [
		"PATH",
		"SystemRoot",
		"SYSTEMROOT",
		"COMSPEC",
		"PATHEXT",
		"WINDIR",
		"HOME",
		"USERPROFILE",
		"APPDATA",
		"LOCALAPPDATA",
		"TEMP",
		"TMP",
		"TMPDIR",
		"XDG_CONFIG_HOME",
		"XDG_CACHE_HOME",
		"XDG_DATA_HOME",
	])
		env[name] = process.env[name];
	return env;
}

function harnessArgs(root: string, args: string[]): string[] {
	if (!harnessAvailable()) throw new Error("Joi's embedded HarnessL3 runtime is missing; reinstall Joi");
	if (args.some((arg) => /^--data-dir(?:=|$)/.test(arg))) throw new Error("Joi owns its HarnessL3 data root");
	return [getJoiHarnessPath(), ...args, `--data-dir=${join(root, "harnessl3")}`];
}

/** Run the embedded CLI with inherited terminal I/O, including stdin for native JSON commands. */
export async function runHarnessCli(root: string, args: string[]): Promise<number> {
	return new Promise((resolve, reject) => {
		const child = spawn(process.execPath, harnessArgs(root, args), {
			env: harnessEnvironment(),
			stdio: "inherit",
			windowsHide: true,
		});
		child.once("error", reject);
		child.once("close", (code) => resolve(code ?? 1));
	});
}

function execHarness(
	args: string[],
	cwd: string,
	root: string,
	signal: AbortSignal | undefined,
	timeout: number,
): Promise<{ exitCode: number | null; stdout: string }> {
	return new Promise((resolve, reject) => {
		const child = execFile(
			process.execPath,
			harnessArgs(root, [...args, "--json", "--quiet-progress"]),
			{
				cwd,
				env: harnessEnvironment(),
				signal,
				windowsHide: true,
				timeout,
				maxBuffer: 32 * 1024 * 1024,
			},
			(error, stdout) => {
				if (error && typeof error.code !== "number") reject(error);
				else resolve({ exitCode: error ? Number(error.code) : 0, stdout });
			},
		);
		child.stdin?.on("error", () => {});
		child.stdin?.end();
	});
}

/** Run one fixed CLI operation without a shell; on exec timeout, reconcile via request status instead of failing the turn. */
export async function invokeHarness(
	args: string[],
	cwd: string,
	root: string,
	signal?: AbortSignal,
): Promise<HarnessInvocation> {
	const suppliedId = args.find((arg) => arg.startsWith("--request-id="))?.slice("--request-id=".length);
	const requestId = suppliedId ?? randomUUID();
	const fullArgs = [...args, ...(!suppliedId ? [`--request-id=${requestId}`] : [])];
	try {
		return { requestId, ...(await execHarness(fullArgs, cwd, root, signal, 125000)) };
	} catch (error) {
		if (signal?.aborted)
			throw new Error(`HarnessL3 request ${requestId} was aborted; reconcile request status before retrying`);
		if (!harnessAvailable()) throw error;
		// The CLI may still be running after the exec timeout; one bounded status query keeps the turn moving.
		try {
			const status = await execHarness(["request", "status", requestId], cwd, root, undefined, 30000);
			return { requestId, exitCode: null, stdout: status.stdout, timedOut: true };
		} catch {
			throw new Error(`HarnessL3 request ${requestId} did not complete; reconcile request status before retrying`);
		}
	}
}

/** Obtain an authenticated embed link from the real HarnessL3 service, not an arbitrary URL. */
export async function harnessEmbedUrl(origin: string, root: string): Promise<string> {
	const result = await invokeHarness(["web", "open", "--no-open", `--embed-origin=${origin}`], root, root);
	const envelope: unknown = JSON.parse(result.stdout);
	// CLI JSON is an external trust boundary. Never expose its diagnostics or arbitrary URLs to the browser.
	if (
		result.exitCode !== 0 ||
		!envelope ||
		typeof envelope !== "object" ||
		!("ok" in envelope) ||
		envelope.ok !== true ||
		!("data" in envelope)
	)
		throw new Error("HarnessL3 Web embedding is unavailable; check the installed CLI and service version");
	const data = envelope.data;
	if (!data || typeof data !== "object" || !("result" in data)) throw new Error("Invalid HarnessL3 Web response");
	const value = data.result;
	if (!value || typeof value !== "object" || !("url" in value) || typeof value.url !== "string")
		throw new Error("Invalid HarnessL3 Web response");
	const url = new URL(value.url);
	if (
		url.protocol !== "http:" ||
		url.hostname !== "127.0.0.1" ||
		!url.port ||
		url.origin === origin ||
		url.username ||
		url.password ||
		url.search ||
		!/^\/embed\/[a-f0-9]{32}$/.test(url.pathname) ||
		!/^#(?:s=[A-Za-z0-9_-]{22}|code=[A-Za-z0-9_.-]+)$/.test(url.hash)
	)
		throw new Error("Invalid HarnessL3 embedding link");
	return url.href;
}
