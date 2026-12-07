// Restrict the web configuration surface to global default thinking, using Pi's storage lock.
import { createHash } from "node:crypto";
import { closeSync, openSync } from "node:fs";
import { join } from "node:path";
import type { ThinkingLevel } from "@earendil-works/pi-agent-core";
import { isValidThinkingLevel } from "../cli/args.ts";
import { FileSettingsStorage, SettingsManager, type SettingsStorage } from "../core/settings-manager.ts";

export class WebError extends Error {
	status: number;
	constructor(status: number, message: string) {
		super(message);
		this.status = status;
	}
}

export interface ThinkingSettings {
	version: 1;
	rootId: string;
	revision: string;
	defaultThinkingLevel: ThinkingLevel | null;
	effect: "next-start";
}

function revision(current: string | undefined): string {
	return createHash("sha256")
		.update(current ?? "")
		.digest("hex");
}

function storageFor(root: string, expected?: string): SettingsStorage {
	const files = new FileSettingsStorage(root, root);
	return {
		withLock(scope, fn) {
			if (scope === "project") return;
			files.withLock(scope, (current) => {
				const next = fn(current);
				if (next !== undefined && expected !== undefined && revision(current) !== expected) {
					throw new WebError(409, "Configuration changed; reload before saving");
				}
				return next;
			});
		},
	};
}

function checkErrors(manager: SettingsManager): void {
	const errors = manager.drainErrors();
	if (errors.length) {
		const conflict = errors.find(({ error }) => error instanceof WebError);
		if (conflict) throw conflict.error;
		// Storage error text can contain local paths; the HTTP surface returns only the decided category.
		throw new WebError(500, "Settings storage failed; configuration was not confirmed saved");
	}
}

/** Read only the global thinking field and a content revision, never credentials or project files. */
export function readThinkingSettings(root: string, rootId: string): ThinkingSettings {
	let currentRevision = "";
	const storage = storageFor(root);
	const manager = SettingsManager.fromStorage({
		withLock(scope, fn) {
			storage.withLock(scope, (current) => {
				currentRevision = revision(current);
				return fn(current);
			});
		},
	});
	checkErrors(manager);
	const level = manager.getGlobalSettings().defaultThinkingLevel;
	// Settings files are a trust boundary: Pi permits unvalidated settings, the web contract does not.
	if (level !== undefined && (typeof level !== "string" || !isValidThinkingLevel(level))) {
		throw new WebError(500, "Stored default thinking level is invalid");
	}
	return { version: 1, rootId, revision: currentRevision, defaultThinkingLevel: level ?? null, effect: "next-start" };
}

/** Save a validated optimistic update under the same file lock as Pi, then flush and read it back. */
export async function saveThinkingSettings(root: string, rootId: string, input: unknown): Promise<ThinkingSettings> {
	if (
		typeof input !== "object" ||
		input === null ||
		Array.isArray(input) ||
		!("version" in input) ||
		input.version !== 1 ||
		!("rootId" in input) ||
		input.rootId !== rootId ||
		!("revision" in input) ||
		typeof input.revision !== "string" ||
		!/^[a-f0-9]{64}$/.test(input.revision) ||
		!("defaultThinkingLevel" in input) ||
		typeof input.defaultThinkingLevel !== "string" ||
		!isValidThinkingLevel(input.defaultThinkingLevel) ||
		Object.keys(input).some((key) => !["version", "rootId", "revision", "defaultThinkingLevel"].includes(key))
	)
		throw new WebError(400, "Expected version, root identity, revision and a valid default thinking level");

	// An empty file makes Pi acquire its normal lock even on the first save. Append-open never truncates.
	const before = readThinkingSettings(root, rootId);
	if (before.revision !== input.revision) throw new WebError(409, "Configuration changed; reload before saving");
	try {
		closeSync(openSync(join(root, "settings.json"), "a", 0o600));
	} catch {
		throw new WebError(500, "Settings storage is not writable");
	}
	const manager = SettingsManager.fromStorage(storageFor(root, input.revision));
	checkErrors(manager);
	manager.setDefaultThinkingLevel(input.defaultThinkingLevel);
	await manager.flush();
	checkErrors(manager);
	const saved = readThinkingSettings(root, rootId);
	if (saved.defaultThinkingLevel !== input.defaultThinkingLevel)
		throw new WebError(409, "Configuration changed during read-back");
	return saved;
}
