// Type-check and run this file outside the repository against the installed tarballs.
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { Agent } from "@joi-pi/pi-agent-core";
import { PI_AI_VERSION, fauxAssistantMessage, isRetryableAssistantError } from "@joi-pi/pi-ai";
import { fauxProvider } from "@joi-pi/pi-ai/providers/faux";
import { createAgentSession, discoverAndLoadExtensions, ModelRuntime, SessionManager, VERSION } from "@joi-pi/pi-coding-agent";

assert.equal(PI_AI_VERSION, process.argv[2]);
assert.equal(VERSION, PI_AI_VERSION);
assert(isRetryableAssistantError(fauxAssistantMessage("", {
	stopReason: "error",
	errorMessage: "The upstream model response was interrupted.",
})));

const modelRuntime = await ModelRuntime.create({ modelsPath: null, refreshOnCreate: false });
assert.equal(modelRuntime.getProvider("google-ai-ultra"), undefined);
const faux = fauxProvider();
modelRuntime.registerNativeProvider(faux.provider);
faux.setResponses([fauxAssistantMessage("sdk-ok")]);
const { session, extensionsResult } = await createAgentSession({
	modelRuntime,
	model: faux.getModel(),
	sessionManager: SessionManager.inMemory(),
	noTools: "all",
});
try {
	assert.deepEqual(extensionsResult.errors, []);
	const agent: Agent = session.agent;
	assert.equal(agent.constructor, Agent);
	assert.equal(agent.abortToolCall("missing"), false);
	await session.prompt("test");
	assert.equal(faux.state.callCount, 1);
	assert.equal(session.getLastAssistantText(), "sdk-ok");
} finally {
	session.dispose();
}

writeFileSync("extension.ts", [
	'import assert from "node:assert/strict";',
	'import { Agent } from "@joi-pi/pi-agent-core";',
	'import { Agent as PiAgent } from "@earendil-works/pi-agent-core";',
	'import { VERSION } from "@joi-pi/pi-coding-agent";',
	'import { PI_AI_VERSION } from "@earendil-works/pi-ai";',
	"export default function extension() {",
	"  assert.equal(Agent, PiAgent);",
	"  assert.equal(VERSION, PI_AI_VERSION);",
	"}",
].join("\n"));
const result = await discoverAndLoadExtensions(["./extension.ts"], process.cwd());
assert.deepEqual(result.errors, []);
assert.equal(result.extensions.length, 1);
