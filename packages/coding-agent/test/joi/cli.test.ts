import { spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import {
	closeSync,
	mkdirSync,
	mkdtempSync,
	openSync,
	readFileSync,
	realpathSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { getPackageDir } from "../../src/config.ts";
import type { WebDescriptor } from "../../src/joi/service.ts";

describe("Joi production CLI assembly", () => {
	const directories: string[] = [];
	const packageDir = getPackageDir();
	const runtimeDir = process.env.JOI_TEST_PACKAGE_DIR;
	const manifest: { version: string; bin: { joi: string } } = JSON.parse(
		readFileSync(join(runtimeDir ?? packageDir, "package.json"), "utf8"),
	);
	const entry = runtimeDir ? resolve(runtimeDir, manifest.bin.joi) : join(packageDir, "dist", "joi-cli.js");
	const extension = join(packageDir, "test", "joi", "fixtures", "faux-extension.ts");
	function project(): { cwd: string; root: string } {
		const parent = process.env.JOI_TEST_ARTIFACT_DIR ?? resolve(packageDir, "../../.artifacts/joi-cli-tests");
		mkdirSync(parent, { recursive: true });
		const directory = mkdtempSync(join(parent, "run-"));
		const cwd = join(directory, "project");
		mkdirSync(cwd);
		mkdirSync(join(directory, "config"));
		const canonical = realpathSync.native(join(directory, "config"));
		const root = process.platform === "win32" ? canonical.toLowerCase() : canonical;
		directories.push(directory);
		return { cwd, root };
	}
	function run(
		cwd: string,
		root: string,
		args: string[],
		input = "",
	): Promise<{ code: number | null; stdout: string; stderr: string }> {
		return new Promise((done, reject) => {
			const capture = join(cwd, randomUUID());
			writeFileSync(`${capture}.in`, input);
			const handles = [
				openSync(`${capture}.in`, "r"),
				openSync(`${capture}.out`, "w"),
				openSync(`${capture}.err`, "w"),
			];
			const child = spawn(process.execPath, [entry, "--agent-dir", root, ...args], {
				cwd,
				windowsHide: true,
				env: {
					PATH: process.env.PATH,
					SystemRoot: process.env.SystemRoot,
					TEMP: cwd,
					TMP: cwd,
					PI_OFFLINE: "1",
					PI_SKIP_VERSION_CHECK: "1",
				},
				stdio: [handles[0], handles[1], handles[2]],
			});
			for (const handle of handles) closeSync(handle);
			const deadline = setTimeout(() => {
				child.kill();
				reject(new Error("CLI verification timed out"));
			}, 20000);
			child.on("error", (error) => {
				clearTimeout(deadline);
				reject(error);
			});
			child.on("close", (code) => {
				clearTimeout(deadline);
				done({
					code,
					stdout: readFileSync(`${capture}.out`, "utf8"),
					stderr: readFileSync(`${capture}.err`, "utf8"),
				});
			});
		});
	}
	async function inspect(cwd: string, root: string): Promise<WebDescriptor | undefined> {
		// The tested CLI owns version compatibility and authentication, including in installed-package mode.
		const result = await run(cwd, root, ["web", "status"]);
		expect(result.code, result.stderr).toBe(0);
		const status = JSON.parse(result.stdout);
		if (status.available === false) {
			expect(status).toEqual({ available: false });
			return undefined;
		}
		const descriptor: WebDescriptor = JSON.parse(readFileSync(join(root, "joi-web", "service.json"), "utf8"));
		expect(descriptor).toMatchObject({
			protocol: "joi-web-v1",
			version: manifest.version,
			rootId: createHash("sha256").update(root).digest("hex"),
		});
		expect(status).toEqual({
			available: true,
			url: `http://127.0.0.1:${descriptor.port}/#${descriptor.token}`,
			instanceId: descriptor.instanceId,
			rootId: descriptor.rootId,
		});
		const identityUrl = `http://127.0.0.1:${descriptor.port}/api/identity`;
		expect((await fetch(identityUrl, { signal: AbortSignal.timeout(1000) })).status).toBe(401);
		const response = await fetch(identityUrl, {
			headers: { Authorization: `Bearer ${descriptor.token}`, Connection: "close" },
			signal: AbortSignal.timeout(1000),
			redirect: "error",
		});
		expect(response.status).toBe(200);
		expect(await response.json()).toMatchObject({
			protocol: descriptor.protocol,
			version: manifest.version,
			rootId: descriptor.rootId,
			instanceId: descriptor.instanceId,
		});
		return descriptor;
	}
	const native = [
		"--offline",
		"--no-mcp",
		"--no-context-files",
		"--no-skills",
		"--no-prompt-templates",
		"--no-themes",
		"--approve",
		"-e",
		extension,
		"--model",
		"faux/faux-1",
		"--joi-fixture",
		"loaded",
	];
	afterEach(async () => {
		for (const directory of directories.splice(0)) {
			const cwd = join(directory, "project");
			const canonical = realpathSync.native(join(directory, "config"));
			const root = process.platform === "win32" ? canonical.toLowerCase() : canonical;
			const descriptor = await inspect(cwd, root);
			const stopped = await run(cwd, root, ["web", "stop"]);
			expect(stopped.code, stopped.stderr).toBe(0);
			expect(JSON.parse(stopped.stdout)).toEqual({ stopped: descriptor !== undefined });
			expect(await inspect(cwd, root)).toBeUndefined();
			rmSync(directory, { recursive: true, force: true, maxRetries: 20, retryDelay: 50 });
		}
	});
	it("preserves JSON stdout, extension flags, tools, saved thinking and CLI/project precedence", async () => {
		const { cwd, root } = project();
		const first = await run(cwd, root, [...native, "--mode", "json", "--no-session", "-p", "write and read"]);
		expect(first.code, first.stderr).toBe(0);
		expect(first.stderr).toContain("Joi web:");
		const events: Array<{ type: string }> = first.stdout
			.trim()
			.split("\n")
			.map((line) => JSON.parse(line));
		expect(events.some((event) => event.type === "tool_execution_end")).toBe(true);
		expect(readFileSync(join(cwd, "joi-native.txt"), "utf8")).toBe("native-cli-tool");
		const descriptor = await inspect(cwd, root);
		if (!descriptor) throw new Error("CLI exited without a resident service");
		const url = `http://127.0.0.1:${descriptor.port}`;
		const headers = { Authorization: `Bearer ${descriptor.token}` };
		const current = await (await fetch(`${url}/api/settings`, { headers })).json();
		const response = await fetch(`${url}/api/settings`, {
			method: "PUT",
			headers: { ...headers, "Content-Type": "application/json" },
			body: JSON.stringify({
				version: 1,
				rootId: current.rootId,
				revision: current.revision,
				defaultThinkingLevel: "high",
			}),
		});
		expect(response.status).toBe(200);
		expect(JSON.parse(readFileSync(join(root, "settings.json"), "utf8")).defaultThinkingLevel).toBe("high");
		const next = await run(cwd, root, [...native, "--no-session", "-p", "next start"]);
		expect(next.code, next.stderr).toBe(0);
		expect(next.stdout).toContain("level:high;flag:loaded");
		mkdirSync(join(cwd, ".pi"));
		writeFileSync(join(cwd, ".pi", "settings.json"), JSON.stringify({ defaultThinkingLevel: "low" }));
		const projectDefault = await run(cwd, root, [...native, "--no-session", "-p", "project"]);
		expect(projectDefault.code, projectDefault.stderr).toBe(0);
		expect(projectDefault.stdout).toContain("level:low");
		const override = await run(cwd, root, [...native, "--thinking", "medium", "--no-session", "-p", "CLI"]);
		expect(override.code, override.stderr).toBe(0);
		expect(override.stdout).toContain("level:medium");
		expect((await inspect(cwd, root))?.instanceId).toBe(descriptor.instanceId);
	});
	it("keeps RPC stdout pure and starts the background even with --no-extensions", async () => {
		const { cwd, root } = project();
		const rpc = await run(
			cwd,
			root,
			[...native, "--no-extensions", "--mode", "rpc", "--no-session"],
			'{"id":"state","type":"get_state"}\n',
		);
		expect(rpc.code, rpc.stderr).toBe(0);
		const responses: Array<{ type: string; command?: string; success?: boolean }> = rpc.stdout
			.trim()
			.split("\n")
			.map((line) => JSON.parse(line));
		expect(responses).toContainEqual(
			expect.objectContaining({ type: "response", command: "get_state", success: true }),
		);
		expect(await inspect(cwd, root)).toBeDefined();
	});
	it("preserves session creation, continue, fork, @file and the end-of-options marker", async () => {
		const { cwd, root } = project();
		writeFileSync(join(cwd, "prompt.txt"), "temporary context");
		const first = await run(cwd, root, [
			...native,
			"--mode",
			"json",
			"--name",
			"joi verification",
			"-p",
			"@prompt.txt",
			"--",
			"- message",
		]);
		expect(first.code, first.stderr).toBe(0);
		const session = first.stdout
			.split("\n")
			.filter(Boolean)
			.map((line) => JSON.parse(line))
			.find((event: { type: string }) => event.type === "session");
		expect(session).toBeDefined();
		const continued = await run(cwd, root, [...native, "--continue", "-p", "continue"]);
		expect(continued.code, continued.stderr).toBe(0);
		const forked = await run(cwd, root, [...native, "--fork", session.id, "-p", "fork"]);
		expect(forked.code, forked.stderr).toBe(0);
	});
	it("reuses one background across concurrent CLI launches and survives both exits", async () => {
		const { cwd, root } = project();
		const launches = await Promise.all([
			run(cwd, root, ["--no-extensions", "--version"]),
			run(cwd, root, ["--no-extensions", "--version"]),
		]);
		for (const result of launches) expect(result.code, result.stderr).toBe(0);
		const urls = launches.map((result) => result.stderr.split("\n").find((line) => line.startsWith("Joi web:")));
		expect(urls[0]).toBe(urls[1]);
		expect(await inspect(cwd, root)).toBeDefined();
	});
	it("reports unavailable web while allowing the real agent to finish", async () => {
		const { cwd, root } = project();
		mkdirSync(join(root, "joi-web"));
		const file = join(root, "joi-web", "service.json");
		writeFileSync(file, "{}");
		const result = await run(cwd, root, [...native, "--no-session", "-p", "continue without web"]);
		expect(result.code, result.stderr).toBe(0);
		expect(result.stderr).toContain("Joi web unavailable:");
		expect(result.stdout).toContain("flag:loaded");
		expect(readFileSync(join(cwd, "joi-native.txt"), "utf8")).toBe("native-cli-tool");
		rmSync(file);
	});
});
