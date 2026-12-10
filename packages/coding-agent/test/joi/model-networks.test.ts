import * as files from "node:fs";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getPackageDir } from "../../src/config.ts";
import {
	loadModelNetworks,
	type ModelNetwork,
	modelNetworksPath,
	readModelNetworks,
	saveModelNetworks,
} from "../../src/joi/model-networks.ts";

vi.mock("node:fs", async (importOriginal) => {
	const original = await importOriginal<typeof files>();
	return { ...original, renameSync: vi.fn(original.renameSync) };
});

describe("Joi model network storage", () => {
	const roots: string[] = [];
	function root(): string {
		const parent = resolve(getPackageDir(), "../../.artifacts/joi-model-network-tests");
		mkdirSync(parent, { recursive: true });
		const path = mkdtempSync(join(parent, "root-"));
		roots.push(path);
		return path;
	}
	function network(id = "network-a"): ModelNetwork {
		return {
			id,
			name: "Testing network",
			provider: "custom-vendor",
			api: "openai-completions",
			baseUrl: "http://127.0.0.1:12345/v1",
			auth: { kind: "api-key", secret: "fake-network-secret" },
			models: [
				{
					id: "vendor/model",
					name: "Model",
					reasoning: false,
					input: ["text"],
					contextWindow: 8192,
					maxTokens: 1024,
				},
			],
		};
	}
	afterEach(() => {
		vi.mocked(files.renameSync).mockReset();
		for (const path of roots.splice(0)) rmSync(path, { recursive: true, force: true });
	});
	it("persists multiple providers and same-vendor networks without touching Pi settings or auth", async () => {
		const path = root();
		writeFileSync(join(path, "settings.json"), '{"defaultThinkingLevel":"high"}');
		writeFileSync(join(path, "models.json"), '{"providers":{}}');
		writeFileSync(join(path, "auth.json"), "{}");
		const networks = [
			network(),
			network("network-b"),
			{ ...network("network-c"), provider: "anthropic", api: "anthropic-messages" },
		];
		const saved = await saveModelNetworks(path, { ...readModelNetworks(path), networks });
		expect(saved.networks).toHaveLength(3);
		expect(saved.revision).not.toBe("initial");
		expect(saved.networks[0].auth).toEqual({ kind: "api-key", secretConfigured: true });
		expect(JSON.stringify(saved)).not.toContain("fake-network-secret");
		expect(readModelNetworks(path)).toEqual(saved);
		expect(loadModelNetworks(path).networks).toEqual(networks);
		expect(JSON.parse(readFileSync(modelNetworksPath(path), "utf8")).revision).toBe(saved.revision);
		expect(readFileSync(join(path, "settings.json"), "utf8")).toBe('{"defaultThinkingLevel":"high"}');
		expect(readFileSync(join(path, "models.json"), "utf8")).toBe('{"providers":{}}');
		expect(readFileSync(join(path, "auth.json"), "utf8")).toBe("{}");
		if (process.platform !== "win32") expect(statSync(modelNetworksPath(path)).mode & 0o777).toBe(0o600);
		expect(readdirSync(path).some((name) => name.endsWith(".tmp") || name.endsWith(".lock"))).toBe(false);
	});
	it("preserves omitted secrets, replaces explicit secrets, and clears credentials on auth changes or deletion", async () => {
		const path = root();
		let saved = await saveModelNetworks(path, { ...readModelNetworks(path), networks: [network()] });
		saved = await saveModelNetworks(path, {
			...saved,
			networks: [{ ...network(), name: "Edited", auth: { kind: "api-key" } }],
		});
		expect(loadModelNetworks(path).networks[0].auth).toEqual(network().auth);
		saved = await saveModelNetworks(path, {
			...saved,
			networks: [{ ...network(), auth: { kind: "api-key", secret: "fake-replacement" } }],
		});
		expect(readFileSync(modelNetworksPath(path), "utf8")).not.toContain("fake-network-secret");
		await expect(
			saveModelNetworks(path, {
				...saved,
				networks: [{ ...network(), auth: { kind: "header", name: "Authorization" } }],
			}),
		).rejects.toMatchObject({ status: 400 });
		saved = await saveModelNetworks(path, {
			...saved,
			networks: [{ ...network(), auth: { kind: "env", variable: "JOI_TEST_NETWORK_KEY" } }],
		});
		expect(readFileSync(modelNetworksPath(path), "utf8")).not.toContain("fake-replacement");
		saved = await saveModelNetworks(path, { ...saved, networks: [] });
		expect(loadModelNetworks(path).networks).toEqual([]);
		expect(saved.networks).toEqual([]);
	});
	it("keeps a validated startup default in the same transaction and refuses dangling selections", async () => {
		const path = root();
		const networks = [network(), network("network-b")];
		let saved = await saveModelNetworks(path, {
			...readModelNetworks(path),
			networks,
			default: { networkId: "network-b", modelId: "vendor/model" },
		});
		expect(saved.default).toEqual({ networkId: "network-b", modelId: "vendor/model" });
		expect(readModelNetworks(path)).toEqual(saved);
		expect(loadModelNetworks(path).default).toEqual({ networkId: "network-b", modelId: "vendor/model" });
		expect(JSON.stringify(saved)).not.toContain("fake-network-secret");
		for (const selection of [
			{ networkId: "network-b", modelId: "absent/model" },
			{ networkId: "absent", modelId: "vendor/model" },
		]) {
			const error = await saveModelNetworks(path, { ...saved, networks, default: selection }).catch(
				(error: unknown) => error,
			);
			expect(error).toMatchObject({ status: 400 });
		}
		saved = await saveModelNetworks(path, {
			version: saved.version,
			rootId: saved.rootId,
			revision: saved.revision,
			networks,
		});
		expect(saved.default).toBeUndefined();
		expect(JSON.parse(readFileSync(modelNetworksPath(path), "utf8")).default).toBeUndefined();
		writeFileSync(
			modelNetworksPath(path),
			JSON.stringify({
				version: 1,
				revision: "00000000-0000-0000-0000-000000000000",
				networks,
				default: { networkId: "absent", modelId: "vendor/model" },
			}),
		);
		expect(() => readModelNetworks(path)).toThrow("storage is invalid or unreadable");
	});
	it("serializes competing saves and refuses stale revisions without lost updates", async () => {
		const path = root();
		const current = readModelNetworks(path);
		const results = await Promise.allSettled([
			saveModelNetworks(path, { ...current, networks: [network()] }),
			saveModelNetworks(path, { ...current, networks: [network("network-b")] }),
		]);
		expect(results.filter(({ status }) => status === "fulfilled")).toHaveLength(1);
		expect(results.find(({ status }) => status === "rejected")).toMatchObject({ reason: { status: 409 } });
		const bytes = readFileSync(modelNetworksPath(path), "utf8");
		await expect(saveModelNetworks(path, { ...current, networks: [] })).rejects.toMatchObject({ status: 409 });
		expect(readFileSync(modelNetworksPath(path), "utf8")).toBe(bytes);
	});
	it("rejects malformed wire data, endpoints, auth, duplicate identities, and model limits without leaking input", async () => {
		const path = root();
		const current = readModelNetworks(path);
		const base = network();
		const badNetworks = [
			{ ...base, extra: "fake-secret-in-error" },
			{ ...base, id: "../escape" },
			{ ...base, api: "unsupported-protocol" },
			{ ...base, name: "   " },
			...[
				"file:///tmp",
				"https://user:fake-secret-in-error@example.test",
				"https://example.test/?key=fake-secret-in-error",
				"https://example.test/#fake-secret-in-error",
				"https://example.test/\n",
			].map((baseUrl) => ({ ...base, baseUrl })),
			{ ...base, auth: { kind: "api-key", secret: "" } },
			{ ...base, auth: { kind: "header", name: "Host", secret: "fake-secret-in-error" } },
			{ ...base, auth: { kind: "header", name: "X-Key\r\n", secret: "fake-secret-in-error" } },
			{ ...base, auth: { kind: "env", variable: "!command" } },
			{ ...base, baseUrl: "https://example.test", auth: { kind: "none" } },
			{
				...base,
				api: "google-generative-ai",
				auth: { kind: "header", name: "Authorization", secret: "fake-secret-in-error" },
			},
			{ ...base, models: [] },
			{ ...base, models: [...base.models, ...base.models] },
			{ ...base, models: [{ ...base.models[0], maxTokens: 8193 }] },
			{ ...base, models: [{ ...base.models[0], contextWindow: 1.1 }] },
			{ ...base, models: [{ ...base.models[0], id: " padded " }] },
		];
		for (const invalid of badNetworks) {
			const error = await saveModelNetworks(path, { ...current, networks: [invalid] }).catch(
				(error: unknown) => error,
			);
			expect(error).toMatchObject({ status: 400 });
			expect(String(error)).not.toContain("fake-secret-in-error");
		}
		for (const input of [
			null,
			{ ...current, version: 2 },
			{ ...current, rootId: "wrong" },
			{ ...current, networks: [base, base] },
		])
			await expect(saveModelNetworks(path, input)).rejects.toMatchObject({ status: 400 });
		expect(readModelNetworks(path)).toEqual(current);
	});
	it("reports locked or corrupt storage and never overwrites corrupt files", async () => {
		const path = root();
		const input = { ...readModelNetworks(path), networks: [network()] };
		mkdirSync(`${modelNetworksPath(path)}.lock`);
		await expect(saveModelNetworks(path, input)).rejects.toMatchObject({ status: 500 });
		rmSync(`${modelNetworksPath(path)}.lock`, { recursive: true });
		for (const bytes of [
			"not json fake-sensitive",
			'{"version":2,"networks":[]}',
			JSON.stringify({ version: 1, revision: "initial", networks: [{ ...network(), auth: { kind: "api-key" } }] }),
		]) {
			writeFileSync(modelNetworksPath(path), bytes);
			expect(() => readModelNetworks(path)).toThrow("storage is invalid or unreadable");
			await expect(saveModelNetworks(path, input)).rejects.toMatchObject({ status: 500 });
			expect(readFileSync(modelNetworksPath(path), "utf8")).toBe(bytes);
		}
	});
	it("preserves the old file on replacement failure and rejects a changed read-back", async () => {
		const path = root();
		const saved = await saveModelNetworks(path, { ...readModelNetworks(path), networks: [network()] });
		const before = readFileSync(modelNetworksPath(path), "utf8");
		vi.mocked(files.renameSync).mockImplementationOnce(() => {
			throw new Error("fake-sensitive-storage-detail");
		});
		const failed = await saveModelNetworks(path, { ...saved, networks: [] }).catch((error: unknown) => error);
		expect(failed).toMatchObject({ status: 500 });
		expect(String(failed)).not.toContain("fake-sensitive-storage-detail");
		expect(readFileSync(modelNetworksPath(path), "utf8")).toBe(before);
		expect(readdirSync(path).some((name) => name.endsWith(".tmp"))).toBe(false);
		const replace = vi.mocked(files.renameSync).getMockImplementation()!;
		vi.mocked(files.renameSync).mockImplementationOnce((from, to) => {
			replace(from, to);
			writeFileSync(to, JSON.stringify({ version: 1, revision: saved.revision, networks: [] }));
		});
		await expect(saveModelNetworks(path, { ...saved, networks: [network()] })).rejects.toMatchObject({ status: 409 });
	});
});
