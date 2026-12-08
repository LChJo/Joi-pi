# Joi 上游升级与紧凑终端显示

## 基线

2026-12-08 经用户确认，将官方稳定版从 Pi v1.7.0 升级到 v1.8.0，固定提交为 `867444aa64f64a5dd69efe74a620530fa5fd37ea`。保留原基线和已发布历史，不使用尚未发布的 `upstream/main`。

上游合并涉及 2314 个文件。唯一文本冲突位于 `packages/coding-agent/CHANGELOG.md`，保留 Joi 未发布条目和上游 v1.8.0 发布记录。官方 `pi-ai` 1.8.0 npm 包包含离线模型数据，从其已校验完整性的归档生成固定目录输入；旧版数据和历史证据保留。

## 显示范围

Joi 使用官方 `registerToolRenderer` 扩展接口。原生工具和已注册但没有自定义渲染器的工具默认显示一行摘要。`Ctrl+O` 或单击工具行可展开原生渲染结果。失败时保留退出码和短错误预览，完整诊断在展开状态可见。已有插件自定义渲染器继续工作，未注册的历史工具仍交由插件解析。

Joi 默认折叠思考块，显式 `hideThinkingBlock` 设置优先。`Ctrl+T` 恢复显示。模型推理级别、工具执行、会话存储与模型收到的结果不变。

HarnessL3 保留专用摘要。展开未外存的回执时显示可用 JSON；外存回执保留完整文件路径。先前的启动期 HTTP 409 恢复补丁及其回归测试保留。

## 工具调用分组

2026-12-08，用户要求将连续工具调用合并为默认折叠的列表。Joi 使用独立的 `transcript-groups.ts` 投影显示。标题包含调用数量、最近一次调用和运行或失败状态。

单击标题展开各条摘要，再单击工具行查看原生详情。`Ctrl+O` 展开全部工具输出。隐藏的工具前置思考块不重复占行，`Ctrl+T` 仍可恢复思考内容。助手正文、图片和插件自定义卡片保留原渲染。

交互模式只切换 Joi 的聊天容器并传递全局展开状态。`assistant-message.ts` 和 `tool-execution.ts` 增加只读显示信息接口。门禁单独登记这两个精确路径与 Joi 分组模块，不扩大其他上游文件的允许范围。工具调用、会话记录和模型结果均保持不变。

## 验证与维护

- 构建：`npm run build:offline`。
- 静态检查：`npm run check`。
- 门禁：`npm run check:patch-ledger`，比较新基线和所有下游路径。现有精确路径策略及冻结哈希不变。
- 回归：`test/joi/transcript.test.ts`、`test/joi/harness-runtime.test.ts`、`test/joi/harness-render.test.ts`、`test/suite/joi-agent.test.ts` 和 `test/tool-execution-component.test.ts`。

Windows 隔离工作树已通过全量离线构建、源码检查。主工作树通过 172 项相关回归测试，包括历史 MCP 工具的渲染回归。新基线的补丁门禁通过，668 条路径与账本一致，未知路径和禁止路径均为 0，原有隔离负例测试通过。

## 本地安装

2026-12-08，在 Windows x64、Node 24.22.3 环境完成全局 Joi 更新。安装使用本地已验证的 `@joi-pi/joi@1.8.0-agent.1` 包，未运行依赖生命周期脚本。原版 `1.7.0-agent.8` 的 19,014 个包文件及 3 个命令入口均已备份并核对。

新包 SHA-256 为 `e18d52f522965b0556202fea53f20c0daa7afee761f691cf6ce8013cac11f11f`。隔离安装和正式安装的 18,954 个包文件读回一致。内置 HarnessL3 0.1.10 的任务生命周期及 Web 嵌入验证通过。

实包的 5 项 CLI 回归测试通过。Windows ConPTY 驱动使用离线测试模型执行原生读写工具，确认默认折叠工具正文和思考块，`Ctrl+O`、`Ctrl+T` 能恢复详情，退出码为 0。

正式配置根中的旧版 Web 描述文件已失效。确认旧 PID 退出、端口拒绝连接后，将描述文件改名保留。新版 Web 服务启动成功，HarnessL3 可查询原有 2 个注册项目。未迁移或删除用户配置和历史。

本地证据保存在 `.artifacts/joi-release-local-1.8.0-agent.1-20261208-151909/` 和 `.artifacts/joi-local-install-1.8.0-agent.1-20261208-152030/`。本轮完成本地安装和提交，未推送或发布。
