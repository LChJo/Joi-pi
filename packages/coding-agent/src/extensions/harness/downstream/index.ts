// Bind Pi sessions to L3 receipts without owning the agent loop or writing L3 storage.
import { randomUUID } from "node:crypto";
import type { ExtensionAPI, ExtensionContext } from "../../../core/extensions/types.ts";
import { type ClientOptions, L3Client } from "../l3-client/index.ts";
import { askUser, askUserParams } from "./ask-user.ts";
import { type Binding, BindingMachine, executionBlock, parseBinding } from "./binding.ts";

/** Install the default Harness using an explicit independent L3 runtime and data root. */
export default function harnessExtension(pi: ExtensionAPI): void {
	installHarness(pi, (ctx) => {
		const nodeExecutable = process.env.HARNESS_PI_NODE;
		const cliPath = process.env.HARNESS_PI_CLI;
		const dataRoot = process.env.HARNESS_PI_DATA_ROOT;
		if (!nodeExecutable || !cliPath || !dataRoot) return undefined;
		const env: NodeJS.ProcessEnv = {};
		// Only OS paths/config roots cross into L3; provider credentials never do.
		for (const key of [
			"PATH",
			"SystemRoot",
			"SYSTEMROOT",
			"COMSPEC",
			"PATHEXT",
			"WINDIR",
			"HOME",
			"USERPROFILE",
			"APPDATA",
			"LOCALAPPDATA",
			"TEMP",
			"TMP",
			"TMPDIR",
			"XDG_CONFIG_HOME",
			"XDG_CACHE_HOME",
			"XDG_DATA_HOME",
			"HARNESS_SKILLS_ROOT",
		])
			env[key] = process.env[key];
		return { nodeExecutable, cliPath, dataRoot, cwd: ctx.cwd, env, timeoutMs: 30000 };
	});
}

/** Connect lifecycle/input hooks to a serial binding owner; options must name an isolated or intentional L3 root. */
export function installHarness(pi: ExtensionAPI, options: (ctx: ExtensionContext) => ClientOptions | undefined): void {
	const machine = new BindingMachine();
	pi.registerTool({
		name: "harness_ask_user",
		label: "Harness ask user",
		description:
			"Ask for explicit consent or an unresolved choice using confirm/select/input. Missing answers never authorize execution. Requires TUI; other modes return a user-confirmation-required error.",
		parameters: askUserParams,
		// Dialog answers must settle before another tool from the same turn runs.
		executionMode: "sequential",
		async execute(_id, params, signal, _onUpdate, ctx) {
			const result = await askUser(params, signal, ctx);
			if (result.kind === "waiting") {
				await machine.enqueue(async () => {
					if (machine.phase === "ended" || machine.phase === "paused" || machine.phase === "failed")
						machine.move("unbound");
					if (machine.phase !== "waiting") machine.move("waiting");
				});
			}
			return { content: [{ type: "text", text: JSON.stringify(result) }], details: result };
		},
	});
	const reset = () => {
		machine.binding = undefined;
		machine.phase = "unbound";
	};
	pi.on("session_start", (_event, ctx) =>
		machine.enqueue(async () => {
			reset();
			if (ctx.mode === "tui") ctx.ui.setStatus("harness", "Harness: not bound");
		}),
	);
	pi.on("input", (event, ctx) =>
		machine.enqueue(async () => {
			try {
				const config = options(ctx);
				if (!config)
					throw new Error("Configure HARNESS_PI_NODE, HARNESS_PI_CLI and HARNESS_PI_DATA_ROOT to repair binding");
				if (machine.binding?.piSessionId === ctx.sessionManager.getSessionId() && machine.phase === "catalog")
					return;
				reset();
				const client = new L3Client(config);
				const entries = ctx.sessionManager.getBranch();
				const stored = entries.findLast(
					(e) => e.type === "custom" && (e.customType === "harness.binding" || e.customType === "harness.request"),
				);
				if (stored?.type === "custom" && stored.customType === "harness.request")
					throw new Error("Unresolved L3 start intent; reconcile request status before explicit repair");
				let binding: Binding;
				if (stored?.type === "custom") {
					binding = parseBinding(stored.data);
					if (binding.piSessionId !== ctx.sessionManager.getSessionId())
						throw new Error("Binding belongs to another Pi session; explicit rebind required");
					const status = await client.requestStatus(binding.requestId);
					if (status.kind !== "response" || !status.envelope.ok)
						throw new Error("L3 receipt unavailable; reconcile before retry");
					const result = status.envelope.data.result;
					// Request-status JSON is an external wire boundary.
					if (!result || typeof result !== "object" || !("state" in result) || result.state !== "completed")
						throw new Error("L3 receipt pending or unknown; do not create another task");
					const receipt = await client.handoff(binding.taskId);
					if (receipt.kind !== "response" || !receipt.envelope.ok)
						throw new Error("L3 task unavailable; explicit repair required");
					assertTarget(receipt.envelope.target, binding.worktreeId);
					binding = { ...binding, stateVersion: binding.stateVersion + 1 };
				} else {
					const requestId = randomUUID();
					// Persist intent before dispatch so a lost response cannot cause a second start on restart.
					pi.appendEntry("harness.request", { schemaVersion: 1, requestId, operation: "task start" });
					const response = await client.start(event.text, requestId);
					if (response.kind !== "response" || !response.envelope.ok)
						throw new Error(`L3 start unresolved (${requestId}); reconcile request status before retry`);
					const data = response.envelope.data;
					const target = response.envelope.target;
					// Start receipt is an external wire boundary, not a Pi-authored binding.
					if (
						!target ||
						typeof target !== "object" ||
						!("worktreeId" in target) ||
						typeof target.worktreeId !== "string" ||
						typeof data.taskId !== "string" ||
						data.kind !== "task-entry"
					)
						throw new Error("Invalid L3 task receipt");
					binding = {
						schemaVersion: 1 as const,
						piSessionId: ctx.sessionManager.getSessionId(),
						branchLeafId: ctx.sessionManager.getLeafId(),
						worktreeId: target.worktreeId,
						taskId: data.taskId,
						batchId: null,
						archiveHash: null,
						stateVersion: 1,
						requestId,
					};
				}
				machine.binding = binding;
				machine.move("catalog");
				pi.appendEntry("harness.binding", binding);
			} catch (error) {
				machine.binding = undefined;
				if (machine.phase !== "waiting") machine.move("waiting");
				ctx.ui.notify(`Harness waiting: ${error instanceof Error ? error.message : String(error)}`, "warning");
			}
		}),
	);
	pi.on("tool_call", (event) => {
		// Asking must remain possible before binding/read, but never grants execution permission.
		if (event.toolName === "harness_ask_user") return;
		return machine.enqueue(async () => executionBlock(machine));
	});
	const pause = () =>
		machine.enqueue(async () => {
			if (machine.phase !== "paused" && machine.phase !== "ended") machine.move("paused");
		});
	pi.on("session_before_switch", pause);
	pi.on("session_before_fork", pause);
	pi.on("session_before_compact", pause);
	pi.on("session_before_tree", pause);
	pi.on("session_shutdown", (_event, ctx) =>
		machine.enqueue(async () => {
			reset();
			if (ctx.mode === "tui") ctx.ui.setStatus("harness", undefined);
		}),
	);
}

function assertTarget(target: unknown, worktreeId: string): void {
	// L3 wire input must identify the worktree resolved by the current CLI cwd.
	if (!target || typeof target !== "object" || !("worktreeId" in target) || target.worktreeId !== worktreeId)
		throw new Error("L3 worktree mismatch; repair binding");
}
