// Public entry for the independently packaged Joi SDK. Importing it starts no services.
import { getAgentDir } from "../config.ts";
import type { ExtensionBindings } from "../core/agent-session.ts";
import {
	type AgentSessionServices,
	type CreateAgentSessionFromServicesOptions,
	type CreateAgentSessionOptions,
	type CreateAgentSessionResult,
	type CreateAgentSessionServicesOptions,
	createAgentSessionServices as createPiServices,
	createAgentSession as createPiSession,
	createAgentSessionFromServices as createPiSessionFromServices,
} from "../core/sdk.ts";
import { createJoiBuiltInExtensions } from "../extensions/index.ts";
import { resolvePath } from "../utils/paths.ts";
import { setAgentEdition } from "./edition.ts";
import { canonicalRoot, ensureWeb, inspectWeb, stopWeb, webUrl } from "./service.ts";

export * from "../index.ts";
export { invokeHarness, runHarnessCli } from "./harness-runtime.ts";

/** Create a Joi session and start its extensions with the host's optional UI bindings. */
export async function createAgentSession(
	options: CreateAgentSessionOptions & { extensionBindings?: ExtensionBindings } = {},
): Promise<CreateAgentSessionResult> {
	const { extensionBindings, ...sessionOptions } = options;
	if (options.resourceLoader) {
		// Hosts supplying a loaded resource set own discovery and extension startup.
		setAgentEdition("joi");
		const result = await createPiSession(sessionOptions);
		return extensionBindings ? startExtensions(result, extensionBindings) : result;
	}
	const { cwd, agentDir, settingsManager, modelRuntime, resourceLoader } = await createAgentSessionServices({
		cwd: options.cwd ?? options.sessionManager?.getCwd() ?? process.cwd(),
		agentDir: options.agentDir,
		settingsManager: options.settingsManager,
		modelRuntime: options.modelRuntime,
	});
	return startExtensions(
		await createPiSession({ ...sessionOptions, cwd, agentDir, settingsManager, modelRuntime, resourceLoader }),
		extensionBindings,
	);
}

/** Load Joi's model networks, native workflows and the host's extra extensions together. */
export async function createAgentSessionServices(
	options: CreateAgentSessionServicesOptions,
): Promise<AgentSessionServices> {
	setAgentEdition("joi");
	const agentDir = resolvePath(options.agentDir ?? getAgentDir());
	const services = await createPiServices({
		...options,
		agentDir,
		resourceLoaderOptions: {
			...options.resourceLoaderOptions,
			extensionFactories: [
				...createJoiBuiltInExtensions(agentDir),
				...(options.resourceLoaderOptions?.extensionFactories ?? []),
			],
		},
	});
	try {
		await ensureWeb(canonicalRoot(agentDir));
	} catch (error) {
		services.diagnostics.push({ type: "warning", message: `Joi web unavailable: ${String(error)}` });
	}
	return services;
}

/** Start extensions for hosts resolving the model and session separately. */
export async function createAgentSessionFromServices(
	options: CreateAgentSessionFromServicesOptions & { extensionBindings?: ExtensionBindings },
): Promise<CreateAgentSessionResult> {
	return startExtensions(await createPiSessionFromServices(options), options.extensionBindings);
}

async function startExtensions(
	result: CreateAgentSessionResult,
	bindings: ExtensionBindings = {},
): Promise<CreateAgentSessionResult> {
	try {
		await result.session.bindExtensions(bindings);
		return result;
	} catch (error) {
		result.session.dispose();
		throw error;
	}
}

/** Return the private local configuration link only to the requesting host. */
export async function getJoiWebUrl(agentDir = getAgentDir()): Promise<string | undefined> {
	const descriptor = await inspectWeb(canonicalRoot(resolvePath(agentDir)));
	return descriptor ? webUrl(descriptor) : undefined;
}

/** Stop the SDK configuration service shared by sessions using this profile. */
export async function stopJoiWeb(agentDir = getAgentDir()): Promise<boolean> {
	return stopWeb(canonicalRoot(resolvePath(agentDir)));
}
