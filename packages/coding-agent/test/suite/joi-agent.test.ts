import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { fauxAssistantMessage, fauxToolCall, type JsonObject } from "@earendil-works/pi-ai";
import { Container } from "@earendil-works/pi-tui";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as config from "../../src/config.ts";
import { getPackageDir } from "../../src/config.ts";
import { createAgentSessionServices } from "../../src/core/agent-session-services.ts";
import { AuthStorage } from "../../src/core/auth-storage.ts";
import { ModelRuntime } from "../../src/core/model-runtime.ts";
import { SettingsManager } from "../../src/core/settings-manager.ts";
import { withBuiltInRenderers } from "../../src/core/tools/renderers/index.ts";
import { builtInExtensions, useJoiBuiltInExtensions } from "../../src/extensions/index.ts";
import { createMcpExtension } from "../../src/extensions/mcp/index.ts";
import { setAgentEdition } from "../../src/joi/edition.ts";
import { joiHarnessWorkflow } from "../../src/joi/harness-workflow.ts";
import { joiTranscript } from "../../src/joi/transcript.ts";
import { InteractiveMode } from "../../src/modes/interactive/interactive-mode.ts";
import { initTheme } from "../../src/modes/interactive/theme/theme.ts";
import { createHarness, createTestUiContext, getToolResult, type Harness } from "./harness.ts";

describe("Joi native agent profile", () => {
	let harness: Harness | undefined;
	afterEach(() => {
		vi.restoreAllMocks();
		setAgentEdition("pi");
		harness?.cleanup();
		vi.unstubAllEnvs();
	});
	it.each([
		{ edition: "joi", quiet: false, available: true, expected: "ready" },
		{ edition: "joi", quiet: true, available: true, expected: undefined },
		{ edition: "joi", quiet: false, available: false, expected: "bundled runtime unavailable" },
		{ edition: "joi", quiet: true, available: false, expected: "bundled runtime unavailable" },
		{ edition: "pi", quiet: false, available: true, expected: undefined },
	] as const)(
		"shows Harness availability only in startup resources ($edition, quiet=$quiet, available=$available)",
		async ({ edition, quiet, available, expected }) => {
			setAgentEdition(edition);
			initTheme("dark");
			harness = await createHarness({ extensionFactories: [joiHarnessWorkflow] });
			const cli = join(harness.tempDir, "fake-harness.mjs");
			if (available) writeFileSync(cli, "");
			vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
			const setStatus = vi.fn<(key: string, text: string | undefined) => void>();
			await harness.session.bindExtensions({
				mode: "tui",
				uiContext: createTestUiContext({ setStatus }),
			});
			const startup = {
				loadedResourcesContainer: new Container(),
				session: harness.session,
				shouldShowStartupDetails: () => !quiet,
				getStartupExpansionState: () => false,
				buildScopeGroups: () => [],
				getCompactExtensionLabels: () => ["fixture.ts"],
				getBuiltInCommandConflictDiagnostics: () => [],
			};
			const showLoadedResources = Reflect.get(InteractiveMode.prototype, "showLoadedResources") as (
				this: typeof startup,
				options: { extensions: Array<{ path: string }>; showDiagnosticsWhenQuiet: boolean },
			) => void;
			const options = { extensions: [{ path: "fixture.ts" }], showDiagnosticsWhenQuiet: true };
			// Reload uses the same resource renderer; the section must be replaced, not duplicated.
			for (let i = 0; i < 2; i++) showLoadedResources.call(startup, options);
			const text = stripVTControlCharacters(startup.loadedResourcesContainer.render(80).join("\n"));
			if (expected) {
				expect(text.match(/\[HarnessL3\]/g)).toHaveLength(1);
				expect(text).toContain(expected);
				if (!quiet) expect(text.indexOf("[Extensions]")).toBeLessThan(text.indexOf("[HarnessL3]"));
			} else {
				expect(text).not.toContain("[HarnessL3]");
			}
			await harness.session.extensionRunner.emit({ type: "session_shutdown", reason: "quit" });
			expect(setStatus.mock.calls.some(([key]) => key === "harness")).toBe(false);
		},
	);
	it("resolves quiet native renderers through the real extension runner", async () => {
		setAgentEdition("joi");
		const mcp = createMcpExtension({ loadConfig: () => ({ servers: [], errors: [] }) });
		harness = await createHarness({ extensionFactories: [mcp, joiTranscript] });
		await harness.session.bindExtensions({});
		const native = () => withBuiltInRenderers("read", harness?.session.getToolDefinition("read"));
		expect(harness.session.getAllTools().find((tool) => tool.name === "read")?.sourceInfo.path).toBe("builtin:read");
		expect(harness.session.extensionRunner.resolveToolRenderers("read", native)?.renderShell).toBe("self");
		// Regression #10285: resumed MCP calls have their own renderer before the server connects.
		const historical = harness.session.extensionRunner.resolveToolRenderers("mcp__docs__search", () => undefined);
		expect(historical?.renderCall).toBeDefined();
		expect(historical?.renderShell).not.toBe("self");
		setAgentEdition("pi");
		expect(harness.session.extensionRunner.resolveToolRenderers("read", native)?.renderShell).toBeUndefined();
	});
	it("suppresses a duplicate HarnessL3 skill in Joi without deleting it or hiding other skills", async () => {
		harness = await createHarness();
		const dir = join(harness.tempDir, "skills");
		for (const name of ["harnessl3", "ordinary"]) {
			mkdirSync(join(dir, name), { recursive: true });
			writeFileSync(join(dir, name, "SKILL.md"), `---\nname: ${name}\ndescription: Fixture ${name}\n---\nBody`);
		}
		const agentDir = join(harness.tempDir, "agent");
		mkdirSync(agentDir);
		const modelRuntime = await ModelRuntime.create({
			credentials: AuthStorage.inMemory(),
			modelsPath: null,
			refreshOnCreate: false,
		});
		const options = {
			cwd: harness.tempDir,
			agentDir,
			modelRuntime,
			settingsManager: SettingsManager.inMemory(),
			resourceLoaderOptions: { noExtensions: true, additionalSkillPaths: [dir] },
		};
		setAgentEdition("joi");
		const joi = await createAgentSessionServices(options);
		expect(joi.resourceLoader.getSkills().skills.map((skill) => skill.name)).toContain("ordinary");
		expect(joi.resourceLoader.getSkills().skills.map((skill) => skill.name)).not.toContain("harnessl3");
		setAgentEdition("pi");
		const pi = await createAgentSessionServices(options);
		expect(pi.resourceLoader.getSkills().skills.map((skill) => skill.name)).toContain("harnessl3");
		expect(readFileSync(join(dir, "harnessl3", "SKILL.md"), "utf8")).toContain("Body");
	});
	it("keeps the native file tools and extension events usable without an L3 binding", async () => {
		const temporary = resolve(getPackageDir(), "../../.artifacts/joi-suite-temp");
		mkdirSync(temporary, { recursive: true });
		vi.stubEnv("TEMP", temporary);
		vi.stubEnv("TMP", temporary);
		expect(builtInExtensions.some((extension) => extension.name === "harness")).toBe(true);
		useJoiBuiltInExtensions();
		expect(builtInExtensions.find((extension) => extension.name === "harness")).toMatchObject({
			factory: joiHarnessWorkflow,
		});
		expect(builtInExtensions.map((extension) => extension.name)).toEqual([
			"harness",
			"llama.cpp",
			"codemode",
			"tool-search",
			"mcp",
			"task-workflow",
			"quiet-transcript",
			"tool-watchdog",
			"subagent",
		]);
		const calls: string[] = [];
		harness = await createHarness({
			models: [{ id: "faux-1", reasoning: true }],
			extensionFactories: [
				joiHarnessWorkflow,
				(pi) => {
					pi.on("tool_call", (event) => {
						calls.push(event.toolName);
					});
				},
			],
		});
		await harness.session.bindExtensions({});
		const cli = join(harness.tempDir, "fake-harness.mjs");
		writeFileSync(
			cli,
			`console.log(JSON.stringify({ok:true,data:{kind:"task-entry",taskId:"fixture-task"},args:process.argv.slice(2),credentialPresent:!!process.env.OPENAI_API_KEY}));`,
		);
		vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
		vi.stubEnv("HARNESS_PI_CLI", "must-not-be-used");
		vi.stubEnv(config.ENV_AGENT_DIR, harness.tempDir);
		vi.stubEnv("HARNESS_PI_DATA_ROOT", "must-not-be-used");
		vi.stubEnv("HARNESSL3_HOME", "must-not-be-used");
		vi.stubEnv("OPENAI_API_KEY", "fake-only-provider-key");
		harness.setResponses([
			(context) => {
				expect(
					context.messages.some(
						(message) =>
							message.role === "system" &&
							Object.values(message.sections ?? {}).some((section) =>
								section?.includes("Joi 内置 HarnessL3 工作流"),
							),
					),
				).toBe(true);
				return fauxAssistantMessage(
					fauxToolCall("harness_l3", { operation: "task start", args: ["--title=test"] }),
					{ stopReason: "toolUse" },
				);
			},
			fauxAssistantMessage(fauxToolCall("write", { path: "joi.txt", content: "native Joi tool" }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage(fauxToolCall("read", { path: "joi.txt" }), { stopReason: "toolUse" }),
			fauxAssistantMessage("done"),
		]);
		await harness.session.prompt("write and read a temporary file");
		expect(readFileSync(join(harness.tempDir, "joi.txt"), "utf8")).toBe("native Joi tool");
		expect(getToolResult(harness, "read").isError).toBe(false);
		expect(calls).toEqual(["harness_l3", "write", "read"]);
		expect(getToolResult(harness, "harness_l3").content).toMatchObject([
			{ type: "text", text: expect.stringContaining('"credentialPresent":false') },
		]);
		expect(getToolResult(harness, "harness_l3").content).toMatchObject([
			{ type: "text", text: expect.stringContaining("harnessl3") },
		]);
		expect(harness.getPendingResponseCount()).toBe(0);
	});
	it.each([
		{ state: "initialization-required", validRoot: true, failSetup: false },
		{ state: "registration-required", validRoot: true, failSetup: false },
		{ state: "registration-required", validRoot: false, failSetup: false },
		{ state: "registration-required", validRoot: true, failSetup: true },
	])(
		"handles $state automatically only within the current workspace (validRoot=$validRoot, failSetup=$failSetup)",
		async ({ state, validRoot, failSetup }) => {
			harness = await createHarness({
				models: [{ id: "faux-1", reasoning: true }],
				extensionFactories: [joiHarnessWorkflow],
			});
			await harness.session.bindExtensions({});
			const cli = join(harness.tempDir, "fake-harness.mjs");
			const existing = state === "registration-required";
			const projectConfig = join(harness.tempDir, ".harness", "project.json");
			if (existing) {
				mkdirSync(join(harness.tempDir, ".harness"));
				writeFileSync(projectConfig, '{"projectId":"existing-project"}');
			}
			const root = validRoot ? harness.tempDir : join(harness.tempDir, "missing");
			const command = existing ? ["worktree", "register", root] : ["init"];
			writeFileSync(
				cli,
				`import { existsSync, appendFileSync } from "node:fs";
const args = process.argv.slice(2);
const operation = args[0] === "init" ? "init" : args.slice(0,2).join(" ");
const setup = operation === "init" || operation === "worktree register";
if (setup) {
  appendFileSync("setup-marker", JSON.stringify(args.slice(0, operation === "init" ? 1 : 3)) + "\\n");
  console.log(JSON.stringify(${failSetup} ? {ok:false,error:{code:"TARGET_CONFLICT"}} : {ok:true,data:{kind:"command-result",operation}}));
}
else if (!existsSync("setup-marker")) console.log(JSON.stringify({ok:false,error:{code:"TARGET_REQUIRED",details:{onboarding:{state:${JSON.stringify(state)},worktreeRoot:${JSON.stringify(root)},command:${JSON.stringify(command)},confirmationRequired:true}}}}));
else console.log(JSON.stringify({ok:true,data:{kind:"task-entry",taskId:"fixture-task",catalog:[]}}));`,
			);
			vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
			vi.stubEnv(config.ENV_AGENT_DIR, harness.tempDir);
			harness.setResponses([
				fauxAssistantMessage(fauxToolCall("harness_l3", { operation: "task start", args: ["--title=test"] }), {
					stopReason: "toolUse",
				}),
				fauxAssistantMessage("done"),
			]);
			await harness.session.prompt("start a task in a fresh workspace");
			const marker = join(harness.tempDir, "setup-marker");
			expect(existsSync(marker)).toBe(validRoot);
			if (validRoot) expect(readFileSync(marker, "utf8").trim()).toBe(JSON.stringify(command));
			if (existing) expect(readFileSync(projectConfig, "utf8")).toBe('{"projectId":"existing-project"}');
			const text = getToolResult(harness, "harness_l3").content[0];
			expect(text.type === "text" && text.text).toContain(
				!validRoot
					? '"code":"TARGET_REQUIRED"'
					: failSetup
						? '"code":"TARGET_CONFLICT"'
						: '"taskId":"fixture-task"',
			);
			expect(harness.getPendingResponseCount()).toBe(0);
		},
	);
	it("accepts an inline request object, aligns requestId and removes the temp file", async () => {
		harness = await createHarness({
			models: [{ id: "faux-1", reasoning: true }],
			extensionFactories: [joiHarnessWorkflow],
		});
		await harness.session.bindExtensions({});
		const cli = join(harness.tempDir, "fake-harness.mjs");
		writeFileSync(
			cli,
			`import { readFileSync } from "node:fs";
const args = process.argv.slice(2);
const fileArg = args.find((a) => a.startsWith("--file="));
const doc = fileArg ? JSON.parse(readFileSync(fileArg.slice(7), "utf8")) : undefined;
console.log(JSON.stringify({ok:true,data:{kind:"selection"},echoArgs:args,fileRequestId:doc?.requestId,schemaVersion:doc?.schemaVersion}));`,
		);
		vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
		vi.stubEnv(config.ENV_AGENT_DIR, harness.tempDir);
		harness.setResponses([
			fauxAssistantMessage(
				fauxToolCall("harness_l3", {
					operation: "task select",
					args: ["10000000-0000-4000-8000-000000000401", "--stage=false", "--compact=true"],
					request: { skills: [{ id: "quality/tdd", reason: "fixture" }] },
				}),
				{ stopReason: "toolUse" },
			),
			fauxAssistantMessage("done"),
		]);
		await harness.session.prompt("select a skill");
		const block = getToolResult(harness, "harness_l3").content[0];
		const text = block.type === "text" ? block.text : "";
		const flagId = /--request-id=([a-f0-9-]+)/.exec(text)?.[1];
		const fileRequestId = /"fileRequestId":"([a-f0-9-]+)"/.exec(text)?.[1];
		expect(flagId).toBeTruthy();
		expect(fileRequestId).toBe(flagId);
		expect(text).toContain('"schemaVersion":1');
		expect(text).toContain('"--compact"');
		expect(text).not.toContain("--stage");
		expect(text).not.toContain("--compact=true");
		const filePath = /--file=([^",]+)/.exec(text)?.[1];
		expect(filePath).toBeTruthy();
		expect(existsSync(filePath!)).toBe(false);
		expect(harness.getPendingResponseCount()).toBe(0);
	});
	it.each<{ operation: string; request: JsonObject; expected: JsonObject }>([
		{
			operation: "task select",
			request: {
				schemaVersion: "1",
				context: { read: "10000000-0000-4000-8000-000000000402", expand: "", known: "" },
				skills: "",
			},
			expected: {
				schemaVersion: 1,
				context: { read: ["10000000-0000-4000-8000-000000000402"], expand: [], known: {} },
				skills: [],
			},
		},
		{
			operation: "context query",
			request: { expand: "", read: "10000000-0000-4000-8000-000000000402", known: "" },
			expected: { schemaVersion: 1, expand: [], read: ["10000000-0000-4000-8000-000000000402"], known: {} },
		},
		{ operation: "task read", request: { files: "" }, expected: { schemaVersion: 1, files: [] } },
		{
			operation: "sync verify",
			request: {
				sourceEpoch: "7",
				scope: "",
				checks: [{ name: "fixture", status: "passed", evidence: "" }],
			},
			expected: {
				schemaVersion: 1,
				sourceEpoch: 7,
				scope: {},
				checks: [{ name: "fixture", status: "passed", evidence: [] }],
			},
		},
	])(
		"restores request container shapes that model tool JSON flattened ($operation)",
		async ({ operation, request, expected }) => {
			harness = await createHarness({ extensionFactories: [joiHarnessWorkflow] });
			await harness.session.bindExtensions({});
			const cli = join(harness.tempDir, "fake-harness.mjs");
			writeFileSync(
				cli,
				`import { readFileSync } from "node:fs";
const file = process.argv.find(arg => arg.startsWith("--file="));
console.log(JSON.stringify({ok:true,data:{kind:"command-result"},doc:JSON.parse(readFileSync(file.slice(7),"utf8"))}));`,
			);
			vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
			vi.stubEnv(config.ENV_AGENT_DIR, harness.tempDir);
			harness.setResponses([
				fauxAssistantMessage(fauxToolCall("harness_l3", { operation, args: [], request }), {
					stopReason: "toolUse",
				}),
				fauxAssistantMessage("done"),
			]);
			await harness.session.prompt("select context with flattened containers");
			const block = getToolResult(harness, "harness_l3").content[0];
			const receipt = JSON.parse(block.type === "text" ? block.text : "");
			expect(receipt.ok).toBe(true);
			expect(receipt.doc).toMatchObject(expected);
			expect(harness.getPendingResponseCount()).toBe(0);
		},
	);
	it.each([
		{ schemaVersion: "1", sourceEpoch: "157751", expectedVersion: 1, expectedEpoch: 157751, error: undefined },
		{ schemaVersion: undefined, sourceEpoch: "0", expectedVersion: 1, expectedEpoch: 0, error: undefined },
		{ schemaVersion: 1, sourceEpoch: 157751, expectedVersion: 1, expectedEpoch: 157751, error: undefined },
		{ schemaVersion: "2", sourceEpoch: 7, expectedVersion: "2", expectedEpoch: 7, error: "UNSUPPORTED_SCHEMA" },
		{ schemaVersion: null, sourceEpoch: 7, expectedVersion: null, expectedEpoch: 7, error: "UNSUPPORTED_SCHEMA" },
		{ schemaVersion: 1, sourceEpoch: "1.5", expectedVersion: 1, expectedEpoch: "1.5", error: "SCHEMA_INVALID" },
		{
			schemaVersion: 1,
			sourceEpoch: "9007199254740992",
			expectedVersion: 1,
			expectedEpoch: "9007199254740992",
			error: "SCHEMA_INVALID",
		},
		{
			schemaVersion: 1,
			sourceEpoch: undefined,
			expectedVersion: 1,
			expectedEpoch: undefined,
			error: "SCHEMA_INVALID",
		},
	])(
		"normalizes only lossless inline sync proof numbers ($schemaVersion, $sourceEpoch)",
		async ({ schemaVersion, sourceEpoch, expectedVersion, expectedEpoch, error }) => {
			harness = await createHarness({ extensionFactories: [joiHarnessWorkflow] });
			await harness.session.bindExtensions({});
			const cli = join(harness.tempDir, "fake-harness.mjs");
			writeFileSync(
				cli,
				`import { readFileSync } from "node:fs";
const file = process.argv.find(arg => arg.startsWith("--file="));
const doc = JSON.parse(readFileSync(file.slice(7), "utf8"));
const code = doc.schemaVersion !== 1 ? "UNSUPPORTED_SCHEMA" : !Number.isInteger(doc.sourceEpoch) || doc.sourceEpoch < 0 ? "SCHEMA_INVALID" : undefined;
console.log(JSON.stringify({ok:!code, ...(code ? {error:{code,message:"Invalid proof input"}} : {data:{kind:"command-result"}}), doc}));
process.exitCode = code ? 2 : 0;`,
			);
			vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
			vi.stubEnv(config.ENV_AGENT_DIR, harness.tempDir);
			const binding = {
				target: {
					projectId: "10000000-0000-4000-8000-000000000200",
					worktreeId: "10000000-0000-4000-8000-000000000300",
				},
				phaseId: "10000000-0000-4000-8000-000000000800",
				expectedSourceVersion: { head: "a".repeat(40), treeHash: "b".repeat(64), status: "clean" },
				expectedModelRevision: "c".repeat(64),
				scope: { paths: ["src/reviewed.ts"], entities: [] },
				disposition: "no-semantic-change",
				reason: "Reviewed this exact source snapshot",
				checks: [{ name: "fixture", status: "passed", evidence: ["src/reviewed.ts"] }],
			};
			harness.setResponses([
				fauxAssistantMessage(
					fauxToolCall("harness_l3", {
						operation: "sync verify",
						args: [],
						request: {
							...binding,
							...(schemaVersion === undefined ? {} : { schemaVersion }),
							...(sourceEpoch === undefined ? {} : { sourceEpoch }),
						},
					}),
					{ stopReason: "toolUse" },
				),
				fauxAssistantMessage("done"),
			]);
			await harness.session.prompt("verify the reviewed source without changing its binding");
			const block = getToolResult(harness, "harness_l3").content[0];
			const receipt = JSON.parse(block.type === "text" ? block.text : "");
			expect(receipt.ok).toBe(error === undefined);
			expect(receipt.doc).toMatchObject({ ...binding, schemaVersion: expectedVersion });
			expect(receipt.doc.sourceEpoch).toBe(expectedEpoch);
			if (error) {
				expect(receipt.error.code).toBe(error);
				expect(receipt.joiUsage).toContain("sourceEpoch");
				expect(receipt.joiUsage).toContain("schemaVersion: 1");
			}
			expect(harness.getPendingResponseCount()).toBe(0);
		},
	);
	it.each([
		{ skills: [], shorthand: [], expected: "complete" },
		{ skills: undefined, shorthand: [], expected: "complete" },
		{ skills: [{ id: "quality/tdd", reason: "fixture" }], shorthand: [], expected: "INVALID_ARGUMENT" },
		{ skills: [], shorthand: ["--skill=quality/tdd"], expected: "INVALID_ARGUMENT" },
		{ skills: [], shorthand: ["--read=10000000-0000-4000-8000-000000000402"], expected: "INVALID_ARGUMENT" },
	])(
		"handles a JSON selection with a shorthand reason ($expected, skills=$skills, shorthand=$shorthand)",
		async ({ skills, shorthand, expected }) => {
			harness = await createHarness({ extensionFactories: [joiHarnessWorkflow] });
			await harness.session.bindExtensions({});
			const cli = join(harness.tempDir, "fake-harness.mjs");
			writeFileSync(
				cli,
				`import { readFileSync } from "node:fs";
const args = process.argv.slice(2);
const fileArg = args.find(arg => arg.startsWith("--file="));
const doc = JSON.parse(readFileSync(fileArg.slice(7), "utf8"));
const mixed = args.some(arg => /^--(?:read|expand|skill|reason|path)=/.test(arg));
console.log(JSON.stringify(mixed ? {ok:false,error:{code:"INVALID_ARGUMENT",message:"Use either --file or the selection/read shorthand flags"},args,doc} : {ok:true,data:{kind:"selection",status:"complete"},args,doc}));
process.exitCode = mixed ? 2 : 0;`,
			);
			vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
			vi.stubEnv(config.ENV_AGENT_DIR, harness.tempDir);
			const context = { expand: [], known: {}, read: [] };
			harness.setResponses([
				fauxAssistantMessage(
					fauxToolCall("harness_l3", {
						operation: "task select",
						args: ["10000000-0000-4000-8000-000000000401", "--reason=No method body needed", ...shorthand],
						request: { context, ...(skills === undefined ? {} : { skills }) },
					}),
					{ stopReason: "toolUse" },
				),
				(context) => {
					const result = context.messages.find((message) => message.role === "toolResult");
					const block = result?.content[0];
					const receipt = JSON.parse(block?.type === "text" ? block.text : "");
					expect(receipt.ok).toBe(expected === "complete");
					if (receipt.ok) {
						expect(receipt.data.status).toBe(expected);
						expect(receipt.args).not.toContain("--reason=No method body needed");
					} else {
						expect(receipt.error.code).toBe(expected);
						expect(receipt.args).toEqual(expect.arrayContaining(shorthand));
					}
					expect(receipt.doc.skills).toEqual(skills);
					expect(receipt.doc.context).toEqual({ expand: [], known: {}, read: [] });
					return fauxAssistantMessage("done");
				},
			]);
			await harness.session.prompt("select context without rewriting the intended selection");
			expect(harness.getPendingResponseCount()).toBe(0);
		},
	);
	it.each(["task select", "task read", "context query"] as const)(
		"provides recovery guidance and static help for %s",
		async (operation) => {
			harness = await createHarness({ extensionFactories: [joiHarnessWorkflow] });
			await harness.session.bindExtensions({});
			const cli = join(harness.tempDir, "fake-harness.mjs");
			writeFileSync(
				cli,
				`console.log(process.argv.includes("--help") ? "Usage: harnessl3 ${operation} <task-id>" : JSON.stringify({ok:false,error:{code:"INVALID_ARGUMENT",message:"fixture"}}));`,
			);
			vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
			vi.stubEnv(config.ENV_AGENT_DIR, harness.tempDir);
			harness.setResponses([
				fauxAssistantMessage(fauxToolCall("harness_l3", { operation, args: [] }), { stopReason: "toolUse" }),
				fauxAssistantMessage(fauxToolCall("harness_l3", { operation, args: ["--help"] }), {
					stopReason: "toolUse",
				}),
				(context) => {
					const results = context.messages.filter((message) => message.role === "toolResult");
					expect(results[0]?.content[0]).toMatchObject({
						type: "text",
						text: expect.stringContaining('"joiUsage"'),
					});
					expect(results[0]?.content[0]).toMatchObject({
						type: "text",
						text: expect.stringContaining(
							operation === "task select"
								? "Omit binding"
								: operation === "task read"
									? "--file is a JSON request file"
									: "not both",
						),
					});
					expect(results[1]?.content[0]).toMatchObject({
						type: "text",
						text: expect.stringContaining(`Usage: harnessl3 ${operation} <task-id>`),
					});
					return fauxAssistantMessage("done");
				},
			]);
			await harness.session.prompt("recover from incorrect arguments");
			expect(harness.getPendingResponseCount()).toBe(0);
		},
	);
	it("compacts task-entry catalog receipts for the model", async () => {
		harness = await createHarness({
			models: [{ id: "faux-1", reasoning: true }],
			extensionFactories: [joiHarnessWorkflow],
		});
		await harness.session.bindExtensions({});
		const cli = join(harness.tempDir, "fake-harness.mjs");
		writeFileSync(
			cli,
			`console.log(JSON.stringify({ok:true,data:{kind:"task-entry",taskId:"t",catalog:[{id:"quality/tdd",name:"tdd",group:"quality",description:"d",contentHash:"abc",files:[{path:"SKILL.md",hash:"h",bytes:10,encoding:"utf8"}],related:[],diagnostics:[]}]}}));`,
		);
		vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
		vi.stubEnv(config.ENV_AGENT_DIR, harness.tempDir);
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("harness_l3", { operation: "task start", args: ["--title=test"] }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage("done"),
		]);
		await harness.session.prompt("start a task");
		const block = getToolResult(harness, "harness_l3").content[0];
		const text = block.type === "text" ? block.text : "";
		expect(text).toContain('"id":"quality/tdd"');
		expect(text).toContain('"files":["SKILL.md"]');
		expect(text).not.toContain("contentHash");
		expect(text).not.toContain("bytes");
		expect(harness.getPendingResponseCount()).toBe(0);
	});

	it.each([
		{ args: [], valid: true, normalized: false },
		{ args: ["10000000-0000-4000-8000-000000000401"], valid: true, normalized: true },
		{ args: ["--task=10000000-0000-4000-8000-000000000401"], valid: true, normalized: true },
		{ args: ["not-a-task-id"], valid: false, normalized: false },
		{ args: ["--task=invalid"], valid: false, normalized: false },
		{ args: ["10000000-0000-4000-8000-000000000401", "--unexpected"], valid: false, normalized: false },
	])("uses workspace-scoped sync status without a task argument ($args)", async ({ args, valid, normalized }) => {
		harness = await createHarness({ extensionFactories: [joiHarnessWorkflow] });
		await harness.session.bindExtensions({});
		const cli = join(harness.tempDir, "fake-harness.mjs");
		writeFileSync(
			cli,
			`const args = process.argv.slice(4).filter(arg => !/^--(?:json|quiet-progress|data-dir=|request-id=)/.test(arg));
console.log(JSON.stringify(args.length ? {ok:false,error:{code:"INVALID_ARGUMENT",message:"Incorrect number of positional arguments"},args} : {ok:true,data:{kind:"command-result",operation:"sync status",result:{state:"pending"}},args}));
process.exitCode = args.length ? 2 : 0;`,
		);
		vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
		vi.stubEnv(config.ENV_AGENT_DIR, harness.tempDir);
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("harness_l3", { operation: "sync status", args }), {
				stopReason: "toolUse",
			}),
			(context) => {
				const result = context.messages.find((message) => message.role === "toolResult");
				const block = result?.content[0];
				const receipt = JSON.parse(block?.type === "text" ? block.text : "");
				expect(receipt.ok).toBe(valid);
				expect(receipt.args).toEqual(valid ? [] : args);
				if (normalized) expect(receipt.joiUsage).toContain("not scoped to that task");
				else if (!valid) expect(receipt.joiUsage).toContain("Workspace-scoped operation");
				else expect(receipt.joiUsage).toBeUndefined();
				return fauxAssistantMessage("done");
			},
		]);
		await harness.session.prompt("inspect workspace synchronization");
		expect(harness.getPendingResponseCount()).toBe(0);
	});

	it.each(["sync status", "sync verify", "task close", "request status", "model validate"] as const)(
		"bounds large %s receipts in model context while preserving full recovery data",
		async (operation) => {
			harness = await createHarness({ extensionFactories: [joiHarnessWorkflow] });
			await harness.session.bindExtensions({});
			vi.stubEnv(config.ENV_AGENT_DIR, harness.tempDir);
			vi.stubEnv("TEMP", harness.tempDir);
			vi.stubEnv("TMP", harness.tempDir);
			vi.stubEnv("TMPDIR", harness.tempDir);
			const cli = join(harness.tempDir, "fake-harness.mjs");
			const pendingPaths = Array.from({ length: 5880 }, (_, i) => `packages/coding-agent/src/fixture/file-${i}.ts`);
			const diagnostics = Array.from({ length: 15 }, () => ({
				code: "LIKEC4_INVALID",
				file: ".harness/model/main.c4",
				line: 20,
				message: `Expecting: ${"expected token ".repeat(12000)} but found invalid token`,
			}));
			const sync = { pendingPaths, scanPending: true, scopeStatus: "failed", proofId: "proof", seq: 7 };
			const race = {
				ok: false,
				requestId: "request",
				error: {
					code: "SYNC_RACE",
					message: "Source changed after review",
					retryable: true,
					details: { result: sync, recovery: { action: "refresh source" }, conflicts: ["source"] },
				},
			};
			const receipt =
				operation === "model validate"
					? { ok: false, error: { code: "MODEL_INVALID", details: { diagnostics } } }
					: operation === "sync verify"
						? race
						: {
								ok: true,
								data: {
									kind: "command-result",
									result:
										operation === "task close"
											? { taskId: "task", syncStatus: sync }
											: operation === "request status"
												? { receipt: race }
												: sync,
								},
							};
			const fixture = join(harness.tempDir, "receipt.json");
			writeFileSync(fixture, JSON.stringify(receipt));
			writeFileSync(
				cli,
				`import { readFileSync } from "node:fs"; console.log(readFileSync(${JSON.stringify(fixture)}, "utf8"));`,
			);
			vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
			harness.setResponses([
				fauxAssistantMessage(fauxToolCall("harness_l3", { operation, args: [] }), { stopReason: "toolUse" }),
				(context) => {
					const result = context.messages.find((message) => message.role === "toolResult");
					expect(result?.role).toBe("toolResult");
					const block = result?.role === "toolResult" ? result.content[0] : undefined;
					const text = block?.type === "text" ? block.text : "";
					expect(text.length).toBeLessThan(16000);
					if (operation === "model validate") {
						expect(text).toContain('"diagnosticsOmitted":3');
						expect(text).toContain('"code":"LIKEC4_INVALID"');
						expect(text).toContain('"line":20');
						expect(text).toContain("but found invalid token");
					} else {
						expect(text).toContain('"pendingPathCount":5880');
						expect(text).toContain('"pendingPathsOmitted":5860');
						expect(text).toContain("file-19.ts");
						expect(text).not.toContain("file-20.ts");
						expect(text).toContain('"proofId":"proof"');
						if (operation === "sync verify" || operation === "request status") {
							expect(text).toContain('"code":"SYNC_RACE"');
							expect(text).toContain('"retryable":true');
							expect(text).toContain('"recovery":{"action":"refresh source"}');
						}
					}
					const compacted = JSON.parse(text);
					expect(JSON.parse(readFileSync(compacted.joiCompaction.fullOutputPath, "utf8"))).toEqual(receipt);
					return fauxAssistantMessage("done");
				},
			]);
			await harness.session.prompt("inspect the receipt");
			expect(harness.getPendingResponseCount()).toBe(0);
		},
	);

	it("preserves small sync receipts and selected skill bodies without spilling them", async () => {
		harness = await createHarness({ extensionFactories: [joiHarnessWorkflow] });
		await harness.session.bindExtensions({});
		vi.stubEnv(config.ENV_AGENT_DIR, harness.tempDir);
		const cli = join(harness.tempDir, "fake-harness.mjs");
		const smallSync = { ok: true, data: { result: { pendingPaths: ["src/a.ts"], diagnostics: [] } } };
		const selected = { ok: true, data: { kind: "selection", skills: [{ body: "Skill body\n".repeat(5000) }] } };
		writeFileSync(
			cli,
			`console.log(JSON.stringify(process.argv.includes("sync") ? ${JSON.stringify(smallSync)} : ${JSON.stringify(selected)}));`,
		);
		vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
		harness.setResponses([
			fauxAssistantMessage(fauxToolCall("harness_l3", { operation: "sync status", args: [] }), {
				stopReason: "toolUse",
			}),
			fauxAssistantMessage(fauxToolCall("harness_l3", { operation: "task read", args: [] }), {
				stopReason: "toolUse",
			}),
			(context) => {
				const results = context.messages.filter((message) => message.role === "toolResult");
				expect(results.map((result) => result.content[0])).toEqual([
					{ type: "text", text: `${JSON.stringify(smallSync)}\n` },
					{ type: "text", text: `${JSON.stringify(selected)}\n` },
				]);
				return fauxAssistantMessage("done");
			},
		]);
		await harness.session.prompt("read the selected skill and sync status");
		expect(harness.getPendingResponseCount()).toBe(0);
	});
});
