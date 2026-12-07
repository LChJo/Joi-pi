import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getPackageDir } from "../../src/config.ts";
import { FileSettingsStorage, SettingsManager } from "../../src/core/settings-manager.ts";
import { readThinkingSettings, saveThinkingSettings } from "../../src/joi/settings.ts";

describe("Joi thinking settings transaction", () => {
	const directories: string[] = [];
	function root(): string {
		const parent = resolve(getPackageDir(), "../../.artifacts/joi-settings-tests");
		mkdirSync(parent, { recursive: true });
		const path = mkdtempSync(join(parent, "root-"));
		directories.push(path);
		return path;
	}
	afterEach(() => {
		vi.restoreAllMocks();
		for (const path of directories.splice(0)) rmSync(path, { recursive: true, force: true });
	});
	it("saves through SettingsManager, preserves unrelated settings, and reloads in a new manager", async () => {
		const path = root();
		writeFileSync(join(path, "settings.json"), JSON.stringify({ quietStartup: true, defaultThinkingLevel: "low" }));
		const current = readThinkingSettings(path, "identity");
		const saved = await saveThinkingSettings(path, "identity", {
			version: 1,
			rootId: "identity",
			revision: current.revision,
			defaultThinkingLevel: "high",
		});
		expect(saved.defaultThinkingLevel).toBe("high");
		expect(SettingsManager.create(path, path).getDefaultThinkingLevel()).toBe("high");
		expect(JSON.parse(readFileSync(join(path, "settings.json"), "utf8")).quietStartup).toBe(true);
	});
	it("serializes competing first saves and returns a conflict instead of overwriting", async () => {
		const path = root();
		const current = readThinkingSettings(path, "identity");
		const input = { version: 1, rootId: "identity", revision: current.revision, defaultThinkingLevel: "medium" };
		const results = await Promise.allSettled([
			saveThinkingSettings(path, "identity", input),
			saveThinkingSettings(path, "identity", { ...input, defaultThinkingLevel: "high" }),
		]);
		expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
		const rejected = results.find((result) => result.status === "rejected");
		expect(rejected?.status === "rejected" && rejected.reason.status).toBe(409);
	});
	it("rejects invalid fields, roots, versions and stale external writes", async () => {
		const path = root();
		const current = readThinkingSettings(path, "identity");
		const input = { version: 1, rootId: "identity", revision: current.revision, defaultThinkingLevel: "high" };
		for (const invalid of [
			{ ...input, defaultThinkingLevel: "ultra" },
			{ ...input, shellPath: "evil" },
			{ ...input, version: 2 },
			{ ...input, rootId: "other" },
		]) {
			await expect(saveThinkingSettings(path, "identity", invalid)).rejects.toMatchObject({ status: 400 });
		}
		writeFileSync(join(path, "settings.json"), '{"quietStartup":true}');
		await expect(saveThinkingSettings(path, "identity", input)).rejects.toMatchObject({ status: 409 });
	});
	it("reports storage failures and never treats flush completion as success", async () => {
		const path = root();
		const current = readThinkingSettings(path, "identity");
		const original = FileSettingsStorage.prototype.withLock;
		vi.spyOn(FileSettingsStorage.prototype, "withLock").mockImplementation(function (
			this: FileSettingsStorage,
			scope,
			fn,
		) {
			original.call(this, scope, (content) => {
				const next = fn(content);
				if (next !== undefined) throw new Error("Simulated disk write error");
				return next;
			});
		});
		await expect(
			saveThinkingSettings(path, "identity", {
				version: 1,
				rootId: "identity",
				revision: current.revision,
				defaultThinkingLevel: "high",
			}),
		).rejects.toMatchObject({ status: 500 });
		expect(readFileSync(join(path, "settings.json"), "utf8")).toBe("");
	});
	it("rejects locked storage and malformed files", async () => {
		const path = root();
		const current = readThinkingSettings(path, "identity");
		mkdirSync(join(path, "settings.json.lock"));
		await expect(
			saveThinkingSettings(path, "identity", {
				version: 1,
				rootId: "identity",
				revision: current.revision,
				defaultThinkingLevel: "high",
			}),
		).rejects.toMatchObject({ status: 500 });
		rmSync(join(path, "settings.json.lock"), { recursive: true });
		writeFileSync(join(path, "settings.json"), "broken json");
		expect(() => readThinkingSettings(path, "identity")).toThrow("Settings storage failed");
	});
});
