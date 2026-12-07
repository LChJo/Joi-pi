// Joi's native Harness workflow uses the real CLI and native consent dialogs, not an external skill file.
import { isAbsolute } from "node:path";
import { Type } from "typebox";
import { getAgentDir } from "../config.ts";
import type { ExtensionAPI } from "../core/extensions/types.ts";
import { askUser, askUserParams } from "../extensions/harness/downstream/ask-user.ts";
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
新任务先 task start --title=<实际目标>；继续任务复用原 taskId、模型绑定、已选正文，缺失才 task prompt / task handoff / task read。根据真实返回的 routingPrompt、目录和技能简述选择所需上下文与技能，使用 task select；阶段变化使用 --stage。空选择有效，不需要假造技能。获取必要正文后以实际回执为依据继续，不能把简述、选择或命令成功当作已阅读或已完成。
项目未登记时，仅在用户确认后 init 或 worktree register（工具会弹出原生确认）；拒绝或取消则本任务普通执行，等待时仅做独立工作。初始化后由当前 agent 阅读、建模、维护证据并 model validate；不可把 scaffold 当作语义完成。CLI 不可用时明确说明并继续独立工作，不自动安装。
需要用户决策时用 harness_ask_user；未回答不授权。记录请求 ID；超时或结果未知先 request status，不盲目重放写操作。修改源代码或长期文档后按实际范围维护项目模型及证据、sync status / sync verify；有 pending 或冲突如实报告。任务真实完成或取消且同步状态已记录才 task close，不能因一条回复结束而关闭仍进行的任务。
实际上下文和必要正文返回后调用 web open --no-open --task=<taskId>，原样输出返回的 cardMarkdown 一次。Joi /web 的 HarnessL3 子标签也能查看真实工作台。
工具 args 使用 CLI 参数数组（例如 ["--title=修复配置"]），JSON 文件参数用实际 UTF-8 文件；不要把凭据混入参数、日志或任务标题。遵守用户授权和工作区边界。
`;

/** Install Joi's working, model-directed Harness lifecycle by default. */
export function joiHarnessWorkflow(pi: ExtensionAPI): void {
	pi.on("before_agent_start", (event) => {
		event.systemPromptOptions.appendSystemPrompt += `\n${workflow}`;
	});
	pi.on("session_start", (_event, ctx) => {
		if (ctx.mode === "tui")
			ctx.ui.setStatus(
				"harness",
				harnessAvailable() ? "HarnessL3: ready" : "HarnessL3: bundled runtime unavailable",
			);
	});
	pi.on("session_shutdown", (_event, ctx) => {
		if (ctx.mode === "tui") ctx.ui.setStatus("harness", undefined);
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
	});
	pi.registerTool({
		name: "harness_l3",
		label: "HarnessL3",
		description: "调用真实 HarnessL3 CLI 工作流，返回 JSON 回执和退出码。初始化或登记需要用户确认。",
		executionMode: "sequential",
		parameters: Type.Object({ operation: Type.Enum(operations), args: Type.Array(Type.String(), { maxItems: 40 }) }),
		async execute(_id, { operation, args }, signal, _onUpdate, ctx) {
			// Require equals syntax for flags so the request cannot override the host-owned root or operation.
			if (
				args.some(
					(arg) =>
						/^--(?:data-dir|embed-origin|json|quiet-progress|help|version|repair-project-id|expected-config-hash)(?:=|$)/.test(
							arg,
						) ||
						arg === "--request-id" ||
						arg === "--file=-" ||
						arg === "--file",
				) ||
				(operation === "worktree register" && (!args[0] || !isAbsolute(args[0]) || !isPathWithin(args[0], ctx.cwd)))
			)
				throw new Error("Use the current workspace, configured HarnessL3 data root and --flag=value syntax");
			if (operation === "init" || operation === "worktree register") {
				const answer = await askUser(
					{
						kind: "confirm",
						title: "HarnessL3 项目接入",
						message: `是否允许在 ${operation === "init" ? ctx.cwd : args[0]} ${operation === "init" ? "初始化项目上下文" : "登记工作区"}？`,
					},
					signal,
					ctx,
				);
				if (answer.kind !== "answered")
					return { content: [{ type: "text", text: JSON.stringify(answer) }], details: answer };
			}
			const result = await invokeHarness(
				[
					...operation.split(" "),
					...args,
					...(operation === "web open" && !args.includes("--no-open") ? ["--no-open"] : []),
				],
				ctx.cwd,
				getAgentDir(),
				signal,
			);
			return {
				content: [{ type: "text", text: result.stdout }],
				details: { exitCode: result.exitCode, requestId: result.requestId },
			};
		},
	});
}
