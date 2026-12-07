// Lock local snapshot/auth semantics using real ModelRuntime and pinned catalog models.
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { test } from "node:test";
import { InMemoryCredentialStore, type CredentialStore } from "@earendil-works/pi-ai";
import { ModelRegistry } from "../../packages/coding-agent/src/core/model-registry.ts";
import { ModelRuntime } from "../../packages/coding-agent/src/core/model-runtime.ts";

let fetchAttempts = 0;
globalThis.fetch = async () => {
	fetchAttempts++;
	throw new Error("B09 forbids network");
};

test("B09 snapshot authentication contract", async (t) => {
	const cases: object[] = [];
	const base = new InMemoryCredentialStore();
	let failReads = false;
	const credentials: CredentialStore = {
		read: (id, options) => {
			if (failReads) return Promise.reject(new Error("injected store unavailable"));
			return base.read(id, options);
		},
		list: (options) => base.list(options),
		modify: (id, fn, options) => base.modify(id, fn, options),
		delete: (id, options) => base.delete(id, options),
	};
	const runtime = await ModelRuntime.create({ credentials, modelsPath: null, refreshOnCreate: false, allowModelNetwork: false });
	const registry = new ModelRegistry(runtime);
	const count = (id: string) => runtime.getAvailableSnapshot().filter((model) => model.provider === id).length;
	const total = runtime.getModels("anthropic").length;
	assert.ok(total > 1);
	assert.ok(runtime.getModels("openai").length > 0);
	const record = async (id: string, input: string, expected: string) => {
		cases.push({ id, input, expected, actual: {
			anthropic: count("anthropic"), openai: count("openai"),
			status: runtime.getProviderAuthStatus("anthropic"),
			check: await runtime.checkAuth("anthropic") ?? null,
			oauth: runtime.isUsingOAuth("anthropic"), credentials: await runtime.listCredentials(),
		}, passed: true });
	};
	await t.test("no credentials filters both providers", async () => {
		await runtime.getAvailable();
		assert.equal(count("anthropic"), 0);
		assert.equal(count("openai"), 0);
		assert.deepEqual(runtime.getProviderAuthStatus("anthropic"), { configured: false });
		await record("C01", "empty memory store; empty provider environment", "anthropic/openai absent; configured=false");
	});
	await t.test("syntactically configured fake key is available without remote validation", async () => {
		await base.modify("anthropic", async () => ({ type: "api_key", key: "b09-invalid-key" }));
		await runtime.getAvailable();
		assert.equal(count("anthropic"), total);
		assert.equal(count("openai"), 0);
		assert.deepEqual(runtime.getProviderAuthStatus("anthropic"), { configured: true, source: "stored" });
		assert.equal(registry.getAvailable().filter((m) => m.provider === "anthropic").length, total);
		await record("C02", "stored fake invalid API key for anthropic only", "all anthropic chat models included; openai excluded; stored=true");
	});
	await t.test("expired OAuth remains available in local check", async () => {
		await base.modify("anthropic", async () => ({ type: "oauth", access: "b09-expired", refresh: "b09-refresh", expires: 1 }));
		await runtime.getAvailable();
		assert.equal(count("anthropic"), total);
		assert.equal(runtime.isUsingOAuth("anthropic"), true);
		await record("C03", "OAuth expires=1; getAvailable only (no request/refresh)", "included; stored=true; oauth=true despite expiration");
	});
	await t.test("unexpired mock OAuth has the same local status", async () => {
		await base.modify("anthropic", async () => ({ type: "oauth", access: "b09-valid-mock", refresh: "b09-refresh", expires: Number.MAX_SAFE_INTEGER }));
		await runtime.getAvailable();
		assert.equal(count("anthropic"), total);
		assert.equal(runtime.isUsingOAuth("anthropic"), true);
		await record("C04", "unexpired fake OAuth (not server validated)", "same included/status as expired OAuth");
	});
	await t.test("environment source is not stored credential", async () => {
		await base.delete("anthropic");
		process.env.ANTHROPIC_API_KEY = "b09-environment-key";
		await runtime.getAvailable();
		assert.equal(count("anthropic"), total);
		assert.deepEqual(runtime.getProviderAuthStatus("anthropic"), { configured: true, source: "environment", label: "ANTHROPIC_API_KEY" });
		assert.deepEqual(await runtime.listCredentials(), []);
		await record("C05", "fake ANTHROPIC_API_KEY only", "included; environment source; empty listCredentials");
		delete process.env.ANTHROPIC_API_KEY;
	});
	await t.test("scoped getAvailable does not update synchronous snapshot", async () => {
		assert.equal((await runtime.getAvailable("anthropic")).length, 0);
		assert.equal(count("anthropic"), total);
		cases.push({ id: "C06", input: "remove fake env; scoped getAvailable(anthropic)", expected: "scoped=0; snapshot retains prior models", actual: { scoped: 0, snapshot: count("anthropic") }, passed: true });
	});
	await t.test("availability failure preserves old snapshot and reports error", async () => {
		const previous = runtime.getAvailableSnapshot();
		failReads = true;
		await assert.rejects(runtime.getAvailable(), /Credential store read failed/);
		assert.equal(runtime.getAvailableSnapshot(), previous);
		assert.match(runtime.getError() ?? "", /Availability refresh/);
		cases.push({ id: "C07", input: "injected store read rejection", expected: "reject; old snapshot retained; getError reports refresh failure", actual: { retained: true, error: "Availability refresh: Credential store read failed" }, passed: true });
		failReads = false;
		await runtime.getAvailable();
		assert.equal(count("anthropic"), 0);
		assert.equal(runtime.getError(), undefined);
	});
	await t.test("runtime key synchronizes locally and removal clears it", async () => {
		await runtime.setRuntimeApiKey("anthropic", "b09-runtime-key");
		assert.equal(count("anthropic"), total);
		assert.deepEqual(runtime.getProviderAuthStatus("anthropic"), { configured: true, source: "runtime" });
		await record("C08", "setRuntimeApiKey fake key", "included; runtime source");
		await runtime.removeRuntimeApiKey("anthropic");
		assert.equal(count("anthropic"), 0);
	});
	await t.test("provider-owned filtering can narrow an authenticated catalog", async () => {
		const provider = runtime.getProvider("anthropic");
		assert.ok(provider);
		runtime.registerNativeProvider({ ...provider, filterModels: (models) => models.slice(0, 1) });
		await runtime.setRuntimeApiKey("anthropic", "b09-runtime-key");
		await runtime.getAvailable();
		assert.equal(count("anthropic"), 1);
		assert.equal(runtime.getModels("anthropic").length, total);
		await record("C09", "real provider/catalog + mock filterModels slice(0,1)", "one available; full catalog unchanged");
	});
	await t.test("keyless local provider may be configured without stored credentials", async () => {
		const provider = runtime.getProvider("anthropic");
		assert.ok(provider);
		runtime.registerNativeProvider({ ...provider, auth: { apiKey: { name: "mock keyless", resolve: async () => ({ auth: {}, source: "mock keyless" }) } } });
		await runtime.removeRuntimeApiKey("anthropic");
		await runtime.getAvailable();
		assert.equal(count("anthropic"), 1);
		assert.deepEqual(await runtime.listCredentials(), []);
		assert.deepEqual(runtime.getProviderAuthStatus("anthropic"), { configured: true, source: "environment", label: "mock keyless" });
		await record("C10", "mock keyless auth resolver with real filtered catalog", "included without credentials; upstream source classified environment");
	});
	await t.test("credentials are provider-scoped in a fresh runtime", async () => {
		await base.modify("openai", async () => ({ type: "api_key", key: "b09-openai-key" }));
		const other = await ModelRuntime.create({ credentials: base, modelsPath: null, refreshOnCreate: false });
		await other.getAvailable();
		const available = other.getAvailableSnapshot();
		assert.equal(available.filter((model) => model.provider === "anthropic").length, 0);
		assert.equal(available.filter((model) => model.provider === "openai").length, other.getModels("openai").length);
		cases.push({ id: "C11", input: "fresh runtime; stored fake OpenAI key only", expected: "OpenAI included; Anthropic excluded", actual: { openai: other.getModels("openai").length, anthropic: 0, status: other.getProviderAuthStatus("openai") }, passed: true });
	});
	await t.test("expired mock OAuth can fail request resolution while remaining locally available", async () => {
		const provider = runtime.getProvider("openai");
		assert.ok(provider);
		let refreshCalls = 0;
		runtime.registerNativeProvider({ ...provider, auth: { oauth: {
			name: "mock expired OAuth",
			login: async () => { throw new Error("login forbidden"); },
			refresh: async () => { refreshCalls++; throw new Error("mock invalid_grant"); },
			toAuth: async () => ({ apiKey: "b09-mock-access" }),
		} } });
		await base.modify("openai", async () => ({ type: "oauth", access: "b09-expired", refresh: "b09-revoked", expires: 1 }));
		// Registration starts a background refresh; settle a newer pass before reading the snapshot.
		await runtime.refresh({ allowNetwork: false });
		await runtime.getAvailable();
		assert.equal(count("openai"), runtime.getModels("openai").length);
		await assert.rejects(runtime.getAuth("openai"));
		assert.ok(refreshCalls > 0);
		assert.equal(runtime.getProviderAuthStatus("openai").configured, true);
		cases.push({ id: "C12", input: "real OpenAI catalog + mock OAuth refresh throws invalid_grant", expected: "snapshot includes models; getAuth rejects; status remains configured", actual: { openai: count("openai"), configured: true, requestAuthRejected: true, mockRefreshCalled: true }, passed: true });
		await runtime.settleCredentialWrites();
	});
	assert.equal(fetchAttempts, 0);
	writeFileSync(new URL("../../docs/downstream/b09-evidence/cases.json", import.meta.url), JSON.stringify({ catalogCounts: { anthropic: total, openai: runtime.getModels("openai").length }, fetchAttempts, cases }, null, 2) + "\n");
});
