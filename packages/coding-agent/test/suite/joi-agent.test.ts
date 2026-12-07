import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fauxAssistantMessage, fauxToolCall } from "@earendil-works/pi-ai";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as config from "../../src/config.ts";
import { getPackageDir } from "../../src/config.ts";
import { createAgentSessionServices } from "../../src/core/agent-session-services.ts";
import { AuthStorage } from "../../src/core/auth-storage.ts";
import { ModelRuntime } from "../../src/core/model-runtime.ts";
import { SettingsManager } from "../../src/core/settings-manager.ts";
import { builtInExtensions, useJoiBuiltInExtensions } from "../../src/extensions/index.ts";
import { setAgentEdition } from "../../src/joi/edition.ts";
import { joiHarnessWorkflow } from "../../src/joi/harness-workflow.ts";
import { createHarness, getToolResult, type Harness } from "./harness.ts";

describe("Joi native agent profile", () => {
	let harness: Harness | undefined;
	afterEach(() => {
		vi.restoreAllMocks();
		setAgentEdition("pi");
		harness?.cleanup();
		vi.unstubAllEnvs();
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
});
