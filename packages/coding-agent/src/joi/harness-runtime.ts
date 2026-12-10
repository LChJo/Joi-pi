// Run Joi's embedded HarnessL3 with an independent data root and no host-provider credentials.
import { execFile, spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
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

const DEFAULT_EXEC_TIMEOUT = 125_000;

/**
 * The CLI's own wait budget bounds the call. The process gets a small margin beyond it so a long
 * scan returns the CLI's timeout envelope instead of being killed and reconciled by request status.
 */
function execTimeout(args: string[]): number {
	const wait = args.find((arg) => arg.startsWith("--timeout-ms="))?.slice("--timeout-ms=".length);
	const waitMs = wait !== undefined && /^\d+$/.test(wait) ? Number(wait) : 0;
	return Math.max(DEFAULT_EXEC_TIMEOUT, waitMs + 5_000);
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

function serviceStartupConflict(stdout: string, requestId: string): boolean {
	try {
		// Only the CLI's pre-dispatch health-probe conflict is safe to replay. RPC errors use a different envelope.
		const receipt: unknown = JSON.parse(stdout);
		if (!receipt || typeof receipt !== "object" || !("ok" in receipt) || receipt.ok !== false) return false;
		if (!("requestId" in receipt) || receipt.requestId !== requestId || !("error" in receipt)) return false;
		const error = receipt.error;
		if (!error || typeof error !== "object" || !("code" in error) || error.code !== "SERVICE_CONFLICT") return false;
		if (!("details" in error) || !error.details || typeof error.details !== "object") return false;
		const details = error.details;
		return (
			"state" in details &&
			details.state === "conflict" &&
			"reason" in details &&
			details.reason === "protocol-or-identity-mismatch" &&
			"httpStatus" in details &&
			details.httpStatus === 409
		);
	} catch {
		return false;
	}
}

/** Run a fixed CLI operation, retry a startup conflict once, and reconcile exec timeouts via request status. */
export async function invokeHarness(
	args: string[],
	cwd: string,
	root: string,
	signal?: AbortSignal,
): Promise<HarnessInvocation> {
	const suppliedId = args.find((arg) => arg.startsWith("--request-id="))?.slice("--request-id=".length);
	const requestId = suppliedId ?? randomUUID();
	const fullArgs = [...args, ...(!suppliedId ? [`--request-id=${requestId}`] : [])];
	const timeout = execTimeout(fullArgs);
	try {
		let result = await execHarness(fullArgs, cwd, root, signal, timeout);
		if (result.exitCode === 3 && serviceStartupConflict(result.stdout, requestId)) {
			// A replacement daemon may have bound the previous port before publishing its new descriptor.
			// Let the CLI reread and authenticate it; preserve the original request ID and never remove service files.
			await delay(250, undefined, { signal });
			result = await execHarness(fullArgs, cwd, root, signal, timeout);
		}
		return { requestId, ...result };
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
