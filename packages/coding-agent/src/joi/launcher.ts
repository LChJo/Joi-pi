// Joi adds the resident web lifecycle around the complete Pi CLI.
import { homedir } from "node:os";
import { join } from "node:path";
import { applyAgentDirArg } from "../cli/agent-dir-arg.ts";
import { ENV_AGENT_DIR, isJoiAgentSdk, isJoiSdk } from "../config.ts";
import { useJoiAgentBuiltInExtensions, useJoiBuiltInExtensions } from "../extensions/index.ts";
import { main } from "../main.ts";
import { setAgentEdition } from "./edition.ts";
import { runHarnessCli } from "./harness-runtime.ts";
import { canonicalRoot, ensureWeb, inspectWeb, stopWeb, webUrl } from "./service.ts";

/** Start the full native agent, or perform an explicit Joi web lifecycle command. */
export async function runJoi(args: string[]): Promise<void> {
	const parsed = applyAgentDirArg(args);
	if (parsed.kind === "error") throw new Error(parsed.message);
	// This edition uses an independent provisional root; official migration remains a separate decision.
	const root = canonicalRoot(
		process.env[ENV_AGENT_DIR] ?? process.env.JOI_CODING_AGENT_DIR ?? join(homedir(), ".joi", "agent"),
	);
	process.env[ENV_AGENT_DIR] = root;
	if (parsed.args[0] === "harness") {
		process.exitCode = await runHarnessCli(root, parsed.args.slice(1));
		return;
	}
	if (parsed.args[0] === "web") {
		const command = parsed.args[1] ?? "status";
		if (parsed.args.length > 2 || !["status", "start", "stop"].includes(command)) {
			throw new Error("Usage: joi web [status|start|stop] [--agent-dir DIR]");
		}
		if (command === "stop") {
			console.log(JSON.stringify({ stopped: await stopWeb(root) }));
		} else {
			const descriptor = command === "start" ? await ensureWeb(root) : await inspectWeb(root);
			// The explicit lifecycle command is the only stdout surface that returns a browser bootstrap capability.
			console.log(
				JSON.stringify(
					descriptor
						? {
								available: true,
								url: webUrl(descriptor),
								instanceId: descriptor.instanceId,
								rootId: descriptor.rootId,
							}
						: { available: false },
				),
			);
		}
		return;
	}
	setAgentEdition("joi");
	if (isJoiAgentSdk) useJoiAgentBuiltInExtensions();
	else useJoiBuiltInExtensions();
	try {
		const descriptor = await ensureWeb(root);
		// SDK subprocess stderr can enter the host transcript. Never send a web capability there.
		if (!isJoiSdk) console.error(`Joi web: ${webUrl(descriptor)}`);
	} catch (error) {
		console.error(`Joi web unavailable: ${error instanceof Error ? error.message : String(error)}. Agent continues.`);
	}
	await main(parsed.args);
}
