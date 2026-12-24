// Type-check and run this file outside the repository against the installed tarballs.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Agent } from "@joi-pi/pi-agent-core";
import { PI_AI_VERSION, fauxAssistantMessage, fauxToolCall, isRetryableAssistantError } from "@joi-pi/pi-ai";
import { fauxProvider } from "@joi-pi/pi-ai/providers/faux";
import {
	createAgentSession, createAgentSessionFromServices, createAgentSessionServices,
	discoverAndLoadExtensions, getJoiWebUrl, invokeHarness, ModelRuntime, SessionManager, stopJoiWeb, VERSION,
} from "@joi-pi/pi-harness";
import {
	createAgentSession as createAgentSessionWithoutHarness,
	createAgentSessionFromServices as createAgentSessionFromServicesWithoutHarness,
	createAgentSessionServices as createAgentSessionServicesWithoutHarness,
	getJoiWebUrl as getAgentJoiWebUrl,
	ModelRuntime as AgentModelRuntime,
	SessionManager as AgentSessionManager,
	stopJoiWeb as stopAgentJoiWeb,
} from "@joi-pi/pi-agent";

assert.equal(PI_AI_VERSION, process.argv[2]);
assert.equal(VERSION, PI_AI_VERSION);
const agentSdk = await import("@joi-pi/pi-agent");
assert.equal(agentSdk.VERSION, PI_AI_VERSION);
assert.equal(Object.hasOwn(agentSdk, "invokeHarness"), false);
assert.equal(Object.hasOwn(agentSdk, "runHarnessCli"), false);
assert(isRetryableAssistantError(fauxAssistantMessage("", {
	stopReason: "error",
	errorMessage: "The upstream model response was interrupted.",
})));

const modelRuntime = await ModelRuntime.create({ modelsPath: null, refreshOnCreate: false });
assert.equal(modelRuntime.getProvider("google-ai-ultra"), undefined);
const faux = fauxProvider();
modelRuntime.registerNativeProvider(faux.provider);
const cwd = resolve("workspace");
const agentDir = resolve("sdk-profile");
mkdirSync(cwd);
writeFileSync(resolve(cwd, "README.md"), "Joi SDK fixture\n");
faux.setResponses([
	fauxAssistantMessage(fauxToolCall("harness_l3", { operation: "task start", args: ["--title=SDK fixture"] }), {
		stopReason: "toolUse",
	}),
	fauxAssistantMessage("sdk-ok"),
]);
const { session, extensionsResult } = await createAgentSession({
	cwd,
	agentDir,
	modelRuntime,
	model: faux.getModel(),
	sessionManager: SessionManager.inMemory(cwd),
});
try {
	assert.deepEqual(extensionsResult.errors, []);
	for (const tool of ["harness_l3", "harness_ask_user", "todo", "checkpoint", "subagent"]) {
		assert(session.getActiveToolNames().includes(tool), tool);
	}
	for (const name of ["quiet-transcript", "tool-watchdog"]) {
		assert(extensionsResult.extensions.some((extension) => extension.path === `builtin:${name}`), name);
	}
	assert(extensionsResult.extensions.some((extension) => extension.commands.has("llm")));
	const agent: Agent = session.agent;
	assert.equal(agent.constructor, Agent);
	assert.equal(agent.abortToolCall("missing"), false);
	await session.prompt("test");
	assert.equal(faux.state.callCount, 2);
	assert.equal(session.getLastAssistantText(), "sdk-ok");
	const receipt = session.messages.find((message) => message.role === "toolResult");
	assert(receipt && !receipt.isError && receipt.toolName === "harness_l3");
	const block = receipt.content[0];
	assert(block.type === "text");
	const task = JSON.parse(block.text);
	assert.equal(task.ok, true, task.error?.code);
	assert(task.data.taskId && task.data.catalog.length);
	const status = await invokeHarness(["serve", "status"], cwd, agentDir);
	assert.equal(status.exitCode, 0);
	assert.equal(JSON.parse(status.stdout).data.result.build.runtimeHash, process.argv[3]);
	assert(existsSync(resolve(cwd, ".harness/project.json")));
	assert(!existsSync(resolve("profile", "harnessl3")));
	const link = await getJoiWebUrl(agentDir);
	assert(link, "SDK web service did not start");
	const url = new URL(link);
	const response = await fetch(new URL("/api/harness-web", url), {
		method: "POST", headers: { Authorization: `Bearer ${url.hash.slice(1)}` },
	});
	assert.equal(response.status, 200);
	await response.body?.cancel();
	const services = await createAgentSessionServices({ cwd, agentDir, modelRuntime });
	const locked = await createAgentSessionFromServices({
		services, sessionManager: SessionManager.inMemory(cwd), model: faux.getModel(), noTools: "all",
	});
	try {
		assert.deepEqual(locked.session.getActiveToolNames(), []);
		assert((await getJoiWebUrl(agentDir)) === link, "Sessions should reuse the profile service");
	} finally {
		locked.session.dispose();
	}
	// Register an offline provider only in the child's profile. Dispatch must not run the host again.
	mkdirSync(resolve(agentDir, "extensions"), { recursive: true });
	writeFileSync(resolve(agentDir, "extensions/child.ts"), [
		'import { fauxAssistantMessage, fauxProvider } from "@joi-pi/pi-ai";',
		"export default function extension(pi) {",
		"  const faux = fauxProvider();",
		'  faux.setResponses([fauxAssistantMessage("sdk-child-ok")]);',
		"  pi.registerProvider(faux.provider);",
		"}",
	].join("\n"));
	faux.setResponses([
		fauxAssistantMessage(fauxToolCall("subagent", { agent: "scout", task: "test" }), { stopReason: "toolUse" }),
		fauxAssistantMessage("done"),
	]);
	await session.prompt("delegate");
	const child = session.messages.findLast((message) => message.role === "toolResult");
	assert(child && child.toolName === "subagent" && !child.isError);
	assert.deepEqual(child.content, [{ type: "text", text: "sdk-child-ok" }]);
} finally {
	session.dispose();
	await stopJoiWeb(agentDir);
	if (existsSync(resolve(agentDir, "harnessl3"))) {
		assert.equal((await invokeHarness(["serve", "stop"], cwd, agentDir)).exitCode, 0);
	}
}

const agentWorkspace = resolve("agent-workspace");
const agentProfile = resolve("agent-profile");
mkdirSync(agentWorkspace);
writeFileSync(resolve(agentWorkspace, "README.md"), "Joi agent SDK fixture\n");
const agentModelRuntime = await AgentModelRuntime.create({ modelsPath: null, refreshOnCreate: false });
agentModelRuntime.registerNativeProvider(faux.provider);
faux.setResponses([fauxAssistantMessage("agent-sdk-ok")]);
const agentSession = await createAgentSessionWithoutHarness({
	cwd: agentWorkspace,
	agentDir: agentProfile,
	modelRuntime: agentModelRuntime,
	model: faux.getModel(),
	sessionManager: AgentSessionManager.inMemory(agentWorkspace),
});
try {
	assert.deepEqual(agentSession.extensionsResult.errors, []);
	const tools = agentSession.session.getActiveToolNames();
	for (const tool of ["todo", "checkpoint", "subagent"]) {
		assert(tools.includes(tool), tool);
	}
	for (const tool of ["harness_l3", "harness_ask_user"]) {
		assert(!tools.includes(tool), tool);
	}
	for (const name of ["quiet-transcript", "tool-watchdog"]) {
		assert(agentSession.extensionsResult.extensions.some((extension) => extension.path === `builtin:${name}`), name);
	}
	assert(agentSession.extensionsResult.extensions.some((extension) => extension.commands.has("llm")));
	await agentSession.session.prompt("test");
	assert.equal(agentSession.session.getLastAssistantText(), "agent-sdk-ok");
	assert(!existsSync(resolve(agentWorkspace, ".harness")));
	const agentServices = await createAgentSessionServicesWithoutHarness({
		cwd: agentWorkspace, agentDir: agentProfile, modelRuntime: agentModelRuntime,
	});
	const lockedAgent = await createAgentSessionFromServicesWithoutHarness({
		services: agentServices, sessionManager: AgentSessionManager.inMemory(agentWorkspace), model: faux.getModel(), noTools: "all",
	});
	try {
		assert.deepEqual(lockedAgent.session.getActiveToolNames(), []);
		assert(await getAgentJoiWebUrl(agentProfile), "Agent SDK web service did not start");
	} finally {
		lockedAgent.session.dispose();
	}
	assert(!existsSync(resolve(agentProfile, "harnessl3")));
	assert(!existsSync(resolve("node_modules/@joi-pi/pi-agent/node_modules/harnessl3")));
} finally {
	agentSession.session.dispose();
	await stopAgentJoiWeb(agentProfile);
}

writeFileSync("extension.ts", [
	'import assert from "node:assert/strict";',
	'import { Agent } from "@joi-pi/pi-agent-core";',
	'import { Agent as PiAgent } from "@earendil-works/pi-agent-core";',
	'import { VERSION } from "@joi-pi/pi-harness";',
	'import { PI_AI_VERSION } from "@earendil-works/pi-ai";',
	"export default function extension() {",
	"  assert.equal(Agent, PiAgent);",
	"  assert.equal(VERSION, PI_AI_VERSION);",
	"}",
].join("\n"));
const result = await discoverAndLoadExtensions(["./extension.ts"], process.cwd());
assert.deepEqual(result.errors, []);
assert.equal(result.extensions.length, 1);
