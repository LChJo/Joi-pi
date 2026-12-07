// Contract for the default Harness assembly through the real resource loader.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { fauxAssistantMessage } from "@earendil-works/pi-ai/compat";
import { DefaultResourceLoader } from "../src/core/resource-loader.ts";
import { SettingsManager } from "../src/core/settings-manager.ts";
import harnessExtension from "../src/extensions/harness/index.ts";
import { builtInExtensions } from "../src/extensions/index.ts";
import { createHarness } from "./suite/harness.ts";

for (const setting of [[], ["-builtin:harness"], ["+builtin:harness"]]) {
	test(`Harness registration and settings ${setting.join(",") || "default"}`, async () => {
		const builtin = builtInExtensions.find((entry) => typeof entry !== "function" && entry.name === "harness");
		assert.ok(builtin, "Harness must be a registered built-in");
		const root = mkdtempSync(resolve(".artifacts/b10-loader-"));
		const agentDir = resolve(root, "agent");
		mkdirSync(agentDir);
		try {
			const settingsManager = SettingsManager.inMemory({ extensions: setting });
			const loader = new DefaultResourceLoader({
				cwd: root,
				agentDir,
				settingsManager,
				extensionFactories: [builtin],
				noSkills: true,
				noPromptTemplates: true,
				noContextFiles: true,
			});
			await loader.reload();
			assert.deepEqual(loader.getExtensions().errors, []);
			const extensions = loader.getExtensions().extensions;
			if (setting[0] === "-builtin:harness") {
				assert.equal(extensions.length, 0);
				settingsManager.setExtensionPaths(["+builtin:harness"]);
				await loader.reload();
				assert.deepEqual(loader.getExtensions().errors, []);
				assert.deepEqual(
					loader.getExtensions().extensions.map((entry) => entry.path),
					["builtin:harness"],
				);
			} else {
				assert.deepEqual(
					extensions.map((entry) => entry.path),
					["builtin:harness"],
				);
				assert.equal(extensions[0].handlers.get("session_start")?.length, 1);
				assert.deepEqual([...extensions[0].tools.keys()], ["harness_ask_user"]);
			}
		} finally {
			rmSync(root, { recursive: true, force: true });
		}
	});
}

test("Harness preserves real session event order without continuation", async () => {
	const trace: string[] = [];
	const harness = await createHarness({
		extensionFactories: [
			{ name: "harness", factory: harnessExtension, builtin: true },
			(pi) => {
				pi.on("session_start", () => {
					trace.push("session_start");
				});
				pi.on("input", () => {
					trace.push("input");
				});
				pi.on("agent_start", () => {
					trace.push("agent_start");
				});
				pi.on("turn_end", () => {
					trace.push("turn_end");
				});
				pi.on("agent_before_settle", () => {
					trace.push("agent_before_settle");
				});
				pi.on("agent_settled", () => {
					trace.push("agent_settled");
				});
			},
		],
	});
	try {
		await harness.session.bindExtensions({});
		harness.setResponses([fauxAssistantMessage("B-10 skeleton response")]);
		await harness.session.prompt("Check the skeleton");
		assert.deepEqual(trace, [
			"session_start",
			"input",
			"agent_start",
			"turn_end",
			"agent_before_settle",
			"agent_settled",
		]);
		assert.equal(harness.faux.state.callCount, 1);
		assert.equal(harness.getPendingResponseCount(), 0);
	} finally {
		harness.cleanup();
	}
});
