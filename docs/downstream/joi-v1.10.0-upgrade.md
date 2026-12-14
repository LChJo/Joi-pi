# Joi 升级到 Pi v1.10.0

2026-12-14，将上游基线从 v1.8.0 更新至 [v1.10.0](https://github.com/earendil-works/pi/releases/tag/v1.10.0)，固定提交为 `23b38e60d3506a7fefc2b31db65e680f4d7a8350`。Joi 包版本为 `1.10.0-agent.1`，内置 HarnessL3 归档沿用 0.1.11。

## 合并决策

- 上游在 `14a5a08fe` 移除了 Pi Roam。该应用的唯一下游变更是 ws 版本锁定，随应用退出当前补丁清单。p2、p4、Chord 和 miniflare 继续使用 ws 8.23.2，coding-agent 保留 minimatch 11.0.12。
- 保留上游 Linux 和 macOS 测试矩阵，以及分支删除后清理预览包的流程。两个工作流的所有任务继续限定在上游仓库执行。
- 将 agent、ai、coding-agent 的 Joi 未发布记录放在上游发布记录之前。保留模型响应中断重试、单工具取消和 Joi 的交互扩展。
- 从上游 [7175d0663](https://github.com/earendil-works/pi/commit/7175d0663e95e010f645d6c5632b1d6d4746c08f) 引入 Chord 示例 39 和 49 的两处属性访问修正，消除提交检查中的 `useLiteralKeys` 提示。基线包含该修正后移除这两条登记。

## 离线构建

从 npm 官方 `@earendil-works/pi-ai@1.10.0` 归档提取 44 个提供商的 1,885 条模型记录。校验归档 SHA-512 和清单中的每个文件哈希后，按提供商展开 API 分组，反向重组逐项核对。输入和来源记录在 [catalog/v1.10.0](catalog/v1.10.0/)，旧版目录保留。

在仓库根目录执行 `npm ci --ignore-scripts`、`npm run build:offline`、`npm run check`、`npm run check:patch-ledger` 和 `node scripts/downstream/smoke.mjs`。补丁门禁和隔离测试均固定到上述提交。
