// Invoke the public L3 CLI contract without sharing Pi's runtime or opening L3 databases.
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import path from "node:path";

export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
export type Envelope = {
	schemaVersion: 1;
	requestId: string;
	target: unknown;
	replayed: boolean;
} & (
	| { ok: true; data: Record<string, unknown> }
	| { ok: false; error: { code: string; message: string; retryable: boolean; details: Record<string, unknown> } }
);
export interface ClientOptions {
	nodeExecutable: string;
	cliPath: string;
	cwd: string;
	dataRoot: string;
	/** Explicit child environment; callers must not pass Pi credentials. */
	env: NodeJS.ProcessEnv;
	timeoutMs: number;
}
export type CliResult = {
	requestId: string;
	exitCode: number | null;
	stdout: string;
	stderr: string;
} & ({ kind: "response"; envelope: Envelope } | { kind: "uncertain"; reason: "process" | "protocol" });

/** Calls only CLI JSON; uncertain writes must be reconciled with requestStatus before any retry. */
export class L3Client {
	private readonly options: ClientOptions;
	private readonly runtime: Promise<void>;

	constructor(options: ClientOptions) {
		for (const value of [options.nodeExecutable, options.cliPath, options.cwd, options.dataRoot]) {
			if (!path.isAbsolute(value)) throw new Error("L3 runtime, CLI, cwd and data root must be absolute");
		}
		if (!Number.isInteger(options.timeoutMs) || options.timeoutMs < 1 || options.timeoutMs > 3_600_000) {
			throw new Error("L3 timeout must be 1..3600000 ms");
		}
		this.options = options;
		this.runtime = this.checkRuntime();
		// A failed probe is reported by every operation, without an unhandled rejection before first use.
		void this.runtime.catch(() => {});
	}

	start(title: string, requestId = randomUUID()): Promise<CliResult> {
		return this.call(["task", "start", `--title=${title}`], requestId);
	}

	select(taskId: string, input: { [key: string]: Json }, requestId: string): Promise<CliResult> {
		return this.call(["task", "select", taskId, "--file=-"], requestId, { ...input, requestId });
	}

	read(taskId: string, input: { [key: string]: Json }, requestId: string): Promise<CliResult> {
		return this.call(["task", "read", taskId, "--file=-"], requestId, { ...input, requestId });
	}

	close(taskId: string, requestId = randomUUID()): Promise<CliResult> {
		return this.call(["task", "close", taskId], requestId);
	}

	handoff(taskId: string, requestId = randomUUID()): Promise<CliResult> {
		return this.call(["task", "handoff", taskId], requestId);
	}

	requestStatus(originalRequestId: string): Promise<CliResult> {
		return this.call(["request", "status", originalRequestId], randomUUID());
	}

	validateModel(requestId = randomUUID()): Promise<CliResult> {
		return this.call(["model", "validate"], requestId);
	}

	verifySync(input: { [key: string]: Json }, requestId: string): Promise<CliResult> {
		return this.call(["sync", "verify", "--file=-"], requestId, { ...input, requestId });
	}

	private async checkRuntime(): Promise<void> {
		const version = await new Promise<string>((resolve, reject) => {
			execFile(
				this.options.nodeExecutable,
				["--version"],
				{
					env: this.options.env,
					windowsHide: true,
					timeout: 10_000,
				},
				(error, stdout) => (error ? reject(error) : resolve(stdout.trim())),
			);
		});
		if (!/^v24\.(?:1[2-9]|[2-9]\d|\d{3,})\.\d+$/.test(version)) {
			throw new Error(`L3 requires independent Node 24.12–24.x; got ${version}`);
		}
	}

	private async call(args: string[], requestId: string, input?: Json): Promise<CliResult> {
		await this.runtime;
		const { nodeExecutable, cliPath, cwd, dataRoot, env, timeoutMs } = this.options;
		return new Promise((resolve) => {
			const child = execFile(
				nodeExecutable,
				[
					cliPath,
					...args,
					"--json",
					"--quiet-progress",
					`--data-dir=${dataRoot}`,
					`--request-id=${requestId}`,
					`--timeout-ms=${timeoutMs}`,
				],
				{
					cwd,
					env,
					windowsHide: true,
					timeout: timeoutMs + 2_000,
					maxBuffer: 32 * 1024 * 1024,
				},
				(error, stdout, stderr) => {
					const exitCode = error ? (typeof error.code === "number" ? error.code : null) : 0;
					const metadata = { requestId, exitCode, stdout, stderr };
					try {
						const envelope = parseEnvelope(stdout, requestId);
						resolve({ ...metadata, kind: "response", envelope });
					} catch {
						// A killed CLI cannot roll back a write already admitted by the service.
						resolve({ ...metadata, kind: "uncertain", reason: error ? "process" : "protocol" });
					}
				},
			);
			// Early CLI exit can close stdin before a large request has finished writing.
			child.stdin?.on("error", () => {});
			child.stdin?.end(input === undefined ? "" : JSON.stringify(input), "utf8");
		});
	}
}

function record(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseEnvelope(stdout: string, requestId: string): Envelope {
	// CLI stdout is a wire boundary. Payload remains opaque and partial/status fields are preserved.
	const value: unknown = JSON.parse(stdout);
	if (
		!record(value) ||
		value.schemaVersion !== 1 ||
		value.requestId !== requestId ||
		typeof value.replayed !== "boolean" ||
		!Object.hasOwn(value, "target")
	)
		throw new Error("Invalid L3 envelope");
	if (value.ok === true && record(value.data)) return value as Envelope;
	if (
		value.ok === false &&
		record(value.error) &&
		typeof value.error.code === "string" &&
		typeof value.error.message === "string" &&
		typeof value.error.retryable === "boolean" &&
		record(value.error.details)
	) {
		return value as Envelope;
	}
	throw new Error("Invalid L3 envelope body");
}
