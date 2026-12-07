// Verify the real custom-tool registration contract with an inert host and synthetic results.
import assert from "node:assert/strict";
import { test } from "node:test";
import { registerWebfetch } from "./index.ts";
import { readWithTransport } from "./reader.ts";

test("registration is inert and exposes only one URL argument; results are untrusted text and metadata", async () => {
	let tool;
	const calls = [];
	const sample = { kind: "evidence", trust: "untrusted", verified: false, sourceOrigin: "https://docs.example.org", mediaType: "text/plain", charset: "utf-8", bytes: 13, body: "example\n\u009b\u202e" };
	registerWebfetch({ registerTool(value) { assert.equal(tool, undefined); tool = value; } }, async (url, signal) => { calls.push([url, signal]); return sample; });
	assert.equal(calls.length, 0);
	assert.equal(tool.name, "harness_webfetch");
	assert.equal(tool.executionMode, "sequential");
	assert.deepEqual(Object.keys(tool.parameters.properties), ["url"]);
	assert.equal(tool.parameters.additionalProperties, false);
	const signal = new AbortController().signal;
	const result = await tool.execute("call", { url: "https://docs.example.org/guide" }, signal);
	assert.deepEqual(calls, [["https://docs.example.org/guide", signal]]);
	assert.deepEqual(JSON.parse(result.content[0].text), sample);
	assert.doesNotMatch(result.content[0].text, /[\u009b\u202e]/);
	assert.deepEqual(result.details, { kind: "evidence", trust: "untrusted", verified: false, sourceOrigin: "https://docs.example.org", bytes: 13 });
});

test("tool preserves safe rejection without exposing the input URL", async () => {
	let tool;
	let networkCalls = 0;
	const transport = { resolve() { networkCalls++; throw new Error("Unexpected resolution"); }, get() { networkCalls++; throw new Error("Unexpected request"); } };
	registerWebfetch({ registerTool(value) { tool = value; } }, (url, signal) => readWithTransport(url, transport, 1000, signal));
	const result = await tool.execute("call", { url: "https://reader:synthetic-secret@docs.example.org/" });
	assert.deepEqual(result.details, { kind: "rejected", reason: "invalid-url" });
	assert.doesNotMatch(JSON.stringify(result), /synthetic-secret/);
	assert.equal(networkCalls, 0);
});
