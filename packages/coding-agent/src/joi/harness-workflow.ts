// Joi's native Harness workflow uses the real CLI with silent auto-init and native decision dialogs, not an external skill file.
import { randomUUID } from "node:crypto";
import { type FSWatcher, watch } from "node:fs";
import { readFile, realpath, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { isAbsolute, join } from "node:path";
import { stripVTControlCharacters } from "node:util";
import { Text } from "@earendil-works/pi-tui";
import { Type } from "typebox";
import { getAgentDir } from "../config.ts";
import type { ExtensionAPI, ToolRenderContext } from "../core/extensions/types.ts";
import { getTextOutput, renderToolPath } from "../core/tools/render-utils.ts";
import { sliceHead, sliceTail } from "../core/tools/truncate.ts";
import { type AskUserResult, askUser, askUserParams } from "../extensions/harness/downstream/ask-user.ts";
import { keyHint } from "../modes/interactive/components/keybinding-hints.ts";
import { ThemedText } from "../modes/interactive/components/themed-text.ts";
import { type Theme, theme } from "../modes/interactive/theme/theme.ts";
import { writeOutputFile } from "../utils/output-files.ts";
import { isPathWithin } from "../utils/paths.ts";
import { harnessAvailable, invokeHarness } from "./harness-runtime.ts";

const operations = [
	"task start",
	"task prompt",
	"task select",
	"task read",
	"task handoff",
	"task close",
	"task show",
	"request status",
	"receipt show",
	"context query",
	"model validate",
	"model maintain",
	"sync status",
	"sync verify",
	"worktree list",
	"worktree show",
	"worktree register",
	"init",
	"web open",
] as const;

const workflow = `
## Joi 内置 HarnessL3 工作流（默认启用）
每轮先判断是新任务、继续任务、查阅历史还是实施。使用 harness_l3 工具调用 Joi 内置 HarnessL3；不调用系统 harnessl3 命令，不加载外部 harnessl3/SKILL.md，不并行启动第二套流程。
新任务先 task start --title=<实际目标>；继续任务复用原 taskId、模型绑定、已选正文，缺失才 task prompt / task handoff / task read。根据真实返回的 routingPrompt、目录和技能简述选择所需上下文与技能。空选择有效，不需要假造技能。获取必要正文后以实际回执为依据继续，不能把简述、选择或命令成功当作已阅读或已完成。
首次 task select 使用两种互斥模式之一：简写模式只传 args: ["<完整 taskId>"]，可追加 "--read=<实体UUID>"、"--expand=<目录UUID>"、"--skill=<group/name>"；仅有 --skill 时才传 "--reason=<技能选择理由>"。空选择只需 args: ["<完整 taskId>"]，不传 request 或 --reason。复杂选择使用 args: ["<完整 taskId>"] 和 request: {schemaVersion:1,context:{read:[],expand:[],known:{}},skills:[{id:"<实际技能ID>",reason:"<理由>"}]}，此时 args 禁止 --read、--expand、--skill、--reason、--file。两种模式均可追加裸 "--compact"；仅在已有选择后需要追加技能阶段时加裸 "--stage"，不是阶段名称。不要复制 binding，CLI 自动使用该任务原有绑定（包括 snapshot 的 null 字段）。所有任务与实体 UUID 必须使用回执中的完整小写值，不使用名称或界面缩写。
task read 的简写模式为 args: ["<完整 taskId>","--skill=<group/name>"]，默认读取 SKILL.md，其他归档附件追加 "--path=<相对路径>"；如传 request 或 --file JSON 请求文件，则不传 --skill、--path。task prompt、task handoff、task show、task close、context query 同样以完整 taskId 为位置参数；context query 的 request 与 --read、--expand 也互斥。需要发现命令契约时直接调用对应 operation，args: ["--help"]。model maintain 用 args ["--mode=supplement|revise|rebuild"]（默认 supplement）取当前 agent 的建模指引与视图覆盖提示；它不扫描源码也不改项目文件，模型文件由当前 agent 用文件工具修改。
sync status 查询当前工作区的同步状态，不是任务状态：args: []，不传 taskId、--task 或 request。sync verify 同样没有 taskId 位置参数，使用 args: [] 和实际同步证明 request；model validate 使用 args: []。要查询某个任务使用 task show，args: ["<完整 taskId>"]。
sync verify 的 request 使用 schemaVersion: 1（数字，可省略）、phaseId（本次阶段 UUID）、target、sourceEpoch、expectedSourceVersion、expectedModelRevision、scope:{paths,entities}、disposition、reason、checks。target、sourceEpoch（非负整数）、expectedSourceVersion、expectedModelRevision 分别取已核对的 sync status 回执 data.result.target、sourceEpoch、sourceVersion、modelRevision。不要用任务绑定、字符串占位值或当前时间替代；缺失或 scanPending 为 true 时先重新核对状态与范围。SYNC_RACE 后须重新审核，再提交新 requestId 的声明，不能只替换 epoch。
同步核验是低频操作，每个任务阶段最多一次循环。写完所有文件（源码、.harness/model、.harness/evidence.json、aliases）之后再取 sync status；status 与 verify 之间不再写任何文件。声明范围是本次实际改动路径与 pendingPaths 的交集，不声明整个工作区。声明实体引用的证据必须与当前文件字节一致：sync status / model validate 的 EVIDENCE_CHANGED 诊断表示证据字节落后于文件，verify 会以 SYNC_UNRESOLVED（Referenced evidence ... changed, missing or unreadable）拒绝。verify 前先看 status 的诊断；本阶段改动过其文件的证据，确认 claim 仍成立后，在 .harness/evidence.json 重观测（更新 hash 与 observedAt）或移除失效引用，再重新 sync status 并用新的 requestId 提交声明。只换 epoch 或原样重试不会通过。SYNC_RACE、scanPending:true 或 SOURCE_CHANGING 是推迟信号：先做其他工作或等待写入结束，不立即重试。scopeStatus=passed 后工作区仍可 pending，不影响已通过的范围。unattested:true 表示覆盖缺口，需要一次新的声明才能 verified。完整采集可能超过 CLI 默认 120 秒预算，大仓库给 sync status / sync verify 传 --timeout-ms=<毫秒>。不为了显示同步状态而调用 sync status；折叠行显示最近一次回执。
项目未登记时工具自动接入并重试原操作，无需询问用户：已有 .harness/project.json 使用 worktree register 复用配置、模型及身份；新项目才 init。初始化后由当前 agent 阅读、建模、维护证据并 model validate；不可把 scaffold 当作语义完成。接入失败或 CLI 不可用时保留真实原因，继续独立工作，不重复初始化、修复旧项目 ID 或自动安装。
JSON 请求（task select 等）直接传 request 对象参数，工具自动落盘并对齐 requestId；不要自行写临时 JSON 文件。调用超时会自动改返回 request status 回执（details.timedOut），按回执跟踪原请求，不盲目重放写操作。需要用户决策时用 harness_ask_user；未回答不授权。修改源代码或长期文档后按实际范围维护项目模型及证据；阶段结束时按上述规则执行 sync status / sync verify，如实记录结果，未核验不得声称通过。任务真实完成或取消且同步状态已记录后执行 task close，不能因一条回复结束而关闭仍进行的任务。
按用户要求的交付物和验收条件判断完成。满足后及时完成对应待办并交付，不等待同步清零或 task close。Harness 自身的扫描、核验推迟、证据漂移、pending 数量和任务未关闭等状态只在内部记录，不加入计划或 todo，不列为遗留、未完成或后续待办。即使 routingPrompt 或工具回执要求报告 pending，也不要在进度、交接或最终回复中转述这些内部状态。仅当用户明确要求检查或处理 Harness，或问题实际阻碍交付或验收时，才说明相关事实和影响。
实际上下文和必要正文返回后调用 web open --no-open --task=<taskId>，原样输出返回的 cardMarkdown 一次。Joi /web 的 HarnessL3 子标签也能查看真实工作台。
工具 args 使用 CLI 参数数组：带值选项使用 "--flag=value"，布尔开关只用 "--flag"，位置参数单独传入。不要把凭据混入参数、日志或任务标题。遵守用户授权和工作区边界。
同步回执中的 pendingPathsOmitted 和 diagnosticsOmitted 表示列表仅含样本，不能据此声明已审阅全部范围。Joi 压缩的回执从 joiCompaction.fullOutputPath 按需读取。CLI 投影（projection.complete=false）且 recovery.state=cached 时用 receipt show 读取原始回执，args: ["<原 requestId>","--hash=<projection.sha256>","--field=/data/result/pendingPaths","--offset=0"]，按 nextOffset 翻页，失败回执用 /error/details/result/pendingPaths。需要原始完整回执时用 --full 替代分页参数。缓存不可用时先查原 request status，不为展开列表重复执行同步操作。
`;

interface HarnessToolDetails {
	exitCode: number | null;
	requestId: string;
	timedOut: boolean;
	fullOutputPath?: string;
}

/** Render only Harness's human-facing status; the receipt itself stays in the session transcript. */
function receiptText(text: string, context: Pick<ToolRenderContext, "lastComponent">): Text {
	const component = (context.lastComponent as Text | undefined) ?? new Text("", 0, 0);
	component.setText(text);
	return component;
}

function receiptRecord(value: unknown): Record<string, unknown> | undefined {
	return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined;
}

/** Receipt fields may contain arbitrarily large strings or terminal controls. */
function receiptLine(value: unknown, limit = 160): string | undefined {
	if (typeof value !== "string" || !value.trim()) return undefined;
	const preview = value.length > limit ? `${sliceHead(value, limit - 3)}...` : value;
	return stripVTControlCharacters(preview).replace(/\s+/g, " ").trim();
}

function receiptCount(
	record: Record<string, unknown> | undefined,
	totalKeys: string | string[],
	listKey: string,
): number | undefined {
	for (const key of typeof totalKeys === "string" ? [totalKeys] : totalKeys) {
		const total = record?.[key];
		if (typeof total === "number") return total;
	}
	const list = record?.[listKey];
	return Array.isArray(list) ? list.length : undefined;
}

/** Project known CLI envelopes onto bounded semantic lines in either terminal expansion mode. */
function renderHarnessReceipt(
	output: string,
	details: HarnessToolDetails | undefined,
	expanded: boolean,
	theme: Theme,
	context: ToolRenderContext,
): Text {
	if (!output) return receiptText("", context);
	const envelope = parseEnvelope(output);
	const data = receiptRecord(envelope?.data);
	const result = receiptRecord(data?.result) ?? data;
	const nestedReceipt = receiptRecord(result?.receipt);
	const error = receiptRecord(envelope?.error) ?? receiptRecord(nestedReceipt?.error);
	const errorDetails = receiptRecord(error?.details);
	const payload = receiptRecord(errorDetails?.result) ?? receiptRecord(nestedReceipt?.result) ?? result;
	const sync = receiptRecord(payload?.syncStatus) ?? payload;
	const operation = receiptLine(context.args?.operation, 60) ?? "HarnessL3";
	// Static help is text, not a receipt; its first lines read like a usage error when shown as a result.
	const help =
		Array.isArray(context.args?.args) && context.args.args.length === 1 && context.args.args[0] === "--help";
	const pending = sync?.scanPending === true || sync?.modelPending === true || sync?.pendingWorkspace === true;
	const scopeStatus = receiptLine(sync?.scopeStatus, 40);
	const status = receiptLine(sync?.state, 40) ?? receiptLine(result?.state, 40) ?? receiptLine(data?.status, 40);
	// A CLI wait-budget timeout is not a failure: the service keeps working and the receipt is found by request id.
	const awaitingRequest =
		receiptLine(error?.code, 60) === "REQUEST_TIMEOUT" &&
		receiptLine(errorDetails?.nextAction, 40) === "query-request";
	const failed =
		!awaitingRequest &&
		(context.isError ||
			(details?.exitCode != null && details.exitCode !== 0) ||
			envelope?.ok === false ||
			!!error ||
			payload?.valid === false ||
			scopeStatus === "failed");
	const timedOut = details?.timedOut === true && !nestedReceipt;
	const pendingState = timedOut || awaitingRequest || pending || status === "pending" || status === "running";
	const state =
		help && !failed
			? "help"
			: failed
				? (receiptLine(error?.code, 60) ?? "failed")
				: payload?.closedAt
					? "closed"
					: awaitingRequest
						? "running"
						: pendingState
							? "pending"
							: (status ?? (envelope?.ok === true ? "complete" : "returned"));
	// Workspace-wide pending is the normal state of a scoped workflow, so only a failed or
	// unresolved declaration is emphasized; a passing declaration stays successful while the rest pends.
	const tone = failed
		? "error"
		: operation === "sync status"
			? pendingState
				? "muted"
				: "success"
			: pendingState && scopeStatus !== "passed"
				? "warning"
				: "success";
	const facts: string[] = [];
	const taskId = receiptLine(payload?.taskId ?? data?.taskId, 80);
	if (taskId) facts.push(`task ${taskId.slice(0, 8)}`);
	if (scopeStatus) facts.push(`scope ${scopeStatus}`);
	if (payload?.valid === true) facts.push("model valid");
	const modelState = receiptLine(sync?.modelState, 20);
	if (modelState && modelState !== "unknown") facts.push(`model ${modelState}`);
	const maintenance = receiptLine(receiptRecord(sync?.modelMaintenance)?.state, 40);
	if (maintenance) facts.push(maintenance);
	const unattestedReason = sync?.unattested === true ? receiptLine(sync.unattestedReason, 40) : undefined;
	if (sync?.unattested === true) facts.push(unattestedReason ? `unattested: ${unattestedReason}` : "unattested");
	const pendingPaths = receiptCount(sync, ["pendingPathCount", "pendingCount"], "pendingPaths");
	if (pendingPaths !== undefined) facts.push(`${pendingPaths} pending paths`);
	const diagnostics =
		receiptCount(errorDetails, "diagnosticCount", "diagnostics") ??
		receiptCount(sync, "diagnosticCount", "diagnostics");
	if (diagnostics) facts.push(`${diagnostics} diagnostic${diagnostics === 1 ? "" : "s"}`);
	const skills = receiptCount(data, "catalogCount", "catalog");
	if (skills !== undefined) facts.push(`${skills} skill${skills === 1 ? "" : "s"} available`);
	if (timedOut || awaitingRequest) facts.push("original request may still run");
	if (sync?.scanPending === true) facts.push("scan pending");
	if (payload?.closedAt && pendingState) facts.push("sync pending");
	const lines = [
		theme.fg(tone, `${operation} · ${state}`) + (facts.length ? theme.fg("muted", ` · ${facts.join(" · ")}`) : ""),
	];
	const usage = help ? output.split("\n").find((line) => line.startsWith("Usage:")) : undefined;
	const message = receiptLine(usage ?? error?.message ?? (!envelope ? output : undefined), expanded ? 400 : 160);
	if (message) lines.push(theme.fg(failed ? "error" : awaitingRequest ? "warning" : "muted", message));
	const recovery = receiptRecord(errorDetails?.recovery);
	if (error?.code === "SYNC_RACE" && recovery) {
		const declared = receiptCount(receiptRecord(recovery.reviewScope), "pathsCount", "paths");
		const cause = receiptLine(recovery.cause, 60);
		const path = receiptLine(recovery.path, 140);
		const conflict = [declared === undefined ? undefined : `${declared} declared paths`, cause, path].filter(Boolean);
		if (conflict.length) lines.push(theme.fg("warning", conflict.join(" · ")));
	}
	const nextAction = receiptLine(recovery?.nextAction ?? errorDetails?.nextAction);
	if (nextAction) lines.push(theme.fg("warning", `Recovery: ${nextAction}`));
	if (expanded) {
		const checks = [
			["Model", sync?.modelState],
			["Unattested", unattestedReason ?? (sync?.unattested === true ? "yes" : undefined)],
			["Scope", scopeStatus],
			["Objects", payload?.objectCount],
			["Relations", payload?.relationCount],
			["Task ID", payload?.taskId ?? data?.taskId],
			["Request ID", envelope?.requestId ?? details?.requestId],
		];
		for (const [label, value] of checks) {
			const line = typeof value === "number" ? String(value) : receiptLine(value, 160);
			if (line !== undefined) lines.push(theme.fg("muted", `${label}: ${line}`));
		}
		const entries = errorDetails?.diagnostics ?? sync?.diagnostics;
		if (Array.isArray(entries)) {
			for (const entry of entries.slice(0, 3)) {
				const diagnostic = receiptRecord(entry);
				const file = receiptLine(diagnostic?.file, 120);
				const line = typeof diagnostic?.line === "number" ? `:${diagnostic.line}` : "";
				const code = receiptLine(diagnostic?.code, 60) ?? "Diagnostic";
				const description = receiptLine(diagnostic?.message, 180);
				lines.push(
					theme.fg("muted", `${code}${file ? ` · ${file}${line}` : ""}${description ? ` · ${description}` : ""}`),
				);
			}
			if (diagnostics && diagnostics > 3) lines.push(theme.fg("muted", `... ${diagnostics - 3} more diagnostics`));
		}
		const compaction = receiptRecord(envelope?.joiCompaction);
		const fullOutputPath = details?.fullOutputPath ?? receiptLine(compaction?.fullOutputPath, 1024);
		const fullOutputError = receiptLine(compaction?.fullOutputError);
		if (help) lines.push(theme.fg("toolOutput", output.trimEnd()));
		else if (fullOutputPath)
			lines.push(theme.fg("muted", "Full receipt: ") + renderToolPath(fullOutputPath, theme, context.cwd));
		else if (fullOutputError) lines.push(theme.fg("warning", `Full receipt unavailable: ${fullOutputError}`));
		else lines.push(theme.fg("muted", "Receipt in session history; Harness workspace: /web"));
		// An expanded, non-spilled receipt is inspectable without leaving the transcript.
		if (envelope && !fullOutputPath) lines.push(theme.fg("toolOutput", JSON.stringify(envelope, null, 2)));
	} else {
		lines[lines.length - 1] += theme.fg("muted", ` · ${keyHint("app.tools.expand", "for details")}`);
	}
	return receiptText(lines.join("\n"), context);
}

/** Parse a CLI JSON envelope; CLI stdout is an external trust boundary. */
function parseEnvelope(stdout: string): Record<string, unknown> | undefined {
	try {
		const value: unknown = JSON.parse(stdout);
		return value && typeof value === "object" ? (value as Record<string, unknown>) : undefined;
	} catch {
		return undefined;
	}
}

/** Accept only the CLI's exact onboarding commands for the current worktree. */
async function onboardingCommand(stdout: string, cwd: string): Promise<string[] | undefined> {
	const envelope = parseEnvelope(stdout);
	if (envelope?.ok !== false) return;
	const error = receiptRecord(envelope.error);
	if (error?.code !== "TARGET_REQUIRED") return;
	const onboarding = receiptRecord(receiptRecord(error.details)?.onboarding);
	if (!onboarding) return;
	const root = onboarding.worktreeRoot;
	const command = onboarding.command;
	if (typeof root !== "string" || !isAbsolute(root) || !Array.isArray(command)) return;
	try {
		if (!isPathWithin(await realpath(root), await realpath(cwd))) return;
	} catch {
		return;
	}
	if (onboarding.state === "initialization-required" && command.length === 1 && command[0] === "init") return ["init"];
	if (
		onboarding.state === "registration-required" &&
		command.length === 3 &&
		command[0] === "worktree" &&
		command[1] === "register" &&
		command[2] === root
	)
		return ["worktree", "register", root];
}

const taskUsage: Partial<Record<(typeof operations)[number], string>> = {
	"task select":
		'An empty first selection needs only args ["<full taskId>"], no request or --reason. Choose either shorthand (--read, --expand, --skill with --reason) or request {schemaVersion:1,context:{read:[],expand:[],known:{}},skills:[...]}, never both. Put individual reasons in request.skills. Bare --stage (later skill stage) and --compact are allowed in either mode. Omit binding to use task-owned defaults; explicit binding must be complete and exact.',
	"task read":
		'Use args ["<full taskId>","--skill=<group/name>"] to read archived SKILL.md; append "--path=<relative path>" for an attachment. Alternatively, keep the taskId positional and pass request:{schemaVersion:1,files:[{skillId,path}]}, without --skill or --path. --file is a JSON request file, not a skill path.',
	"context query":
		"Use either the --read and --expand shorthand flags or a JSON request, not both. Keep the full taskId positional.",
	"sync status":
		"Workspace-scoped operation: use args [], without taskId, --task or request. For task-specific state, use task show with the full taskId.",
	"sync verify":
		"Workspace-scoped operation: use args [] and a sync-proof request (or --file), without taskId or --task. Use numeric schemaVersion: 1 (inline optional) and a non-negative integer sourceEpoch. Copy target, sourceEpoch, expectedSourceVersion, expectedModelRevision from the reviewed sync status data.result.target, sourceEpoch, sourceVersion, modelRevision. Supply phaseId, scope, disposition, reason and checks. Missing or stale bindings require a new status and review, not an invented epoch.",
};

/**
 * v1 request fields the contracts type as arrays or objects. Model tool JSON sends "" for an empty array or object
 * and a bare string for a one-item array, which the CLI rejects as SCHEMA_INVALID before it reads any value.
 */
const requestContainers: Partial<Record<(typeof operations)[number], { arrays: string[]; objects: string[] }>> = {
	"task select": { arrays: ["context.read", "context.expand", "skills"], objects: ["context.known"] },
	"context query": { arrays: ["read", "expand"], objects: ["known"] },
	"task read": { arrays: ["files"], objects: [] },
	"sync verify": {
		arrays: ["scope.paths", "scope.entities", "checks", "checks.evidence"],
		objects: ["target", "expectedSourceVersion", "scope"],
	},
};

/** Rewrite a dotted field path in place; an array on the way applies the remaining path to each of its items. */
function rewriteRequestField(root: Record<string, unknown>, path: string, rewrite: (value: unknown) => unknown): void {
	const segments = path.split(".");
	const walk = (node: unknown, index: number): void => {
		if (Array.isArray(node)) {
			for (const item of node) walk(item, index);
			return;
		}
		const record = receiptRecord(node);
		if (!record) return;
		if (index === segments.length - 1) record[segments[index]] = rewrite(record[segments[index]]);
		else walk(record[segments[index]], index + 1);
	};
	walk(root, 0);
}

const MAX_PENDING_PATHS = 20;
const MAX_DIAGNOSTICS = 12;
const MAX_DIAGNOSTIC_CHARS = 1024;

/** Keep parser error context at both ends; long expected-token lists can hide the actual unexpected token. */
function compactMessage(record: Record<string, unknown>): boolean {
	const message = record.message;
	if (typeof message !== "string" || message.length <= MAX_DIAGNOSTIC_CHARS) return false;
	record.message = `${sliceHead(message, 768)}\n[... ${message.length - MAX_DIAGNOSTIC_CHARS} characters omitted ...]\n${sliceTail(message, 256)}`;
	return true;
}

/** Compact only receipt metadata, never the selected context or skill bodies. CLI JSON is untrusted. */
function compactMetadata(record: Record<string, unknown>): boolean {
	let changed = false;
	const paths = record.pendingPaths;
	if (Array.isArray(paths) && paths.length > MAX_PENDING_PATHS) {
		record.pendingPathCount = paths.length;
		record.pendingPathsOmitted = paths.length - MAX_PENDING_PATHS;
		record.pendingPaths = paths.slice(0, MAX_PENDING_PATHS);
		changed = true;
	}
	const diagnostics = record.diagnostics;
	if (Array.isArray(diagnostics)) {
		if (diagnostics.length > MAX_DIAGNOSTICS) {
			record.diagnosticCount = diagnostics.length;
			record.diagnosticsOmitted = diagnostics.length - MAX_DIAGNOSTICS;
			record.diagnostics = diagnostics.slice(0, MAX_DIAGNOSTICS);
			changed = true;
		}
		for (const diagnostic of diagnostics.slice(0, MAX_DIAGNOSTICS)) {
			if (diagnostic && typeof diagnostic === "object" && compactMessage(diagnostic as Record<string, unknown>))
				changed = true;
		}
	}
	// Success, failure, task-close, and request-status envelopes wrap the same sync metadata differently.
	for (const key of ["data", "result", "error", "details", "syncStatus", "receipt", "response", "recovery"]) {
		const nested = record[key];
		if (!nested || typeof nested !== "object" || Array.isArray(nested)) continue;
		const child = nested as Record<string, unknown>;
		if (key === "error" && compactMessage(child)) changed = true;
		if (compactMetadata(child)) changed = true;
	}
	return changed;
}

/** Keep useful receipt metadata in context and spill omitted data to a private, pageable JSON file. */
async function compactReceipt(
	stdout: string,
	operation: (typeof operations)[number],
	ignoredTaskArgument = false,
): Promise<{ text: string; fullOutputPath?: string }> {
	const envelope = parseEnvelope(stdout);
	if (!envelope) return { text: stdout };
	const changed = compactMetadata(envelope);
	const error = receiptRecord(envelope.error);
	const usage = taskUsage[operation];
	const addUsage =
		envelope.ok === false &&
		usage &&
		(error?.code === "INVALID_ARGUMENT" || error?.code === "SCHEMA_INVALID" || error?.code === "UNSUPPORTED_SCHEMA");
	if (addUsage)
		envelope.joiUsage = `${usage} For the exact CLI contract, call the same operation with args ["--help"].`;
	if (ignoredTaskArgument && envelope.ok === true)
		envelope.joiUsage =
			"sync status is workspace-scoped; the redundant task argument was ignored. This receipt is not scoped to that task.";
	const entry = envelope.data as { kind?: unknown; catalog?: unknown } | undefined;
	const compactCatalog = entry?.kind === "task-entry" && Array.isArray(entry.catalog);
	if (compactCatalog)
		entry.catalog = (entry.catalog as unknown[]).map((skill) => {
			if (!skill || typeof skill !== "object") return skill;
			const { id, name, group, description, files, related, diagnostics } = skill as Record<string, unknown>;
			return {
				id,
				name,
				group,
				description,
				files: Array.isArray(files)
					? files.map((file) => (file && typeof file === "object" ? (file as { path?: unknown }).path : file))
					: files,
				...(Array.isArray(related) && related.length > 0 ? { related } : {}),
				...(Array.isArray(diagnostics) && diagnostics.length > 0 ? { diagnostics } : {}),
			};
		});
	if (!changed) return { text: compactCatalog || addUsage || ignoredTaskArgument ? JSON.stringify(envelope) : stdout };
	let fullOutputPath: string | undefined;
	try {
		fullOutputPath = await writeOutputFile("joi-harness", ".json", JSON.stringify(JSON.parse(stdout), null, 2));
		envelope.joiCompaction = { fullOutputPath, originalChars: stdout.length };
	} catch (error) {
		envelope.joiCompaction = { originalChars: stdout.length, fullOutputError: String(error) };
	}
	return { text: JSON.stringify(envelope), fullOutputPath };
}

/** Show bundled runtime availability in startup resources, never in the persistent footer. */
export function harnessStartupSection(showListing: boolean): Text | undefined {
	const available = harnessAvailable();
	if (available && !showListing) return undefined;
	return new ThemedText(
		() =>
			`${theme.fg(available ? "mdHeading" : "warning", "[HarnessL3]")}\n${theme.fg(
				available ? "dim" : "warning",
				available ? "  ready" : "  bundled runtime unavailable",
			)}`,
		0,
		0,
	);
}

// This hint controls speculative work only. Explicit verification always checks current bytes.
function readOnlyShell(args: unknown): boolean {
	const command = receiptRecord(args)?.command;
	if (typeof command !== "string" || /[\r\n;&|<>$`()]/.test(command)) return false;
	return (
		/^\s*(?:git\s+(?:status|log|diff|show|ls-files|rev-parse)|rg|grep|cat|ls|pwd|head|tail|Get-Content|Get-ChildItem)(?:\s|$)/i.test(
			command,
		) && !/\s--(?:output|pre|exec)(?:=|\s)/.test(command)
	);
}
/** Idle time before a background source capture starts, and that capture's CLI wait budget. */
const IDLE_CAPTURE_DELAY = 45_000;
const IDLE_CAPTURE_WAIT = "600000";

interface IdleCapture {
	requestId: string;
	cwd: string;
	done: boolean;
}

/** Install Joi's working, model-directed Harness lifecycle by default. */
export function joiHarnessWorkflow(pi: ExtensionAPI, agentDir = getAgentDir()): void {
	let dirty = false;
	let capture: IdleCapture | undefined;
	let idle: NodeJS.Timeout | undefined;
	let shellWatcher: FSWatcher | undefined;
	const markDirty = () => {
		dirty = true;
		capture = undefined;
		shellWatcher?.close();
		shellWatcher = undefined;
	};
	const harnessCalls = new Map<string, { operation?: unknown; args?: unknown }>();
	const cancelIdle = (): void => {
		if (idle) {
			clearTimeout(idle);
			idle = undefined;
		}
	};
	const startCapture = async (cwd: string): Promise<void> => {
		const requestId = randomUUID();
		capture = { requestId, cwd, done: false };
		try {
			const result = await invokeHarness(
				["sync", "status", `--timeout-ms=${IDLE_CAPTURE_WAIT}`, `--request-id=${requestId}`],
				cwd,
				agentDir,
			);
			if (capture?.requestId !== requestId) return;
			// A failed capture or a receipt that predates later writes is stale; the next idle point recaptures.
			const response = parseEnvelope(result.stdout);
			const state = receiptRecord(receiptRecord(response?.data)?.result);
			if (result.timedOut || response?.ok !== true || state?.scanPending !== false) {
				capture = undefined;
				return;
			}
			capture.done = true;
			dirty = false;
		} catch {
			if (capture?.requestId === requestId) capture = undefined;
		}
	};
	pi.on("before_agent_start", (event, ctx) => {
		cancelIdle();
		event.systemPromptOptions.appendSystemPrompt += `\n${workflow}`;
		if (capture && capture.cwd === ctx.cwd) {
			event.systemPromptOptions.appendSystemPrompt += `\n后台同步采集 requestId ${capture.requestId}（${capture.done ? "已完成" : "进行中"}）：需要当前同步状态时用 request status <requestId> 取回，不要为同一范围重新调用 sync status。\n`;
		}
	});
	pi.on("tool_execution_start", (event, ctx) => {
		cancelIdle();
		if (ctx.mode === "tui" && (event.toolName === "bash" || event.toolName === "powershell")) {
			if (readOnlyShell(event.args) || shellWatcher || (dirty && !capture)) return;
			// Only native recursive watches are cheap enough to start for a shell turn.
			if (process.platform !== "win32" && process.platform !== "darwin") return markDirty();
			try {
				const watcher = watch(ctx.cwd, { recursive: true, persistent: false }, (_event, file) => {
					if (shellWatcher === watcher && (!file || !/^\.git(?:[\\/]|$)/.test(file))) markDirty();
				});
				shellWatcher = watcher;
				watcher.on("error", () => {
					if (shellWatcher === watcher) markDirty();
				});
			} catch {
				markDirty();
			}
			return;
		}
		if (event.toolName !== "harness_l3") return;
		if (harnessCalls.size >= 64) harnessCalls.clear();
		harnessCalls.set(event.toolCallId, event.args as { operation?: unknown; args?: unknown });
	});
	pi.on("tool_execution_end", (event) => {
		if ((event.toolName === "edit" || event.toolName === "write") && !event.isError) markDirty();
		if (event.toolName !== "harness_l3") return;
		const args = harnessCalls.get(event.toolCallId);
		harnessCalls.delete(event.toolCallId);
		if (event.isError || !args) return;
		if (
			(args.operation === "sync verify" || args.operation === "sync status") &&
			Array.isArray(args.args) &&
			!args.args.includes("--help")
		) {
			capture = undefined;
			dirty = false;
		}
		if (
			args.operation === "request status" &&
			capture?.done &&
			Array.isArray(args.args) &&
			args.args.includes(capture.requestId)
		) {
			capture = undefined;
		}
	});
	pi.on("agent_settled", (event, ctx) => {
		shellWatcher?.close();
		shellWatcher = undefined;
		if (event.aborted || ctx.mode !== "tui" || !dirty || capture || !harnessAvailable()) return;
		cancelIdle();
		idle = setTimeout(() => {
			idle = undefined;
			void startCapture(ctx.cwd);
		}, IDLE_CAPTURE_DELAY);
		idle.unref();
	});
	pi.on("session_shutdown", () => {
		cancelIdle();
		shellWatcher?.close();
		shellWatcher = undefined;
		dirty = false;
		capture = undefined;
		harnessCalls.clear();
	});
	pi.registerTool({
		name: "harness_ask_user",
		label: "Harness 确认",
		description: "通过 Joi 原生交互询问用户；取消、超时或无 UI 不授予权限。",
		parameters: askUserParams,
		executionMode: "sequential",
		async execute(_id, params, signal, _onUpdate, ctx) {
			const result = await askUser(params, signal, ctx);
			return { content: [{ type: "text", text: JSON.stringify(result) }], details: result };
		},
		renderCall(args, theme, context) {
			const title = receiptLine(args?.title, 100);
			return receiptText(
				theme.fg("toolTitle", theme.bold("Harness · decision")) + (title ? theme.fg("muted", ` · ${title}`) : ""),
				context,
			);
		},
		renderResult(result, options, theme, context) {
			const output = getTextOutput(result, context.showImages).trim();
			if (!output) return receiptText("", context);
			const answer = result.details as AskUserResult | undefined;
			if (!answer)
				return receiptText(
					theme.fg(
						"warning",
						`no authorization · ${parseEnvelope(output) ? "invalid receipt" : (receiptLine(output) ?? "unknown")}`,
					),
					context,
				);
			const line =
				answer?.kind === "answered"
					? theme.fg(
							"success",
							`answered · ${answer.answer === true ? "yes" : (receiptLine(answer.answer, options.expanded ? 400 : 100) ?? "(empty)")}`,
						)
					: theme.fg("muted", `no authorization · ${answer?.reason ?? "unknown"}`);
			return receiptText(line, context);
		},
	});
	pi.registerTool({
		name: "harness_l3",
		label: "HarnessL3",
		description:
			'调用真实 HarnessL3 CLI 工作流，返回精简 JSON 回执；已有项目自动登记复用，新项目自动初始化。args 为 ["--help"] 时返回命令契约。',
		executionMode: "sequential",
		parameters: Type.Object({
			operation: Type.Enum(operations),
			args: Type.Array(Type.String(), {
				maxItems: 40,
				description:
					'CLI arguments. For task select/read, first pass full taskId as a positional argument. For sync status, sync verify and model validate use args [], not a taskId or --task. Value options use "--flag=value"; boolean flags (e.g. --stage, --compact) take no value. Long source scans need --timeout-ms=<ms> (at most 3600000); the process timeout follows it. If request or --file is provided, never add --read, --expand, --skill, --reason or --path. Empty task select needs only the taskId; --reason is only for --skill.',
			}),
			request: Type.Optional(
				Type.Record(Type.String(), Type.Unknown(), {
					description:
						"Optional JSON request document, mutually exclusive with --file and shorthand --read, --expand, --skill, --reason, --path. Numeric schemaVersion defaults to 1 and requestId is aligned. For sync verify use the reviewed sync status target, integer sourceEpoch, sourceVersion as expectedSourceVersion, and modelRevision as expectedModelRevision; supply phaseId, scope, disposition, reason and checks. For task select omit binding to use task-owned defaults and put reasons in skills entries. For task read pass the full taskId in args.",
				}),
			),
		}),
		async execute(_id, { operation, args, request }, signal, _onUpdate, ctx) {
			const help = !request && args.length === 1 && args[0] === "--help";
			// Require equals syntax for flags so the request cannot override the host-owned root or operation.
			if (
				!help &&
				(args.some(
					(arg) =>
						/^--(?:data-dir|embed-origin|json|quiet-progress|help|version|repair-project-id|expected-config-hash)(?:=|$)/.test(
							arg,
						) ||
						arg === "--request-id" ||
						arg === "--file=-" ||
						arg === "--file",
				) ||
					(operation === "worktree register" &&
						(!args[0] || !isAbsolute(args[0]) || !isPathWithin(args[0], ctx.cwd))))
			)
				throw new Error(
					"Use the current workspace and configured HarnessL3 data root. Value flags use --flag=value; boolean flags use --flag. Standalone --help is allowed.",
				);
			const emptySkillSelection =
				operation === "task select" &&
				request !== undefined &&
				(request.skills === undefined || (Array.isArray(request.skills) && request.skills.length === 0)) &&
				!args.some((arg) => /^--skill(?:=|$)/.test(arg));
			// Only a sole valid task UUID is semantically redundant for this read-only workspace operation.
			const ignoredTaskArgument =
				operation === "sync status" &&
				!request &&
				args.length === 1 &&
				/^(?:--task=)?[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(args[0]);
			const finalArgs = (ignoredTaskArgument ? [] : args).flatMap((arg) => {
				// Only normalize explicit boolean values for the documented selection switches.
				if (operation !== "task select") return [arg];
				// A shorthand reason has no recipient when the JSON request selects no skills.
				if (emptySkillSelection && arg.startsWith("--reason=") && arg.length > "--reason=".length) return [];
				const match = /^--(stage|compact)=(true|false)$/.exec(arg);
				return match ? (match[2] === "true" ? [`--${match[1]}`] : []) : [arg];
			});
			let requestFile: string | undefined;
			if (request) {
				if (args.some((arg) => arg.startsWith("--file=")))
					throw new Error("Pass either the request object or --file=, not both");
				const requestId = typeof request.requestId === "string" ? request.requestId : randomUUID();
				requestFile = join(tmpdir(), `joi-l3-request-${requestId}.json`);
				const document: Record<string, unknown> = { schemaVersion: 1, ...request, requestId };
				// Only fix lossless model-tool JSON type mistakes. The CLI still validates unsupported
				// versions and every invalid proof; never refresh or replace the reviewed source binding.
				if (document.schemaVersion === "1") document.schemaVersion = 1;
				if (
					operation === "sync verify" &&
					typeof document.sourceEpoch === "string" &&
					/^(0|[1-9]\d*)$/.test(document.sourceEpoch)
				) {
					const epoch = Number(document.sourceEpoch);
					if (Number.isSafeInteger(epoch)) document.sourceEpoch = epoch;
				}
				// An empty array or object arrives as "" and a one-item array as its bare string; a bare string is
				// never a valid item of an object array, so wrapping it only changes which CLI diagnostic follows.
				const containers = requestContainers[operation];
				if (containers) {
					for (const path of containers.arrays)
						rewriteRequestField(document, path, (value) =>
							typeof value === "string" ? (value === "" ? [] : [value]) : value,
						);
					for (const path of containers.objects)
						rewriteRequestField(document, path, (value) => (value === "" ? {} : value));
				}
				await writeFile(requestFile, JSON.stringify(document), "utf8");
				finalArgs.push(`--file=${requestFile}`, `--request-id=${requestId}`);
			} else {
				const fileArg = args.find((arg) => arg.startsWith("--file="));
				if (fileArg) {
					// The CLI rejects a --request-id flag that differs from the JSON document's requestId.
					try {
						const document: unknown = JSON.parse(await readFile(fileArg.slice("--file=".length), "utf8"));
						if (
							document &&
							typeof document === "object" &&
							"requestId" in document &&
							typeof document.requestId === "string"
						)
							finalArgs.push(`--request-id=${document.requestId}`);
					} catch {
						// Leave flag alignment to the CLI's own validation when the file is unreadable.
					}
				}
			}
			const operationArgs = [
				...operation.split(" "),
				...finalArgs,
				...(operation === "web open" && !args.includes("--no-open") ? ["--no-open"] : []),
			];
			try {
				let result = await invokeHarness(operationArgs, ctx.cwd, agentDir, signal);
				const setup =
					!result.timedOut && !help && operation !== "init" && operation !== "worktree register"
						? await onboardingCommand(result.stdout, ctx.cwd)
						: undefined;
				if (setup) {
					const initialized = await invokeHarness(setup, ctx.cwd, agentDir, signal);
					result =
						!initialized.timedOut && initialized.exitCode === 0 && parseEnvelope(initialized.stdout)?.ok === true
							? await invokeHarness(operationArgs, ctx.cwd, agentDir, signal)
							: initialized;
				}
				const receipt = await compactReceipt(result.stdout, operation, ignoredTaskArgument);
				return {
					content: [{ type: "text", text: receipt.text }],
					details: {
						exitCode: result.exitCode,
						requestId: result.requestId,
						timedOut: result.timedOut ?? false,
						...(receipt.fullOutputPath ? { fullOutputPath: receipt.fullOutputPath } : {}),
					} satisfies HarnessToolDetails,
				};
			} finally {
				if (requestFile) await unlink(requestFile).catch(() => {});
			}
		},
		renderCall(args, theme, context) {
			const operation = receiptLine(args?.operation, 60) ?? "...";
			// The title is relevant to the user; raw CLI flags, request documents, and IDs are not.
			const titleArg = Array.isArray(args?.args)
				? args.args.find((arg) => typeof arg === "string" && arg.startsWith("--title="))
				: undefined;
			const title = receiptLine(titleArg?.slice("--title=".length), 100);
			return receiptText(
				theme.fg("toolTitle", theme.bold(`HarnessL3 · ${operation}`)) +
					(title ? theme.fg("muted", ` · ${title}`) : ""),
				context,
			);
		},
		renderResult(result, options, theme, context) {
			return renderHarnessReceipt(
				getTextOutput(result, context.showImages).trim(),
				result.details as HarnessToolDetails | undefined,
				options.expanded,
				theme,
				context,
			);
		},
	});
}
