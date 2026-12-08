# Joi 上游升级与紧凑终端显示

## 基线

2026-12-08 经用户确认，将官方稳定版从 Pi v1.7.0 升级到 v1.8.0，固定提交为 `867444aa64f64a5dd69efe74a620530fa5fd37ea`。保留原基线和已发布历史，不使用尚未发布的 `upstream/main`。

上游合并涉及 2314 个文件。唯一文本冲突位于 `packages/coding-agent/CHANGELOG.md`，保留 Joi 未发布条目和上游 v1.8.0 发布记录。官方 `pi-ai` 1.8.0 npm 包包含离线模型数据，从其已校验完整性的归档生成固定目录输入；旧版数据和历史证据保留。

## 显示范围

Joi 使用官方 `registerToolRenderer` 扩展接口。原生工具和已注册但没有自定义渲染器的工具默认显示一行摘要。`Ctrl+O` 或单击工具行可展开原生渲染结果。失败时保留退出码和短错误预览，完整诊断在展开状态可见。已有插件自定义渲染器继续工作，未注册的历史工具仍交由插件解析。

Joi 默认折叠思考块，显式 `hideThinkingBlock` 设置优先。`Ctrl+T` 恢复显示。模型推理级别、工具执行、会话存储与模型收到的结果不变。

HarnessL3 保留专用摘要。展开未外存的回执时显示可用 JSON；外存回执保留完整文件路径。先前的启动期 HTTP 409 恢复补丁及其回归测试保留。

## 验证与维护

- 构建：`npm run build:offline`。
- 静态检查：`npm run check`。
- 门禁：`npm run check:patch-ledger`，比较新基线和所有下游路径。现有精确路径策略及冻结哈希不变。
- 回归：`test/joi/transcript.test.ts`、`test/joi/harness-runtime.test.ts`、`test/joi/harness-render.test.ts`、`test/suite/joi-agent.test.ts` 和 `test/tool-execution-component.test.ts`。

Windows 隔离工作树已通过全量离线构建、源码检查。主工作树通过 172 项相关回归测试，包括历史 MCP 工具的渲染回归。新基线的补丁门禁通过，668 条路径与账本一致，未知路径和禁止路径均为 0，原有隔离负例测试通过。

上游基线更新、紧凑显示的开发和本地合并已获用户授权。发布和安装未获授权，本轮不执行。
