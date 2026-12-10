# HarnessL3 同步性能联合规格（指针）

- 权威规格：`I:\AI\HarnessL3\docs\implementation\SYNC_PERFORMANCE_SPEC.md`
- 状态（2026-12-10）：两个仓库都已实施。HarnessL3 提交 `1db64f6`、`40bf389`、`0eb2209`（基准 v0.64）；全局安装 `1.8.0-agent.9`；Joi-pi 工作区同步状态 `verified`。
- 起因：Joi-pi 工作区的 `sync status` 单次约 43 秒，冷启动超过 CLI 120 秒等待预算；pending 长期等于整个仓库（7,202 条），`verifiedAt` 为 null。

## Joi-pi 侧工作项

| ID | 内容 | 状态 |
| --- | --- | --- |
| P1 | `.harness/project.json` 用 `source.includePatterns` 把扫描范围对齐到建模范围 | 已实施：`packages/coding-agent/src/joi`（20 条路径） |
| P2 | `harness-runtime.ts` 的进程超时跟随 `--timeout-ms`，高于 CLI 等待预算 | 已实施 |
| P3 | `harness-workflow.ts` 的提示词改为低频核验 | 已实施 |
| P4 | `renderHarnessReceipt` 显示 `pendingCount`、`modelState`、`unattested`、`scopeStatus`；`REQUEST_TIMEOUT` 渲染为 running | 已实施 |
| P5 | 空闲 45 秒后后台预采集 `sync status`，下一轮用 `request status` 取回 | 已实施；真实 TUI 未做端到端验证 |
| P6 | 同步 HarnessL3 依赖 | 已实施并更新全局安装 |

## P6 记录

| 版本 | HarnessL3 提交 | 隔离实包 | 全局更新操作目录 |
| --- | --- | --- | --- |
| 1.8.0-agent.7 | `1db64f6` | `.artifacts/joi-agent-release-l3sync-20261210` | `.artifacts/joi-global-update-l3sync-20261210` |
| 1.8.0-agent.8 | `40bf389` | `.artifacts/joi-agent-release-l3sync2-20261210` | `.artifacts/joi-global-update-l3sync2-20261210` |
| 1.8.0-agent.9 | `0eb2209` | `.artifacts/joi-agent-release-l3sync3-20261210` | `.artifacts/joi-global-update-l3sync3-20261210` |

- agent.8 和 agent.9 修的是收窄范围后的 pending 清理：策略变化时移出范围的路径离开 pending，每次采集后范围外仍存在的未引用路径离开 pending。
- 每次全局更新都先备份当时的包树和三个 shim 并逐文件读回（`backup-readback.json`），安装后与隔离 consumer 树逐文件比对（`install-readback.json`）。
- `harness-embed.patch` 因 `cli/help.ts` 变更重新生成，SHA-256 `6e7fa30ef4a0c47760e128fe69e526c384c1c91c0d143e24bdf29e1e6b07f2e5`。
- 回退：把对应操作目录的 `backup/joi-package` 复制回 `<prefix>/node_modules/@joi-pi/joi`，再复制 `backup/shims`。

## 边界

- `AGENTS.md` 的 HarnessL3 Boundary 仍然有效：安装包内和 `node_modules` 下的 harnessl3 副本只读，改动只发生在 `I:\AI\HarnessL3` 源码仓库，再通过 P6 同步。
- 本文件只是指针，不复制规格正文，避免两份文档分叉。
