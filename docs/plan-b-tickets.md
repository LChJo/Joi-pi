# 方案 B 实施 Ticket 执行文档

- 日期：2026-12-02（Asia/Shanghai）。状态：**实施规划，未执行**。本文档只新增，不修改既有方案文档。
- 基线：方案 B「薄 fork + 默认 Harness 扩展 + L3 单写服务 + 只读 Web 投影」，见 [B：solution-B-thin-fork-harness-service.md](../../2026-12-02T05-07-24.162Z_5a9d2de8-edaf-4ceb-9dae-066d55e3450e/research/solution-B-thin-fork-harness-service.md)。
- 事实基线：Pi **v1.7.0** = `earendil-works/pi` commit `fb0fe823539f6d04850f6e34748c01f01f212e1f`，源码快照在相邻 run `repos/pi-1.7.0/`。
- 标记约定：**【事实】**= 前置静态核验直接支持；**【设计】**= 本文新增的工程决策（不是 Pi/L3 已有接口）；**【假设】**= 估算前提。
- 引用约定：B = 方案 B 文档；P = [pi-1.7.0-fork-seams.md](../../2026-12-02T04-51-25.754Z_f93db736-7949-44ae-8ee6-a82adeda1eca/research/pi-1.7.0-fork-seams.md)；H = [harnessl3-harness-analysis.md](../../2026-12-02T04-51-25.864Z_e0df8ee9-e372-4e36-b09e-10b319a86175/research/harnessl3-harness-analysis.md)；X = [similar-products-experience.md](../../2026-12-02T04-51-25.960Z_538d4a68-0d53-4cb8-8291-c5d209f52423/research/similar-products-experience.md)；O = [总览与推荐](../../2026-12-02T05-07-24.162Z_5a9d2de8-edaf-4ceb-9dae-066d55e3450e/research/solutions-overview-and-recommendation.md)。源码路径除注明外均相对 `packages/coding-agent/`。

---

## 1. 使用说明

### 1.1 票的状态字段

每张票在跟踪系统（或本文件的副本表格）中维护以下字段：

| 字段 | 取值 | 说明 |
|---|---|---|
| `status` | `TODO / READY / IN_PROGRESS / BLOCKED / IN_REVIEW / DONE / ROLLED_BACK` | `READY` 当且仅当全部前置依赖为 `DONE`（决策票还须结论已登记） |
| `owner` | 工程师 ID | 一票一 owner，可结对 |
| `branch` | `feat/B-xx-<slug>` | 从 `downstream/main` 切出 |
| `decision` | 仅决策/PoC 票（B-05/06/07/08/09） | 结论 + 证据链接 + 日期，写入 `research/decisions/B-xx.md`（实施期产物） |
| `estimate / actual` | 人日 | 估算为【假设】，actual 用于校准后续票 |
| `ledger` | patch ledger 条目 ID 列表 | 凡触及上游既有文件必须登记（见 §4.2） |

### 1.2 单票完成定义（DoD）

一张票标记 `DONE` 必须同时满足：

1. **改动可独立合并**：一个 PR 对应一张票（或票内明确拆分的原子提交序列），不夹带其他票的改动。
2. **验收命令全部通过**：票内「验收标准」列出的命令/测试/文档检查在 CI 与本地各跑一次，留存日志（命令 + 退出码 + 关键断言输出），不是截图单证。
3. **上游检查不回归**：`npm ci --ignore-scripts && npm run build && npm run check` 通过；涉及会话/扩展契约的票另跑下游契约测试（§4.4）。
4. **diff guard 通过**：改动面在白名单内，或已在 patch ledger 登记理由/删除条件（§6.1）。
5. **文档同步**：涉及用户可见行为/配置/命令的票更新对应文档；决策票登记结论。
6. **可回滚**：revert 该票合并提交后系统回到前一稳定态；涉及数据格式的票附回滚/备份说明（§8.2）。

### 1.3 推进与回滚规则

- **按 DAG 推进**：执行顺序以 §3 依赖图为准，票号仅是标识。里程碑是分组与闸门，不是额外依赖。
- **决策票先行**：B-07（webfetch）、B-08（L3 数据根）、B-09（模型快照鉴权）是「先验证再实现」票，其结论决定下游实现票的分支；未登记结论不得开始对应实现票。B-05/B-06 是 B 的 go/no-go 闸门，失败则按 O §4 转 C，不在 B 内暗藏第二 runtime。
- **巨票拆分**：实施中若发现某票实际改动超出「一个可独立验收单元」，先拆票（新增 B-xx 并更新 DAG），不得默默膨胀。
- **回滚**：代码回滚 = revert 合并提交 + 重跑验收；发行回滚见 B-37；数据回滚遵守「不对新格式执行破坏性降级」（B §6.6）。任何回滚不得删除 L3 用户技能/历史（O §6.8）。
- **估算纪律**：本文人日为【假设】（2 名熟悉 TS/Pi 的工程师、单用户本机、Web 只读、L3 服务不重写），合计与 B §8 的 33–55 人日对齐；每候选上游版本另留 1–3 人日维护，不计入票估算。

---

## 2. 基线回顾与接缝映射

### 2.1 B 的四层 → v1.7.0 接缝

| 层 | 职责 | v1.7.0 接缝（【事实】） | 加法式改动方式（【设计】） |
|---|---|---|---|
| L1 薄 fork | 发行身份、默认装配、自更新接管 | CLI 是 esbuild 单文件 bundle，workspace 包被内联（`scripts/build-coding-agent-bundle.mjs:84/106`，`validateExternalImports` 拒绝未放行外部导入）；自更新 `PI_SELF_UPDATE_COMMAND`/`selfUpdateCommand`（`src/config.ts:338–345`）；lockstep 发布（`scripts/publish.mjs:34`） | 整仓 fork + `upstream` remote；只改注册行/发行脚本；**新增默认内置扩展必须进 fork 构建，不能只发独立 npm 包**（P §1.6） |
| L2 默认 Harness 扩展 | TUI 主 Harness 流程所有者：绑定、ask 选技能、正文注入、执行闸门、知识维护、同步归档 | 内置扩展注册表 `src/extensions/index.ts`（现有 4 项：llama.cpp/codemode/tool-search/mcp，后 3 者 `replaceable`）；`ExtensionAPI`（`src/core/extensions/types.ts:1646`）：`registerTool`(:1725)、`registerCommand`(:1734)、`ctx.ui.select/confirm/input`(:171/174/177)、`appendEntry`(:1804，custom entry 不进 LLM)、边界 `BoundaryResult{entries?,continue?}`(:1051)；同名工具覆盖内置（`agent-session.ts:3695/3731`，docs/extensions.md:2360）；**扩展不能接管 agent loop**，最近插入点 `turn_end`/`agent_before_settle` 的 `continue:true`（P §2.3） | 新增 `src/extensions/harness/` 薄装配层 + `extensions/index.ts` 加一行 `{name:"harness",factory:...,builtin:true}`；流程/client/资源放独立下游包；**不改** `interactive-mode.ts`、`agent-session.ts`、`core/tools/`、`packages/tui`（上游高 churn，P §7.1/7.3） |
| L3 单写服务 | 知识/归档/选择回执真源；项目结构与技能持久化 | L3 是上下文/技能 CLI + 本机服务 + React Web，**不是 agent runtime**（H §1–2）；`runtime-archive.sqlite` 权威归档、`current-state.sqlite` 同步当前值、`index.sqlite` 派生索引（H §3.2）；CLI `--json` 与已鉴权 `/rpc` 可外部复用，requestId 重放（H §3.3）；服务 127.0.0.1 + Bearer/cookie（H §7） | 进程外复用：扩展经 L3 client（CLI JSON 起步）调同一服务；**禁止扩展直接写 SQLite**；L3 侧新增投影端点/页面也是加法式，在固定下游副本进行；数据根格式以 marker 为准（B-08 决策） |
| L4 只读 Web 投影 | 展示 L3 图/上下文、供应商、模型列表 | Pi RPC 是 stdio JSONL，**无 HTTP/WS**（P §5.2）；会话是追加式 JSONL 树 `id/parentId`（`docs/session-format.md`，`session-manager.ts:183`）；TUI 模型列表读 `modelRuntime.getAvailableSnapshot()`（`interactive-mode.ts:5503`，鉴权过滤细节未追完，P §9.2）；L3 正式 Web 已有 view/SSE/鉴权（H §5–7） | **父会话不走 RPC 自举**（B §2）：同进程扩展适配器把脱敏投影推送 sidecar；Web 复用 L3 React 页面 + 新增 Pi 上下文/供应商/模型页；服务端收窄写白名单，首期只读 |

### 2.2 必须遵守的边界（【事实】，违反即触发重新立项）

1. 扩展不能接管 loop、不能新增 argv 子命令、不能另建终端 renderer（P §2.4；docs/tui.md "Do not create a second terminal renderer inside an extension"）。
2. 8 个内置工具可被同名 `registerTool` 替换且无警告；扩展之间先注册者获胜（P §2.2）。Harness 闸门用 `tool_call` block，不靠替换全部内置工具。
3. Skills：`<available_skills>` 只注入 name/description/location（`skills.ts:379–381`），正文按需 read；优先级 项目>用户>package（回归测试 2781）。「ask 找 skill」= catalog → 宿主模型选择 → 按需加载全文，`/skill:name` 兜底（P §3.5；X 模式 E）。
4. 官方内置扩展仅 4 个；`subagent` 是示例（spawn `pi --mode json -p --no-session`，`examples/extensions/subagent/index.ts:389/498`）；**仓库内无官方 webfetch**（P §3.3–3.4）。
5. L3 单有效技能根 + seed（已有根含空根不覆盖）；Pi 原生 skills 优先级与 L3 根解析不是同一机制，须显式 ID 映射防重复注入（H §4.3；B §4.3）。
6. 发布 fork 必须接管自更新，否则 `pi update` 覆盖回官方包（P §1.6/§7.5）。

### 2.3 新增命名（【设计】，B-10/B-33 可调整但须登记）

| 对象 | 默认名 | 说明 |
|---|---|---|
| 内置扩展 | `builtin:harness` | `src/extensions/harness/`，可被 settings 关闭 |
| 下游扩展包 | `@harnessl3-pi/harness-extension` | 流程状态机、工具、widgets、资源 |
| L3 client 包 | `@harnessl3-pi/l3-client` | CLI JSON 封装 + requestId/恢复 |
| fork 发行 scope | `@harnessl3-pi/pi-coding-agent` 等 | B-33 定稿；lockstep |
| 会话映射 entry | `customType: "harness.binding"` | schema 版本化，见 B-12 |
| 投影 DTO | `PiSessionProjection` / `ProviderModelSnapshot` | 新增设计，见 B-27/B-28 |

---

## 3. 里程碑与依赖总览

### 3.1 里程碑与退出闸门

| 里程碑 | 主题 | 票 | 退出闸门 |
|---|---|---|---|
| **M0** | 基线固定与工程底座 | B-01–B-04 | fork 可构建、CI/diff guard 生效、L3 源固定且隔离环境可用；不动真实用户数据 |
| **M1** | 接缝与三项事实 PoC（决策闸门） | B-05–B-09 | B-05/B-06 通过（否则转 C）；B-07/08/09 结论登记，兜底方案确定 |
| **M2** | 默认 Harness 扩展最小闭环 | B-10–B-17 | 无手工 CLI 完成 start→catalog→select→read→受控执行→sync→close；TUI 展示状态/原因 |
| **M3** | 持久化、恢复与内置 skills | B-18–B-23 | 重启/fork/switch/compaction 不串任务；丢响应可恢复无重复提交；内置种子/升级不覆盖用户修改 |
| **M4** | 扩展接入与观测 | B-24–B-26 | subagent 取消/预算贯通、子 task 不关父 task；fetch 不越权；observation 区分选择与执行 |
| **M5** | 后端投影与只读 Web | B-27–B-32 | Web 看同一 task/batch 与 Pi 上下文/供应商/模型；写请求被服务端拒绝；DTO 零凭据 |
| **M6** | 发布、上游同步演练与整体验收 | B-33–B-38 | 自更新不回官方；候选 tag 重放 + 契约回归通过；故障/回滚演练通过；全局 DoD（§8.1） |

### 3.2 依赖 DAG

> 边 = 「后置票依赖前置票」。所有依赖只引用票号；图无环（已用脚本校验，见 §9）。

```mermaid
flowchart TD
  subgraph M0[M0 基线与工程底座]
    B01[B-01 fork 与基线] --> B02[B-02 构建与 CI]
    B02 --> B03[B-03 ledger 与 diff guard]
    B04[B-04 L3 源固定与隔离环境]
  end
  subgraph M1[M1 接缝与事实 PoC]
    B05[B-05 事件时序 PoC]
    B06[B-06 widgets 可行性 PoC]
    B07[B-07 webfetch 决策]
    B08[B-08 L3 数据根决策]
    B09[B-09 模型快照鉴权 PoC]
  end
  subgraph M2[M2 最小闭环]
    B10[B-10 扩展骨架与默认装配]
    B11[B-11 L3 client]
    B12[B-12 绑定与状态机]
    B13[B-13 用户问询工具]
    B14[B-14 ask 技能主链路]
    B15[B-15 执行闸门与有限续跑]
    B16[B-16 TUI 状态视图]
    B17[B-17 端到端闭环验收]
  end
  subgraph M3[M3 持久化恢复与内置 skills]
    B18[B-18 requestId 对账恢复]
    B19[B-19 会话生命周期恢复]
    B20[B-20 知识维护与 sync]
    B21[B-21 内置 skills 种子]
    B22[B-22 skills 升级与自定义根]
    B23[B-23 三层备份与数据根隔离]
  end
  subgraph M4[M4 扩展接入与观测]
    B24[B-24 subagent 包装]
    B25[B-25 webfetch 实现]
    B26[B-26 Pi observation adapter]
  end
  subgraph M5[M5 投影与只读 Web]
    B27[B-27 同进程投影桥]
    B28[B-28 provider/model DTO]
    B29[B-29 sidecar 投影端点]
    B30[B-30 Web L3 与上下文页]
    B31[B-31 Web 供应商/模型页]
    B32[B-32 Web 鉴权收窄]
  end
  subgraph M6[M6 发布同步与验收]
    B33[B-33 发行身份与自更新]
    B34[B-34 发布流水线]
    B35[B-35 上游 tag 重放演练]
    B36[B-36 故障注入与跨平台]
    B37[B-37 灰度与回滚]
    B38[B-38 首版整体验收]
  end
  B02 --> B05
  B02 --> B06
  B02 --> B09
  B04 --> B08
  B03 --> B10
  B05 --> B10
  B06 --> B10
  B04 --> B11
  B08 --> B11
  B10 --> B12
  B11 --> B12
  B10 --> B13
  B12 --> B14
  B13 --> B14
  B12 --> B15
  B12 --> B16
  B14 --> B17
  B15 --> B17
  B16 --> B17
  B17 --> B18
  B17 --> B19
  B17 --> B20
  B10 --> B21
  B04 --> B21
  B21 --> B22
  B08 --> B23
  B17 --> B24
  B07 --> B25
  B10 --> B25
  B17 --> B26
  B26 --> B27
  B09 --> B27
  B27 --> B28
  B27 --> B29
  B29 --> B30
  B28 --> B31
  B29 --> B31
  B29 --> B32
  B10 --> B33
  B33 --> B34
  B02 --> B34
  B03 --> B35
  B34 --> B35
  B17 --> B36
  B24 --> B36
  B25 --> B36
  B26 --> B36
  B32 --> B36
  B33 --> B37
  B34 --> B37
  B36 --> B37
  B18 --> B38
  B19 --> B38
  B20 --> B38
  B22 --> B38
  B23 --> B38
  B30 --> B38
  B31 --> B38
  B35 --> B38
  B36 --> B38
  B37 --> B38
```

### 3.3 关键路径与并行泳道

**关键路径**（按票估算下限约 14 人日、上限约 21 人日；总预算 35–55 人日）：

```text
B-01 → B-02 → B-05 → B-10 → B-12 → B-14 → B-17 → B-26 → B-27 → B-29 → B-32 → B-36 → B-37 → B-38
```

含义：事件时序 PoC（B-05）与主链路（B-12/B-14）是最早的阻塞点；观测→投影→鉴权收窄（B-26/B-27/B-29/B-32）是 Web 侧最长链。2 人并行不能简单折半自然日（O §7）。

**可并行泳道**【设计】：

| 泳道 | 票序列 | 并行窗口 |
|---|---|---|
| S1 Pi fork/扩展 | B-01→02→03→05/06→10→12→14/15/16→17→19/20→24/26 | 主线 |
| S2 L3/知识 | B-04→08→11→（汇入 B-12）→18/21→22/23 | B-04/B-08/B-11 与 S1 的 M0/M1 并行；B-21 可与 M2 后段并行 |
| S3 决策/控制面 | B-07、B-09（M1 并行）→28→31；B-29→30/32 | B-07/B-09 不占主线；Web 页在 B-29 后并行 |
| S4 发行/同步 | B-33→34→35→37 | B-33/B-34 可在 M2 后提前启动（依赖已满足），B-35 需 CI 稳定 |

### 3.4 票索引（38 张）

| ID | 标题 | 里程碑 | 依赖 | 估算（人日） |
|---|---|---|---|---:|
| B-01 | fork 仓库与基线固定 | M0 | — | 0.5 |
| B-02 | 下游构建与 CI 骨架 | M0 | B-01 | 1–1.5 |
| B-03 | patch ledger 与 CI diff guard | M0 | B-02 | 0.5–1 |
| B-04 | L3 源固定与隔离运行环境 | M0 | — | 0.5–1 |
| B-05 | 扩展事件时序 PoC（go/no-go） | M1 | B-02 | 1.5–2 |
| B-06 | TUI widgets 主界面可行性 PoC | M1 | B-02 | 0.5–1 |
| B-07 | webfetch 官方性与候选审查（决策） | M1 | — | 0.5–1 |
| B-08 | L3 数据根 loose/packed 核验（决策） | M1 | B-04 | 0.5–1 |
| B-09 | 模型快照鉴权过滤 PoC（决策） | M1 | B-02 | 0.5–1 |
| B-10 | Harness 扩展骨架与默认装配 | M2 | B-03, B-05, B-06 | 1–1.5 |
| B-11 | L3 client（CLI JSON + requestId） | M2 | B-04, B-08 | 1.5–2 |
| B-12 | 会话↔task 绑定与业务状态机 | M2 | B-10, B-11 | 1.5–2 |
| B-13 | 用户问询工具与取消/超时语义 | M2 | B-10 | 0.5–1 |
| B-14 | ask 找 skill 主链路（catalog→select→read） | M2 | B-12, B-13 | 1.5–2 |
| B-15 | 执行闸门与有限续跑 | M2 | B-12 | 1–1.5 |
| B-16 | TUI Harness 状态视图与命令 | M2 | B-12 | 0.5–1 |
| B-17 | M2 端到端闭环验收 | M2 | B-14, B-15, B-16 | 0.5–1 |
| B-18 | requestId 对账与故障恢复 | M3 | B-17 | 1–1.5 |
| B-19 | 会话生命周期恢复（compaction/fork/switch） | M3 | B-17 | 1.5–2 |
| B-20 | 知识维护与 freshness/sync 流程 | M3 | B-17 | 1.5–2 |
| B-21 | 内置 skills 种子与 manifest | M3 | B-10, B-04 | 1–1.5 |
| B-22 | 内置 skills 升级与自定义根策略 | M3 | B-21 | 1–1.5 |
| B-23 | 三层备份与数据根隔离 | M3 | B-08 | 0.5–1 |
| B-24 | subagent 官方示例包装 | M4 | B-17 | 1.5–2.5 |
| B-25 | webfetch 实现（按 B-07 决策） | M4 | B-07, B-10 | 1.5–2.5 |
| B-26 | Pi observation adapter | M4 | B-17 | 1–1.5 |
| B-27 | 同进程投影桥 | M5 | B-26, B-09 | 1.5–2 |
| B-28 | provider/model 脱敏 DTO 与端点 | M5 | B-27 | 1–1.5 |
| B-29 | sidecar 投影存储与只读 API | M5 | B-27 | 1–1.5 |
| B-30 | Web L3 页面复用与 Pi 上下文页 | M5 | B-29 | 1–1.5 |
| B-31 | Web 供应商/模型页 | M5 | B-28, B-29 | 0.5–1 |
| B-32 | Web 鉴权收窄与只读化 | M5 | B-29 | 1–1.5 |
| B-33 | 发行身份与自更新接管 | M6 | B-10 | 1–1.5 |
| B-34 | bundle/lockstep 发布流水线 | M6 | B-33, B-02 | 0.5–1 |
| B-35 | 上游候选 tag 重放演练 | M6 | B-03, B-34 | 1–2 |
| B-36 | 故障注入与跨平台验收 | M6 | B-17, B-24, B-25, B-26, B-32 | 1–1.5 |
| B-37 | 灰度发布与回滚预案 | M6 | B-33, B-34, B-36 | 0.5–1 |
| B-38 | 首版整体验收与文档 | M6 | B-18, B-19, B-20, B-22, B-23, B-30, B-31, B-35, B-36, B-37 | 0.5–1 |

合计 **35–55 人日**【假设】，与 B §8（33–55）一致；下限略高因 M0 工程底座单列。每候选上游版本另留 1–3 人日（B §8），不计入上表。

---

## 4. 全局工程约束（适用于所有票）

### 4.1 上游同步策略（摘要，详见 §6）

- 整仓 fork + `upstream` remote；不可变基线引用 `baseline/v1.7.0`（commit `fb0fe823…`）。**不从旧 scope `@mariozechner/*` 开始**（O §2.1）。
- `downstream/main` 为已发布线，功能分支 `feat/B-xx-*` 独立；候选 tag 在临时 `sync/<tag>` 重放下游提交，**不 rebase 公共发布线**（B §6.2）。
- 冲突优先保留上游实现，把下游改动重放到加法文件；每轮记录 upstream SHA/改动文件数/冲突解决时间/契约失败/补丁删除（B §6）。
- 实施前复核官方新 tag（G8）；设计证据仍固定 v1.7.0。

### 4.2 分支与提交粒度

- 一票一 PR；PR 内原子提交（注册行、新目录、发行脚本各自独立提交），便于 `sync/<tag>` 重放与 `range-diff`。
- **patch ledger**（`docs/downstream/patch-ledger.md`，实施期创建）：凡触及上游既有文件，登记 `{票号, 路径, 理由, 测试, 删除条件, 上游替代能力}`。补丁文件仅作审计导出，不手工维护第二套 vendor diff（B §6.1）。
- 禁止顺手重构上游文件；禁止把下游能力铺进 `agent-core`/`pi-tui`（H §8）。

### 4.3 改动面白名单（diff guard 强制，B-03 实现）

| 类别 | 路径 | 规则 |
|---|---|---|
| 允许新增 | `src/extensions/harness/**`、`src/modes/<name>/**`（仅闸门批准后）、下游包目录、`scripts/downstream/**`、`docs/downstream/**`、发行资源 | 自由 |
| 允许小改（须 ledger） | `src/extensions/index.ts`（注册行）、`src/main.ts`（mode 分支，仅闸门后）、`src/cli/args.ts`（Mode 取值，仅闸门后）、`scripts/build-coding-agent-bundle.mjs`、`scripts/publish.mjs`/`sync-versions.js`、`package.json`（命名/版本）、`install-lock/**` | 每处登记 |
| **禁改** | `src/modes/interactive/interactive-mode.ts`、`src/core/agent-session.ts`、`src/core/tools/**`、`packages/tui/**`、`src/core/session-manager.ts`、`src/core/extensions/types.ts` | guard 直接失败；确需改 → 暂停 B 扩张，重评 C/A（B §6；P §7.1） |

### 4.4 测试与 CI

- **上游门槛**（复用，P §7.4）：`npm ci --ignore-scripts` → `npm run build` → `npm run check`（biome/pinned-deps/runtime-deps/ts-imports/entry-graphs/install-lock/tsc/browser-smoke）→ 相关上游测试。
- **下游契约测试**（新增 `npm run test:harness`，B-10 起建）：事件顺序、闸门、requestId 重放、恢复对账、skills 种子/升级、投影脱敏、Web 只读。用例清单见 H §9.3 与 B §9。
- **L3 正式测试**（副本 + 临时 `HARNESSL3_HOME`）：`tests/v1/{task-cli,skills,packed-storage,history-recovery,request-recovery,freshness,web-auth,web-projection}.test.mjs`（H §9.3）。不用原型 `server/*.mjs` 代替正式验收（H §1.1）。
- **矩阵**：Windows（长路径 `core.longpaths=true`，G9）+ macOS + Linux；Node 版本：Pi 按上游要求，L3 独立 Node **24.12–24.x** 进程（H §1.2），不混用运行时。
- 验收证据 = 命令日志 + 测试断言 + 产物哈希（B §9.7）。

### 4.5 版本发布与自更新

- 独立发行名称/命令/安装根；lockstep 版本（`scripts/publish.mjs:34` 强制），内部依赖精确 pin，`check:pinned-deps` 通过。
- **接管 `PI_SELF_UPDATE_COMMAND`/`selfUpdateCommand`**（`config.ts:338–345`）：自更新指向下游渠道；未知安装方式禁用自更新而非冒险覆盖（B §6.5）。B-33/B-34 落实。
- Pi 升级不自动触发 L3 DB 迁移；L3/skills 版本单独 pin（B §6.6）。

### 4.6 数据与安全不变量（O §6）

1. 父 TUI 的 `AgentSession` 是唯一推理/活动模型状态；不为 Web 起同名 RPC 镜像进程。
2. L3 controller 单写；重试带同 requestId，丢响应先 `request status`；不双写 DB。
3. 技能选择≠执行；缺正文/失败/取消不得标「已应用/已成功」。
4. 写成功→freshness pending，不自动 verified；外部 URL/网页内容不自动提升为事实。
5. Web 首期只读，服务端收窄写白名单；loopback + Host/Origin + 鉴权；凭据不进页面/日志/SSE/URL/localStorage。
6. 可停用、可回滚；普通 Pi fallback 须用户显式选择；停用不删历史。

---

## 5. Ticket 清单

> 每张票格式：目标 / 前置依赖 / 改动接缝与文件 / 实施步骤 / 验收标准 / 风险与回滚 / 估算 / 产出物。
> 「新增」脚本/测试/文档为【设计】，实施时创建；上游既有路径为【事实】锚点。

### M0 · 基线固定与工程底座

#### B-01 · fork 仓库与基线固定
- **目标**：建立可复现的整仓 fork 与不可变上游基线，确定分支模型。
- **前置依赖**：—
- **改动接缝/文件**：fork `earendil-works/pi`；`git remote add upstream`；tag `baseline/v1.7.0`；`docs/downstream/branching.md`（新增）。
- **实施步骤**：
  1. 复核官方最新 release/npm（G8），记录与 v1.7.0 的差异；设计基线仍 pin `fb0fe823539f6d04850f6e34748c01f01f212e1f`。
  2. fork 整仓；`git config core.longpaths true`（Windows，G9）； clone 失败时用 codeload tarball 导入并保留 tag（P §0 取源教训）。
  3. 建 `baseline/v1.7.0`（指向上游 commit）、`downstream/main`（发布线）、`feat/*` 约定；写分支/合并/重放规则。
  4. 登记上游 remote、基线 SHA、取源方式到 `docs/downstream/baseline.md`。
- **验收标准**：`git rev-parse baseline/v1.7.0` == `fb0fe823…`；`git remote -v` 含 upstream；`docs/downstream/baseline.md` 含 SHA/取源/复核日期；Windows  checkout 无长路径错误。
- **风险与回滚**：clone pack 损坏（G9）→ tarball 兜底；本票纯仓库操作，回滚 = 删除下游分支/重建 fork。
- **估算**：0.5 人日。**产出物**：fork 仓库、基线 tag、branching/baseline 文档。

#### B-02 · 下游构建与 CI 骨架
- **目标**：fork 可构建出单文件 bundle，CI 复用上游门槛并加下游冒烟。
- **前置依赖**：B-01
- **改动接缝/文件**：`.github/workflows/downstream-ci.yml`（新增）；复用根 `package.json` build 顺序与 `scripts/build-coding-agent-bundle.mjs`。
- **实施步骤**：
  1. 本地跑 `npm ci --ignore-scripts && npm run build && npm run check`，记录基线耗时与产物。
  2. CI：三平台矩阵（Windows 含 longpaths）；步骤 = install→build→check→上游 scoped tests→bundle 产物校验（`dist/bundle/cli.js` 存在、`validateExternalImports` 无未放行外部导入）。
  3. 加下游冒烟：`node dist/bundle/cli.js --version`、`--list-models`（离线/mock）、`--mode rpc` 启动即关。
  4. 缓存 npm/构建产物；失败日志归档。
- **验收标准**：CI 三平台绿；bundle 校验脚本退出码 0；冒烟命令日志留存；`npm run check` 全项通过。
- **风险与回滚**：上游 check 很重导致 CI 慢 → 分层（PR 跑 build+check+冒烟，nightly 跑全测试）；回滚 = revert workflow。
- **估算**：1–1.5 人日。**产出物**：downstream-ci workflow、冒烟脚本、基线构建日志。

#### B-03 · patch ledger 与 CI diff guard
- **目标**：把「加法式改动」变成机器强制，建立补丁台账。
- **前置依赖**：B-02
- **改动接缝/文件**：`scripts/downstream/diff-guard.mjs`（新增）、`docs/downstream/patch-ledger.md`（新增）、CI 接入。
- **实施步骤**：
  1. 实现 guard：对照 `baseline/v1.7.0` 计算 diff 路径；按 §4.3 白名单分类；禁改路径命中即失败；允许小改路径必须在 ledger 有对应条目（票号/理由/删除条件）。
  2. ledger 模板 + 校验（每条含测试与上游替代能力字段）。
  3. CI 在 build 前跑 guard；输出改动面统计（新增/小改/禁改计数）作为同步成本度量。
  4. 自测：构造越界 diff  fixture，断言 guard 失败；合法加法 diff 断言通过。
- **验收标准**：`node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0` 对当前树通过；越界 fixture 失败；CI 集成生效；ledger 模板评审通过。
- **风险与回滚**：guard 误报阻塞开发 → 提供 `--explain` 与临时豁免（须 ledger 登记）；回滚 = revert。
- **估算**：0.5–1 人日。**产出物**：diff-guard 脚本、ledger、CI 检查项。

#### B-04 · L3 源固定与隔离运行环境
- **目标**：固定 HarnessL3 可复现版本，建立不触碰真实用户数据的隔离环境。
- **前置依赖**：—（与 B-01 并行）
- **改动接缝/文件**：`I:/AI/HarnessL3` 只读快照 → 工作副本；`docs/downstream/l3-baseline.md`（新增）；临时 `HARNESSL3_HOME`。
- **实施步骤**：
  1. 对源工作树关键文件计算 SHA-256（H 报告已存选定 hash），固定副本/下游分支；登记版本 `0.1.10`、许可、依赖锁（H §1.1–1.2）。
  2. 副本 `npm ci`（Node 24.12–24.x）+ `npm run build`；`node bin/harnessl3.mjs --help` 冒烟。
  3. 建临时数据根（`HARNESSL3_HOME` 指向隔离目录）与测试工作区；验证 `resolveDataRoot` 优先级（`--data-dir` > env > 平台默认，H §3.2）。
  4. 写隔离规程：禁止指向真实数据根；正式测试只在副本跑。
- **验收标准**：副本构建成功；`--help` 退出码 0；隔离根初始化成功且真实根未被写入（前后 hash 对比）；l3-baseline.md 含 hash/许可/Node 版本。
- **风险与回滚**：源工作树可变（H §9.2）→ 以固定副本为准；Node 版本不符 → 独立运行时，不与 Pi 混用；回滚 = 删除副本/临时根。
- **估算**：0.5–1 人日。**产出物**：L3 固定副本、隔离环境、l3-baseline 文档。

### M1 · 接缝与三项事实 PoC（决策闸门）

#### B-05 · 扩展事件时序 PoC（go/no-go）
- **目标**：用运行时证据证明扩展事件足以驱动主 Harness 流程，否则转 C。
- **前置依赖**：B-02
- **改动接缝/文件**：临时 PoC 扩展（不进发布）；`turn_end`/`agent_before_settle`（`runner.ts:1048`、`agent-session.ts:951/2102`）、`tool_call` block、`context`/`before_provider_request`；模拟 provider。
- **实施步骤**：
  1. 项目副本 + 临时 agent-dir + 模拟 provider（禁真实凭据/用户数据，B §9.1）。
  2. 最小扩展：注入 catalog 上下文 → 模型经工具提交选择 → 读取正文（stub L3）→ 一次受控文件操作 → 边界 `continue:true` 追加有限步骤 → 结束。
  3. 记录完整事件轨迹（输入/工具/边界/续跑次数）；注入重入、乱序、模型不按目录选取、无限续跑企图，断言闸门与预算生效。
  4. 结论写 `research/decisions/B-05.md`：时序是否足够、重入防护是否成立、是否转 C。
- **验收标准**：事件轨迹日志含边界调用与 `continue` 计数；故障注入用例全部断言通过；无无限续跑；结论文档登记并由第二人评审。
- **风险与回滚**：**B 的最大闸门**——若时序不足/重入不可控 → 按 O §4 转 C，不悄悄复制官方 TUI；PoC 代码不合并发布线。
- **估算**：1.5–2 人日。**产出物**：PoC 扩展、事件轨迹、go/no-go 决策。

#### B-06 · TUI widgets 主界面可行性 PoC
- **目标**：证明 `ctx.ui.*` 局部 UI 能承载主 Harness 视图；不足则触发「新 mode 闸门」或转 C。
- **前置依赖**：B-02
- **改动接缝/文件**：`ctx.ui.setWidget/setStatus/setHeader/setFooter/custom`（`types.ts:169` 起；docs/tui.md）；主题 token（`ctx.ui.theme`）。
- **实施步骤**：
  1. PoC widget 展示：绑定状态、阶段、所选技能与原因、待核验标记、错误/取消提示。
  2. 验证键盘焦点、滚动、与官方 transcript/editor 共存；暗/亮主题 token 渲染。
  3. 列出 widgets 无法表达的主视图需求（若有）；评估「新增 `src/modes/harness/` + `args.ts`/`main.ts` 分支」的维护量（P §8.2），作为重新估算闸门，**不是首期承诺**（B §3）。
- **验收标准**：widget 在 interactive 模式正常渲染/交互的录屏或终端日志 + 组件快照；能力缺口清单（可为空）；结论登记。
- **风险与回滚**：缺口大 → 新 mode 闸门（扩大 UI 维护量，重估）或转 C；不得复制整个 InteractiveMode 称薄 fork（B §3）。
- **估算**：0.5–1 人日。**产出物**：widget PoC、能力缺口清单、决策。

#### B-07 · webfetch 官方性与候选审查（决策票）
- **目标**：先验证再实现——确定 fetch 能力来源与官方身份表述，给默认兜底。
- **前置依赖**：—（M1 并行）
- **改动接缝/文件**：只读核查 `repos/pi-1.7.0/`（`packages/**`、`apps/**`、`docs/**`）、pi.dev 文档/gallery、社区 `pi-web-access`；`research/decisions/B-07.md`（新增）。
- **实施步骤**：
  1. 复核官方仓库/文档是否存在 webfetch 实现或背书（P §3.4 已证仓库内无；G2 要求继续标「待确认」，不得宣称官方推荐）。
  2. 审查社区候选 `pi-web-access`：锁版本、许可证、依赖树、可执行脚本、安全面（SSRF、私网重定向、超大响应、超时、编码、凭据泄漏）。
  3. 三选一结论：(a) 找到官方背书证据→按官方接入；(b) 候选通过审查→锁版本/许可/依赖接入；(c) 均不成立→**默认兜底：自建最小 fetch custom tool**（B-25 实现）。
  4. 登记结论与证据；更新用户文档措辞（不冒称官方 webfetch）。
- **验收标准**：决策文档含检索范围/关键词/候选审查表/结论；若选 (b) 附版本锁与许可清单；兜底路径明确。
- **风险与回滚**：供应链风险（扩展=用户权限代码，X §4.6）→ 审查不通过即自建；决策可随上游证据更新重开。
- **估算**：0.5–1 人日。**产出物**：B-07 决策、候选审查表、B-25 实现分支选择。

#### B-08 · L3 数据根 loose/packed 核验（决策票）
- **目标**：先验证再实现——确认真实数据根格式与恢复/迁移策略，防止误删权威 SQLite。
- **前置依赖**：B-04
- **改动接缝/文件**：只读检查真实数据根 marker（`registry.json`、`runtime-format.json`、`current-state.format`）；副本跑 `tests/v1/packed-storage.test.mjs`、`history-recovery.test.mjs`；`research/decisions/B-08.md`。
- **实施步骤**：
  1. **只读**打开真实数据根，记录 format marker/schemaVersion，判定 loose（journal.jsonl/snapshots/blobs）还是 packed（`runtime-archive.sqlite`，packed-sqlite/1）（H §3.2；G5）。
  2. 在隔离副本分别初始化 packed 新根（`initializeNewPackedRoot`）与 loose 旧根，跑恢复测试；验证「marker 在而库丢失时拒绝静默恢复绑定」。
  3. 审计离线迁移脚本 `scripts/v1/migrate-packed-storage.mjs`（不默认执行）；确定备份/迁移/回滚策略。
  4. 结论：以 marker 为准的读写/备份策略；**默认兜底：真实根只读、新根走 packed 初始化、迁移单独演练不默认执行、三种 SQLite 分责（archive 权威/current-state 同步值/index 可重建）**。
- **验收标准**：决策文档含真实根 marker 证据（脱敏路径）、副本恢复测试日志、迁移演练结论；L3 正式测试在副本通过。
- **风险与回滚**：误判格式→误删权威数据（H §9.2）→ 兜底策略强制；任何迁移先备份到独立数据根（B-23）。
- **估算**：0.5–1 人日。**产出物**：B-08 决策、数据根格式证据、备份/迁移策略。

#### B-09 · 模型快照鉴权过滤 PoC（决策票）
- **目标**：先验证再实现——追清 `getAvailableSnapshot()` 鉴权过滤，确定 DTO 语义，防「已配置≠可调用」误标。
- **前置依赖**：B-02
- **改动接缝/文件**：`src/core/model-runtime.ts`（`getAvailableSnapshot`:508、`getProviderAuthStatus`/`isUsingOAuth`/`listCredentials`:544–655）；`interactive-mode.ts:5503`（只读参照）；`research/decisions/B-09.md`。
- **实施步骤**：
  1. 静态追踪 snapshot 构建全过程（availability 刷新、鉴权过滤），补 P §9.2 缺口（G6）。
  2. 运行时实验：配置无凭据/过期凭据/有效凭据 provider（mock），对比 `getAvailableSnapshot()` 与 `getProviderAuthStatus()` 输出。
  3. 确定 DTO 字段语义：available/configured/unknown 三态、配置来源、刷新时间；**默认兜底：不把「已配置凭据」显示成「已验证可调用」，需要完整 unavailable 列表时另作目录适配，不仅凭 available models 推定所有供应商**（B §4.4）。
  4. 结论登记，供 B-27/B-28 实现。
- **验收标准**：决策文档含源码追踪路径 + 实验对照表；DTO 语义评审通过；兜底标注规则明确。
- **风险与回滚**：过滤细节随上游变化 → 契约测试锁定语义（B-28），上游升级重跑（B-35）。
- **估算**：0.5–1 人日。**产出物**：B-09 决策、DTO 语义规范。

### M2 · 默认 Harness 扩展最小闭环

#### B-10 · Harness 扩展骨架与默认装配
- **目标**：建立下游扩展包 + fork 薄装配层，默认加载且可开关，进入 bundle。
- **前置依赖**：B-03, B-05, B-06
- **改动接缝/文件**：新增 `src/extensions/harness/index.ts`（薄装配）；`src/extensions/index.ts` 加一行 `{name:"harness",factory:harnessExtension,builtin:true}`；下游包 `@harnessl3-pi/harness-extension`（流程/client/资源）；`scripts/build-coding-agent-bundle.mjs`（如需放行外部依赖，须 ledger）。
- **实施步骤**：
  1. 建下游包骨架（状态机/工具/widgets 占位），fork 装配层只做 import + 注册。
  2. `extensions/index.ts` 注册；settings 以 `builtin:harness` 引用，`-builtin:harness` 可关闭（P §3.2）。
  3. 构建 bundle，确认扩展被内联（**不能只发独立 npm 包**，P §1.6）；`validateExternalImports` 通过。
  4. 建 `npm run test:harness` 契约测试骨架（事件顺序/注册/开关）。
- **验收标准**：`npm run build && npm run check` 通过；`pi config` 列出 `builtin:harness`；关闭后不加载；bundle 含扩展代码（产物 grep/哈希）；diff guard 通过（仅注册行小改 + 新目录）。
- **风险与回滚**：装配层膨胀→坚持薄装配，流程在下游包；回滚 = revert 注册行 + 删目录。
- **估算**：1–1.5 人日。**产出物**：扩展骨架、注册补丁（ledger）、契约测试骨架。

#### B-11 · L3 client（CLI JSON + requestId）
- **目标**：扩展进程外复用 L3 单写服务的稳定客户端。
- **前置依赖**：B-04, B-08
- **改动接缝/文件**：下游包 `@harnessl3-pi/l3-client`（新增）；L3 CLI `--json` 契约（`cli/main.ts`、`docs/spec/contracts/`）；服务发现/独占沿用原 controller（H §3.3）。
- **实施步骤**：
  1. 封装 `task start/select/read/close/handoff`、`request status`、`model validate`、`sync verify`；保留 exitCode/requestId/partial/schemaVersion（H §3.3）。
  2. 超时语义：CLI 超时只停止等待，服务端可能已提交 → 先 `request status` 再决定重试（H §3.3）。
  3. Node 24.12–24.x 独立运行时调用（子进程），不与 Pi 运行时耦合；stdout/stderr 分离。
  4. 契约测试：同 requestId 重放不重复提交；丢响应恢复；无效 catalog/modelRevision 变化报错。
- **验收标准**：client 单测 + 对隔离 L3 服务的集成测试通过；`tests/v1/task-cli.test.mjs`、`request-recovery.test.mjs` 在副本通过；超时/重放断言留存。
- **风险与回滚**：L3 非稳定 SDK（H §9.2）→ 只走 CLI JSON 公开契约，不直接 import core；回滚 = 停用 client，扩展进等待态。
- **估算**：1.5–2 人日。**产出物**：l3-client 包、契约测试。

#### B-12 · 会话↔task 绑定与业务状态机
- **目标**：建立 Pi session ↔ L3 worktree/task/batch 映射与串行状态机。
- **前置依赖**：B-10, B-11
- **改动接缝/文件**：下游扩展；`appendEntry("harness.binding", …)`（`types.ts:1804`，custom entry 不进 LLM）；`session_start`/`session_before_switch/fork/compact/tree` 钩子（`types.ts:1651–1678`）。
- **实施步骤**：
  1. 定义版本化映射 schema【设计】：`{schemaVersion, piSessionId, branchLeafId, worktreeId, taskId, batchId, archiveHash, stateVersion, requestId}`（B §4.1）。
  2. 状态机：未绑定→目录已获取→选择已归档→正文已读取→执行中→待同步→已结束；另有等待用户/失败/暂停；扩展串行队列管理。
  3. 输入处理：解析 worktree，恢复/创建 task，复用有效绑定；无绑定阻止执行阶段并提示修复；**不在 input hook 递归调用同一 prompt**（B §4.1）。
  4. L3 是任务回执真源，Pi 是模型上下文真源；重启时与 L3 receipt 对账（细化在 B-18/B-19）。
- **验收标准**：状态迁移单测全覆盖（含非法迁移拒绝）；绑定 entry 写入 JSONL 且不进 LLM 上下文（导出断言）；无绑定执行被闸门拒绝；契约测试通过。
- **风险与回滚**：状态机与 hook 重入 → 串行队列 + 显式闸门（B-15）；回滚 = revert，绑定 entry 保留可读。
- **估算**：1.5–2 人日。**产出物**：绑定 schema、状态机、迁移测试。

#### B-13 · 用户问询工具与取消/超时语义
- **目标**：把 Pi 原生问询接缝包装为 Harness 工具，处理接入同意/实质未决选择。
- **前置依赖**：B-10
- **改动接缝/文件**：`ctx.ui.confirm/select/input`（`types.ts:171/174/177`）；下游扩展新增问询工具；不照搬 Codex/Claude 工具名（H §8）。
- **实施步骤**：
  1. 注册 `harness_ask_user` 工具【设计】：包装 confirm/select/input，返回结构化选择。
  2. 取消/无 UI/超时 → 进入等待或失败态，**绝不默认同意**（B §4.3）。
  3. 非交互模式（print/json/rpc）降级：无 UI 时返回明确「需要用户确认」错误，不静默通过。
  4. 测试：取消、超时、无 UI、正常选择四路径。
- **验收标准**：四路径断言通过；取消不被视作授权（H §9.3）；rpc 模式下经 `extension_ui_request` 桥接或明确降级（P §5.2）。
- **风险与回滚**：问询被滥用为默认同意 → 代码级断言 + 评审；回滚 = revert 工具注册。
- **估算**：0.5–1 人日。**产出物**：问询工具、语义测试。

#### B-14 · ask 找 skill 主链路（catalog→select→read）
- **目标**：实现「ask 找 skill」的事实形态：catalog → 宿主模型选择 → L3 select → read 正文 → 注入。
- **前置依赖**：B-12, B-13
- **改动接缝/文件**：下游扩展工具 `harness_skill_catalog/select/read`【设计】；L3 `TaskService.route/select/readFiles`（H §2.2/4.2）；`context`/`before_provider_request` 注入；`/skill` 兜底命令（`registerCommand`）。
- **实施步骤**：
  1. catalog 阶段：取 L3 catalog（name/description/ID），经上下文注入给模型；**不是 embedding 服务，不强制先问用户**（B §4.3）。
  2. select 阶段：模型经工具提交 skill IDs/stage/reason；L3 校验 catalog/model revision，冻结选中字节；返回 selection receipt。
  3. read 阶段：`task read` 取正文/附件，按 hash 注入模型；**仅有 receipt 不算应用技能**（B §4.1）。
  4. 歧义/授权 → B-13 问询；显式 `/harness-skill <id>` 兜底；Pi 原生 skills 与 L3 catalog 建立显式 ID 映射，防重复注入（H §4.3）。
  5. 触发规则：每轮重判；同 goal/target 且版本适用复用正文；切换 stage 保留旧 batch；丢正文读归档（H §4.1）。
- **验收标准**：端到端用例：catalog→select→read→注入可关联（hash 一致）；缺正文禁止进入受控执行；catalog 变更/空根/冲突/ask 取消注入用例通过（B §9.3）；无重复注入断言。
- **风险与回滚**：模型不按目录选取 → 显式工具 + 闸门，不把提示词当可靠调度（B §7）；回滚 = revert，L3 历史不丢。
- **估算**：1.5–2 人日。**产出物**：ask 主链路工具、注入/选择测试。

#### B-15 · 执行闸门与有限续跑
- **目标**：工具执行经业务闸门校验；边界续跑有限、可预算。
- **前置依赖**：B-12
- **改动接缝/文件**：`tool_call`（block/改 input/terminate，`types.ts:1483`）；`turn_end`/`agent_before_settle` 返回 `BoundaryResult{continue:true}`（`types.ts:1051`；`runner.ts:1048`）。
- **实施步骤**：
  1. 闸门：执行阶段工具调用前校验状态（正文已读取、绑定有效、权限允许）；不满足 → block + 修复提示。
  2. 续跑：边界最多追加有限未完成步骤；续跑次数/预算为产品配置【设计】，数值由 B-05 PoC 定；**绝不无限 `continue:true`**（B §4.1）。
  3. 防重入：同一 prompt 不在 input hook 递归；续跑与用户输入互斥。
  4. 测试：未授权执行被 block；预算耗尽停止；乱序/重入注入。
- **验收标准**：闸门/预算/重入断言通过；事件轨迹显示续跑计数上限；`npm run test:harness` 相关用例绿。
- **风险与回滚**：闸门过严阻塞正常流 → 配置化 + 明确错误；回滚 = revert 闸门（保留状态机）。
- **估算**：1–1.5 人日。**产出物**：闸门、续跑预算、故障注入测试。

#### B-16 · TUI Harness 状态视图与命令
- **目标**：主流程状态在 TUI 可见、可操作。
- **前置依赖**：B-12
- **改动接缝/文件**：`ctx.ui.setWidget/setStatus`（B-06 验证的能力）；`registerCommand`/`registerShortcut`；主题 token。
- **实施步骤**：
  1. widget 展示：绑定、阶段、所选技能与原因、待核验/错误标记；status 显示当前 task/batch。
  2. 命令：`/harness status`、`/harness bind`、`/harness skill <id>`、`/harness fallback`（显式切普通 Pi，O §6.8）。
  3. 复杂图留 Web（H §5.2）；TUI 只放摘要与导航。
  4. 暗/亮主题、窄终端降级测试。
- **验收标准**：widget/命令在 interactive 模式可用（终端日志/快照）；fallback 须显式确认且不伪装已归档；主题 token 无硬编码色。
- **风险与回滚**：widgets 能力不足 → 回到 B-06 闸门；回滚 = revert UI 注册。
- **估算**：0.5–1 人日。**产出物**：状态 widget、命令、UI 测试。

#### B-17 · M2 端到端闭环验收
- **目标**：产品化最小闭环，作为 M2 退出闸门。
- **前置依赖**：B-14, B-15, B-16
- **改动接缝/文件**：集成测试（新增 `test/harness/e2e-min-loop.test.ts`）；临时 agent-dir/HARNESSL3_HOME；模拟 provider。
- **实施步骤**：
  1. 场景：输入任务 → 无手工 L3 CLI 完成 start→catalog→select→read→一次受控文件操作→sync→close（B §9.2）。
  2. TUI 展示状态/原因；导出 JSONL、receipt、状态迁移轨迹；Web 看同一 task/batch（Web 完整验收在 M5，此处用 L3 现有 view 验证关联）。
  3. 断言：正文/回执/实际结果可关联；无手工 CLI；关闭在结束条件成立后执行，不因模型文本「完成」就关闭（B §4.1）。
- **验收标准**：e2e 用例通过并留存命令日志/产物哈希；轨迹含完整状态迁移；关联断言（toolCallId↔observation↔receipt）通过。
- **风险与回滚**：闭环不成立 → 回查 B-05 结论，必要时转 C；本票为验收票，不改产品代码（除修复集成缺陷）。
- **估算**：0.5–1 人日。**产出物**：e2e 用例、闭环验收证据、M2 闸门结论。

### M3 · 持久化、恢复与内置 skills

#### B-18 · requestId 对账与故障恢复
- **目标**：跨系统非原子提交下可恢复、无重复。
- **前置依赖**：B-17
- **改动接缝/文件**：l3-client `request status`；扩展恢复逻辑；L3 `/requests/:id`（H §7.1）。
- **实施步骤**：
  1. 稳定 requestId 贯穿 select/read/persist/close；提交后崩溃 → 重启同 requestId 查询恢复（B §4.1）。
  2. 注入：提交后丢响应、杀 Pi、杀服务；断言无重复 L3 提交、未知不盲重试（B §9.4）。
  3. 对账：重启时 Pi 绑定 entry ↔ L3 receipt 比对，不一致进修复态。
- **验收标准**：故障注入用例通过；`tests/v1/request-recovery.test.mjs` 副本通过；对账日志留存。
- **风险与回滚**：丢响应误重试→重复提交（B §7）→ 先查 status 强制；回滚 = revert 恢复逻辑（保留 requestId 字段）。
- **估算**：1–1.5 人日。**产出物**：恢复/对账逻辑、故障注入测试。

#### B-19 · 会话生命周期恢复（compaction/fork/switch）
- **目标**：会话树操作后绑定正确、旧分支不污染。
- **前置依赖**：B-17
- **改动接缝/文件**：`session_before_switch/fork/compact/tree`、`session_compact` 钩子；`appendEntry` 映射；compaction 草稿（`types.ts:1651–1678`）。
- **实施步骤**：
  1. switch/fork/tree 后重绑定；旧分支选择不能污染新分支（B §4.1）。
  2. compaction 保留引用并按需重读正文，不保证全文永驻；压缩后 taskId 可恢复（H §9.3）。
  3. 重启后关联正确；父子 task 隔离（子 task 关闭不关父 task，与 B-24 联测）。
  4. 测试：compaction/fork/switch/重启矩阵。
- **验收标准**：矩阵用例通过；JSONL 树（id/parentId）解析断言绑定叶子正确；压缩后正文按需重读可验证。
- **风险与回滚**：compaction 丢绑定（H §8）→ 引用持久化 + 重读；回滚 = revert，历史 entry 保留。
- **估算**：1.5–2 人日。**产出物**：生命周期恢复逻辑、矩阵测试。

#### B-20 · 知识维护与 freshness/sync 流程
- **目标**：代码变更→知识维护→验证→proof 的受控流程。
- **前置依赖**：B-17
- **改动接缝/文件**：Pi 文件工具结果事件（`tool_result`）；L3 freshness（`core/freshness.ts`）、`model validate`/`model maintain`/`sync verify`（H §3.1）。
- **实施步骤**：
  1. 文件写成功 → 触发 freshness **pending**，不直接 verified（B §4.2）。
  2. 维护阶段：Pi 普通文件工具改 `.harness/model/**/*.c4|likec4`、`evidence.json`、`aliases.json`、`project.json`；保留稳定 UUID 与 fact/human/inference 状态；Markdown 附件是补充，不替换 LikeC4（B §4.2）。
  3. validate / `sync verify` → 记录 proof；外部 URL 证据 hash/observedAt 不假定已抓取（H §3.1）。
  4. 不在终端渲染热路径跑 LikeC4/SQLite 重活（B §7）。
- **验收标准**：`tests/v1/freshness.test.mjs` 副本通过；写成功→pending→verify→proof 轨迹断言；snapshot 模式不冒充 verified（H §9.3）。
- **风险与回滚**：把工具成功当语义验证 → 状态机强制分离；回滚 = revert 流程钩子。
- **估算**：1.5–2 人日。**产出物**：知识维护流程、freshness 联测。

#### B-21 · 内置 skills 种子与 manifest
- **目标**：发行版捆绑已审查 Agent Skills，单根 seed，健康检查。
- **前置依赖**：B-10, B-04
- **改动接缝/文件**：L3 `skills/`（7 类 27 方法，H §4.3）、`seedSkills`；下游包资源 + manifest【设计】；`skills/LICENSE`/`UPSTREAM.md`。
- **实施步骤**：
  1. 审查种子技能许可/来源/可执行脚本；锁版本/hash manifest（B §4.3）。
  2. 首次安装种子到 L3 单有效根；**已有根（含空根）不覆盖**（H §4.3）。
  3. 内置技能清单 + 安装健康检查命令（`/harness skills check`【设计】）。
  4. quick 等正文的验证限制不得覆盖项目验收与上级规则（B §4.3；H §9.2）。
- **验收标准**：`tests/v1/skills.test.mjs` 副本通过；空根不被覆盖断言；manifest hash 校验通过；许可清单评审。
- **风险与回滚**：技能越权/许可风险（B §7）→ 审查 + 锁版本；回滚 = 移除种子资源，不删用户根。
- **估算**：1–1.5 人日。**产出物**：种子 manifest、健康检查、许可清单。

#### B-22 · 内置 skills 升级与自定义根策略
- **目标**：发行升级不静默覆盖用户修改；自定义根语义清晰。
- **前置依赖**：B-21
- **改动接缝/文件**：seed/升级逻辑；`HARNESS_SKILLS_ROOT`/项目 `skills.root`/dataRoot 解析（H §4.3）；Pi 原生 skills 映射。
- **实施步骤**：
  1. 升级用显式差异确认 + 三方合并；修改过的 skill 不静默覆盖；历史始终读捕获字节（B §4.3）。
  2. 用户选自定义有效根时明确显示 builtin 被替代/禁用，不宣称自动叠加（B §4.3）。
  3. Pi 原生 skills 可分发入口说明，但 L3 方法库只由 L3 catalog 路由；显式 ID 映射防重复注入（B §4.3）。
  4. 测试：升级冲突、自定义根、空根、重复注入。
- **验收标准**：升级/冲突用例通过；自定义根提示断言；无重复注入；归档字节不变断言。
- **风险与回滚**：静默覆盖用户技能（X 模式 E 反例）→ 差异确认强制；回滚 = 恢复升级前备份（B-23）。
- **估算**：1–1.5 人日。**产出物**：升级策略、冲突测试、根语义文档。

#### B-23 · 三层备份与数据根隔离
- **目标**：Pi JSONL / 项目知识 / L3 机器根分别备份，可恢复。
- **前置依赖**：B-08
- **改动接缝/文件**：备份脚本（新增 `scripts/downstream/backup.mjs`）；L3 数据根（B-08 策略）；`.harness/`；Pi sessions 目录。
- **实施步骤**：
  1. 三层分别备份：Pi JSONL、项目知识文件、L3 机器数据根；不双写 DB（B §4.2）。
  2. 恢复演练：备份恢复到独立数据根；验证 archive/current-state/index 分责（index 可重建，current-state 不可随意丢，H §3.2）。
  3. 升级/回滚前自动备份钩子（供 B-37 调用）。
- **验收标准**：备份/恢复脚本在隔离根通过；恢复后 `tests/v1/history-recovery.test.mjs` 通过；三层产物哈希留存。
- **风险与回滚**：误删权威 SQLite → B-08 兜底 + 备份强制；回滚 = 用备份恢复独立根。
- **估算**：0.5–1 人日。**产出物**：备份脚本、恢复演练证据。

### M4 · 扩展接入与观测

#### B-24 · subagent 官方示例包装
- **目标**：把 v1.7.0 官方 subagent 示例包装为随发行版分发的已审查扩展。
- **前置依赖**：B-17
- **改动接缝/文件**：`examples/extensions/subagent/index.ts:389/498`（spawn `pi --mode json -p --no-session`）；下游包装扩展；fork 可执行文件解析。
- **实施步骤**：
  1. 固定示例源码快照，审查后包装；**子进程命令解析到自有 fork 确定可执行文件，避免 PATH 命中官方版**（B §5）。
  2. 子任务独立 task + handoff，显式继承允许的上下文/权限/预算；子 task 关闭不关父 task（B §5）。
  3. 限制递归/并发；共享 checkout 首期串行写；隔离 worktree/补丁合并另行测试（不在首版）。
  4. 父取消传播 Windows 子进程树；`--no-session` 下子执行审计额外归档，不误称天然持久化（B §5）。
- **验收标准**：子代理超时/Windows 取消用例通过；无遗留子进程断言；父子 task 隔离断言；审计归档可查。
- **风险与回滚**：PATH 命中官方版→身份混淆（B §5）→ 绝对路径解析 + 断言；回滚 = 停用包装扩展。
- **估算**：1.5–2.5 人日。**产出物**：subagent 包装、取消/预算测试、审计归档。

#### B-25 · webfetch 实现（按 B-07 决策）
- **目标**：提供受控网页抓取能力，外部内容为不可信证据。
- **前置依赖**：B-07, B-10
- **改动接缝/文件**：按 B-07 结论：审查通过的社区包（锁版本）或自建最小 fetch custom tool（`registerTool`）；下游扩展。
- **实施步骤**：
  1. 若 B-07 选 (b)：锁版本/许可/依赖接入并复跑安全审查；若 (c)：自建最小 fetch（URL 校验、超时、大小上限、编码处理）。
  2. 防护：SSRF、重定向至私网、超大内容/超时、类型/编码、凭据泄漏（B §5）。
  3. 返回正文标为不可信证据；不执行网页指令；不自动写 verified 知识（B §5）。
  4. 测试：私网重定向、巨响应、超时、编码、凭据泄漏扫描。
- **验收标准**：安全用例全部断言通过；外部内容不标 verified；DTO/日志零凭据；版本锁/许可清单（若用候选）。
- **风险与回滚**：供应链/SSRF（B §7）→ 审查 + 防护强制；回滚 = 停用 fetch 工具（hidden 重注册，P §2.2）。
- **估算**：1.5–2.5 人日。**产出物**：fetch 工具/接入、安全测试、来源登记。

#### B-26 · Pi observation adapter
- **目标**：从 Pi 结构化事件生成执行观测，区分选择与实际执行。
- **前置依赖**：B-17
- **改动接缝/文件**：`tool_result`/`message_end` 事件；`toolCallId` 关联（`docs/message-types.md:165`）；L3 `ObservationManager`（`core/observation.ts`，无 Pi 适配器，H §2.2）。
- **实施步骤**：
  1. 新增 Pi adapter【设计】：工具结果关联 toolCallId，保存 execution observation；失败/取消/缺事件明确 unknown/partial（B §4.1）。
  2. **不伪造 Codex/Claude 日志**（H §8）；复用 L3 observation 存储语义。
  3. 与 B-14 选择回执关联：selection receipt ≠ execution observation。
  4. 测试：成功/失败/取消/部分执行/缺事件五路径。
- **验收标准**：五路径断言通过；observation 与 JSONL toolResult 按 ID 关联可验证；L3 Web 可显示执行状态（联测 B-30）。
- **风险与回滚**：把选择当执行（O §6.3）→ 显式分离断言；回滚 = revert adapter。
- **估算**：1–1.5 人日。**产出物**：Pi observation adapter、关联测试。

### M5 · 后端投影与只读 Web

#### B-27 · 同进程投影桥
- **目标**：扩展内适配器把脱敏会话/模型投影推送 sidecar，父会话不走 RPC 自举。
- **前置依赖**：B-26, B-09
- **改动接缝/文件**：下游扩展适配器【设计】；`session.subscribe` 事件；`modelRuntime.getAvailableSnapshot()`（只读）；L3 client 投影推送。
- **实施步骤**：
  1. 推送内容：会话标识、模型快照版本、branch、工具结果摘要、已提交 entries 游标（B §4.4）。
  2. owner epoch/seq/时间戳/stale 标识；断线标 stale（B §7）。
  3. 脱敏：凭据不进投影（O §6.7）；按 B-09 语义标 available/configured/unknown。
  4. 测试：断线/重连、seq 单调、脱敏扫描。
- **验收标准**：投影推送集成测试通过；凭据零泄漏扫描；stale 标识断言；不新建第二 session/模型状态（O §6.1）。
- **风险与回滚**：投影过期被误认实时（B §7）→ epoch/seq/stale 强制；回滚 = 停推送，Web 标 stale。
- **估算**：1.5–2 人日。**产出物**：投影桥、脱敏/重连测试。

#### B-28 · provider/model 脱敏 DTO 与端点
- **目标**：输出供应商/模型只读 DTO，语义按 B-09。
- **前置依赖**：B-27
- **改动接缝/文件**：投影 DTO `ProviderModelSnapshot`【设计】：providerId/modelId/显示名/能力/窗口/可用状态/配置来源/刷新时间；sidecar 只读端点。
- **实施步骤**：
  1. 实现 DTO 映射（同 runtime 快照，不自己解析 models.json，P §4.4）。
  2. 三态语义 + 「已配置≠已验证可调用」标注（B-09 兜底）。
  3. 需要完整 unavailable 列表时另作目录适配，不仅凭 available models 推定（B §4.4）。
  4. 契约测试：字段完整性、脱敏、语义标注。
- **验收标准**：DTO 契约测试通过；零凭据；语义标注与 B-09 决策一致；上游升级重跑（B-35）。
- **风险与回滚**：鉴权过滤随上游漂移（G6）→ 契约锁定；回滚 = revert DTO 版本。
- **估算**：1–1.5 人日。**产出物**：DTO 规范、端点、契约测试。

#### B-29 · sidecar 投影存储与只读 API
- **目标**：L3 服务新增投影存储与只读 API，复用现有鉴权/SSE。
- **前置依赖**：B-27
- **改动接缝/文件**：L3 下游副本 `service/main.ts` 新增投影 ingest（Bearer，仅本机扩展）+ 只读端点；`/events` SSE 复用（H §7.1）；投影表【设计】。
- **实施步骤**：
  1. 新增投影写入端点（加法式，ledger 登记 L3 侧改动）；只存投影与关联，不写权威归档（B §4.4）。
  2. 只读 API：按 session/worktree/task/batch 查投影；重连先取快照再续订阅（B §4.4）。
  3. token 增量可合并丢弃，持久终态不能丢；断线 stale。
  4. 测试：`tests/v1/web-projection.test.mjs` 扩展用例；快照/续订阅一致性。
- **验收标准**：投影端点集成测试通过；重连快照一致；终态不丢断言；L3 单写纪律不破坏（archive 不被投影写）。
- **风险与回滚**：投影成第二套状态（X §5.1）→ 只读投影 + 关联强制；回滚 = 移除端点，Web 降级。
- **估算**：1–1.5 人日。**产出物**：投影端点、存储、一致性测试。

#### B-30 · Web L3 页面复用与 Pi 上下文页
- **目标**：Web 展示 L3 图/归档正文/选择原因 + Pi 当前上下文。
- **前置依赖**：B-29
- **改动接缝/文件**：L3 `web/`（StructurePanel/HistoryPanel/SkillLane，H §5.2）；新增 Pi 上下文页【设计】；`view(worktree,task,batch)` + SSE seq。
- **实施步骤**：
  1. 复用 L3 view/SSE 显示图、归档正文、选择原因；保留 seq/batch 历史。
  2. 新增 Pi 当前上下文页：读 B-29 投影；**L3 packet、Pi 模型实际上下文、历史原始会话三者分别标识**（B §4.4）。
  3. 会话定位：Pi session ↔ task/batch 双向 ID 关联（H §5.2）。
  4. 测试：历史 view 用归档 model/catalog，不拿当前覆盖过去（H §5.1）。
- **验收标准**：页面渲染验证（`web/verify-*.mjs` 参照）；三标识断言；历史/当前不混淆；SSE 刷新正确。
- **风险与回滚**：浏览器独立驱动推理（O §6.1）→ 只读强制；回滚 = 隐藏新页（服务端仍只读）。
- **估算**：1–1.5 人日。**产出物**：Pi 上下文页、复用验证、标识测试。

#### B-31 · Web 供应商/模型页
- **目标**：展示供应商/模型列表与可用状态。
- **前置依赖**：B-28, B-29
- **改动接缝/文件**：L3 `web/` 新增页【设计】；读 B-28 DTO。
- **实施步骤**：
  1. 列表：providerId/modelId/显示名/能力/窗口/可用状态/来源/刷新时间。
  2. 三态标注 + stale 显示；不显示凭据；不提供切换/写配置入口（首期只读，B §4.4）。
  3. 测试：脱敏扫描、stale、空列表/错误态。
- **验收标准**：页面验证通过；零凭据；只读（无写请求）；与 TUI `/model` 快照同源一致（B-09）。
- **风险与回滚**：误标可调用（G6）→ B-09 兜底标注；回滚 = 隐藏页。
- **估算**：0.5–1 人日。**产出物**：供应商/模型页、脱敏测试。

#### B-32 · Web 鉴权收窄与只读化
- **目标**：服务端收窄写白名单，本机最小权限。
- **前置依赖**：B-29
- **改动接缝/文件**：L3 `service/main.ts`/`controller.ts`/`web-access.ts`（H §7）；写白名单收窄【设计】。
- **实施步骤**：
  1. 服务端删除/拒绝原有 task 写白名单（start/select/query/read/close 等），**不仅隐藏按钮**（B §4.4；H §5.2）。
  2. loopback + Host/Origin + Bearer/cookie 校验保留；链接过期、跨 target 边界测试。
  3. 明确本机单用户模型，不开放公网/多租户（现有 cookie 无每项目 ACL，H §7.2；G5）。
  4. 测试：`tests/v1/web-auth.test.mjs` + 跨 Origin/过期链接/写拒绝用例。
- **验收标准**：写请求被服务端拒绝（403/401 断言）；跨 Origin 拒绝；过期链接拒绝；web-auth 测试通过。
- **风险与回滚**：权限过大（B §7）→ 收窄强制；回滚 = 恢复白名单须显式决策（默认不恢复）。
- **估算**：1–1.5 人日。**产出物**：只读化补丁、鉴权测试、安全说明。

### M6 · 发布、上游同步演练与整体验收

#### B-33 · 发行身份与自更新接管
- **目标**：独立发行身份，`pi update` 不回官方包。
- **前置依赖**：B-10
- **改动接缝/文件**：`package.json`（命名/版本，lockstep）；`src/config.ts:338–345`（`PI_SELF_UPDATE_COMMAND`/`selfUpdateCommand`）；安装根/命令名【设计】。
- **实施步骤**：
  1. 定稿发行 scope/命令/安装根（§2.3 默认名可调整，登记 ledger）。
  2. 接管自更新：指向下游渠道；未知安装方式禁用自更新而非冒险覆盖（B §6.5）。
  3. 测试：`pi update` 后仍为 fork 版本（断言包名/版本）；官方包不被拉回。
- **验收标准**：自更新测试通过；`--version` 显示下游身份；install-lock 指向下游包；ledger 登记。
- **风险与回滚**：自更新覆盖回官方（P §1.6）→ 接管强制 + 测试；回滚 = revert 发行补丁。
- **估算**：1–1.5 人日。**产出物**：发行身份补丁、自更新测试。

#### B-34 · bundle/lockstep 发布流水线
- **目标**：可复现下游发布产物。
- **前置依赖**：B-33, B-02
- **改动接缝/文件**：`scripts/publish.mjs`/`sync-versions.js`（lockstep:34/:4）；`scripts/build-coding-agent-bundle.mjs`；`install-lock/`；下游 release workflow（新增）。
- **实施步骤**：
  1. 版本策略：下游版本号与上游基线映射（如 `1.7.0+harness.N`【设计】）；lockstep 校验通过。
  2. `node scripts/publish.mjs --dry-run`；产物哈希/CHANGELOG/install-lock 生成。
  3. CI 发布 job：build→check→test→dry-run→（手动批准）发布到下游渠道。
- **验收标准**：dry-run 通过；lockstep/pinned-deps 检查通过；产物哈希留存；发布流程文档。
- **风险与回滚**：混用 Pi 子包版本（P §7.2）→ lockstep 强制；回滚 = 撤回下游 tag/产物。
- **估算**：0.5–1 人日。**产出物**：发布流水线、dry-run 证据、版本策略。

#### B-35 · 上游候选 tag 重放演练
- **目标**：证明 fork 可持续跟随上游。
- **前置依赖**：B-03, B-34
- **改动接缝/文件**：`sync/<tag>` 临时分支；`git range-diff`；CI diff guard + 契约测试；`docs/downstream/sync-log.md`（新增）。
- **实施步骤**：
  1. 选下一候选稳定 tag（实施时定）；`git fetch upstream --tags`；临时 `sync/<tag>` 从新 tag 重放下游提交（rebase/cherry-pick），**不 rebase 公共发布线**（B §6.2）。
  2. `range-diff` 对照旧队列；冲突优先上游实现，薄桥迁移。
  3. 跑上游 `npm ci --ignore-scripts`/build/check/scoped tests + 下游契约/事件顺序/UI/恢复测试。
  4. 人工审查 extensions/types、session-format、模型快照语义、bundle/install-lock 改动（即使无文本冲突，B §6.4）。
  5. 记录 upstream SHA/改动文件数/冲突解决时间/契约失败/补丁删除；评估 ledger 删除条件。
- **验收标准**：重放后 CI 绿；契约用例全通过；sync-log 完整；自更新仍指向 fork（B-33 回归）。
- **风险与回滚**：上游大改（P §7.1 churn）→ 若需持续改高 churn 核心，暂停 B 扩张重评 C/A（B §6）；回滚 = 丢弃 sync 分支。
- **估算**：1–2 人日。**产出物**：sync 分支、range-diff、sync-log、回归证据。

#### B-36 · 故障注入与跨平台验收
- **目标**：全链路故障/性能/三平台稳定性。
- **前置依赖**：B-17, B-24, B-25, B-26, B-32
- **改动接缝/文件**：故障注入套件（新增）；隔离数据根；三平台 CI。
- **实施步骤**：
  1. 注入：杀 Pi/杀服务/断网/丢响应/大项目/长历史；断言恢复、无重复、无遗留子进程（B §9.4–9.5）。
  2. Windows 进程树取消、长路径、Node 24 隔离；macOS/Linux 对照。
  3. 性能测量：LikeC4/SQLite 大历史吞吐/延迟（不在渲染热路径）；记录基线，不先重构（B §7）。
  4. sidecar 离线：Harness 暂停，用户可显式切普通 Pi，不假装已归档（B §7）。
- **验收标准**：故障矩阵用例通过；三平台 CI 绿；性能基线报告（数值留存）；离线降级断言。
- **风险与回滚**：性能不达标 → 测量后再考虑 worker/队列，不先大重构（B §7）；回滚 = 按票 revert。
- **估算**：1–1.5 人日。**产出物**：故障套件、跨平台报告、性能基线。

#### B-37 · 灰度发布与回滚预案
- **目标**：可灰度、可回滚，不破坏历史。
- **前置依赖**：B-33, B-34, B-36
- **改动接缝/文件**：下游灰度渠道【设计】；回滚脚本；B-23 备份钩子。
- **实施步骤**：
  1. 灰度：小范围下游渠道发布，收集契约/故障指标后合入发布线并打下游 tag（B §6.6）。
  2. 回滚：旧二进制前验证会话格式可读性；必要时恢复升级前备份到独立数据根；**不对新格式执行破坏性降级**（B §6.6）。
  3. 停用扩展/回滚后 L3 历史未丢断言（B §9.7）。
  4. 演练：发布→灰度→回滚全流程一次。
- **验收标准**：灰度/回滚演练日志；回滚后会话可读、L3 历史完整；备份恢复独立根成功。
- **风险与回滚**：格式降级破坏历史 → 可读性验证强制；回滚本身即本票产出。
- **估算**：0.5–1 人日。**产出物**：灰度/回滚预案、演练证据。

#### B-38 · 首版整体验收与文档
- **目标**：全局 DoD 核验，交付首版文档与缺口登记。
- **前置依赖**：B-18, B-19, B-20, B-22, B-23, B-30, B-31, B-35, B-36, B-37
- **改动接缝/文件**：`docs/downstream/`（用户/运维文档）；`research/decisions/` 汇总；整体归档 `research/`（G10）。
- **实施步骤**：
  1. 逐条核验 §8.1 全局 DoD，留存证据索引。
  2. 用户文档：安装/自更新、主流程、ask/skills、Web 只读、fallback、备份/回滚。
  3. 更新缺口登记（§7）：已关闭/仍开放项；webfetch 官方性、L3 数据根、鉴权三项决策结论归档。
  4. 整体归档前置报告与本文（跨 run 相对链接需保持目录布局，G10）。
- **验收标准**：§8.1 清单全绿；文档评审通过；缺口登记更新；归档链接可定位。
- **风险与回滚**：DoD 未达 → 不开首版，回查对应票；本票为验收票。
- **估算**：0.5–1 人日。**产出物**：首版验收报告、用户/运维文档、缺口登记、归档。

---

## 6. 上游同步专章

### 6.1 CI diff guard（B-03 实现，持续生效）

- 对照 `baseline/v1.7.0` 计算改动路径，按 §4.3 三类处置：允许新增 / 允许小改（须 ledger）/ 禁改（失败）。
- 每次 PR 输出改动面统计（新增/小改/禁改计数、触及上游文件列表），作为同步成本度量。
- ledger 条目缺字段（理由/测试/删除条件/上游替代能力）即失败。
- 豁免须显式登记且限期；禁改路径无豁免。

### 6.2 上游 merge 演练流程（B-35，每候选 tag）

```bash
git fetch upstream --tags
git switch -c sync/vX.Y.Z upstream/vX.Y.Z   # 临时分支，从新 tag 起
# 重放下游提交（rebase/cherry-pick），不 rebase 公共发布线
git range-diff baseline/v1.7.0..downstream/main sync/vX.Y.Z~N..sync/vX.Y.Z
npm ci --ignore-scripts && npm run build && npm run check
npm run test:harness                          # 下游契约
# L3 副本正式测试（临时 HARNESSL3_HOME）
```

- 冲突原则：优先保留上游实现，把下游改动重放到加法文件；薄桥迁移。
- 人工审查（即使无文本冲突）：`extensions/types.ts`、`session-format`、模型快照语义、bundle/install-lock（B §6.4）。
- 记录：upstream SHA、改动文件数、冲突解决时间、契约失败、补丁删除情况。**不承诺自动零冲突**（B §6）。

### 6.3 冲突热点清单（【事实】P §7.1，近 3 月提交数）

| 路径 | 提交数 | 纪律 |
|---|---:|---|
| `src/modes/interactive/interactive-mode.ts` | 93 | **禁改**；UI 需求走 widgets 或新 mode 闸门 |
| `src/core/tools/` | 50 | **禁改**；工具行为走同名覆盖/闸门 |
| `src/core/agent-session.ts` | 47 | **禁改**；流程走扩展事件 |
| `src/core/extensions/types.ts` | 30 | **禁改**；契约变化人工审查 |
| `src/main.ts` | 24 | 仅新 mode 闸门后小改（ledger） |
| `src/core/session-manager.ts` | 18 | **禁改**；会话格式不碰 |
| `packages/tui/src/tui.ts` | 13 | **禁改**；复用组件 |
| `src/extensions/index.ts` | 2 | 注册行小改（ledger），低冲突接缝 |

### 6.4 扩展边界纪律

- 流程/工具/UI/资源全部在扩展层；fork 只保留注册/发行/必要小补丁。
- 不接管 loop、不另建 renderer、不新增 argv 子命令（P §2.4）。
- 新 mode 是受控扩张：须 B-06 闸门证明 widgets 不足，新增 `src/modes/<name>/` + `args.ts`/`main.ts` 分支，重新估算；出现大面积私有组件依赖按 C 重新立项（O §4）。
- 若开始持续修改高 churn 核心 → 暂停 B 扩张，重评 C/A（B §6）。

### 6.5 跟随版本节奏

- 历史节奏【事实】：约 8 周 11 版、近 3 月 3770 提交（P §7.1）；每候选稳定 tag 评估一次，预留 1–3 人日维护【假设】。
- 不追逐每个 patch；按下游契约稳定性选择候选 tag；重大架构变动另估。
- 公开无 coding-agent 完整 fork 长期同步 playbook（X §4.1，G7）；同步能力靠本项目小补丁 + 回归验证自证，不冒称官方支持。
- Pi 升级不自动触发 L3 DB 迁移；L3/skills 单独 pin（B §6.6）。

---

## 7. 风险与未决项（承接缺口，每项给处置票号）

| # | 风险/未决项 | 来源 | 处置票 / 决策点 | 默认兜底 |
|---|---|---|---|---|
| R1 | hook 时序/重入/模型不按目录选取，B 可行性未运行时证明 | G1；B §7 | **B-05**（go/no-go）、B-06、B-15、B-17 | 时序不足 → 转 C，不暗藏第二 runtime |
| R2 | **webfetch 官方性未确认**；社区候选非官方背书 | G2；P §3.4 | **B-07**（决策）→ B-25 | 自建最小 fetch custom tool；措辞不冒称官方 |
| R3 | **L3 真实数据根 loose/packed 未确认**；误删权威 SQLite | G5；H §9.2 | **B-08**（决策）→ B-23 | 真实根只读、marker 为准、新根 packed、迁移单独演练 |
| R4 | **`getAvailableSnapshot()` 鉴权过滤未追到底** | G6；P §9.2 | **B-09**（决策）→ B-28 | 三态 DTO +「已配置≠已验证」标注 |
| R5 | Web cookie 无每项目 ACL，本机全局会话 | G5；H §7.2 | B-32 | loopback 只读；远程/多租户另立项 |
| R6 | 无公开 fork 长期同步 playbook | G7；X §4.1 | B-03、B-35、§6 | 小补丁 + 契约回归自证；不承诺零冲突 |
| R7 | Pi/L3 非原子提交、丢响应 | B §7 | B-11、B-18 | 同 requestId + 先查 status，未知不盲重试 |
| R8 | sidecar 离线 / Node 不兼容 | B §7；H §1.2 | B-04、B-36 | 独立 Node 24 进程；Harness 暂停，显式切普通 Pi |
| R9 | LikeC4/SQLite 耗时阻塞 TUI | B §7；H §9.2 | B-20、B-36 | 不在渲染热路径；队列/背压/分页；测量后再 worker |
| R10 | 扩展供应链/技能越权 | B §7；X §4.6 | B-07、B-21、B-25 | 锁版本/审查许可/脚本；扩展=用户权限代码非沙箱 |
| R11 | 投影过期被误认实时 | B §7；X §5.1 | B-27、B-29 | epoch/seq/stale；Web 不反写 JSONL |
| R12 | 内置 skills 静默覆盖用户修改 | H §4.3；X 模式 E | B-21、B-22 | 单根 seed 不覆盖；升级差异确认/三方合并 |
| R13 | Windows 长路径 clone 损坏 | G9；P §0 | B-01、B-02 | `core.longpaths`；codeload tarball 兜底 |
| R14 | pi.dev latest 文档漂移 / 新 tag | G8 | B-01、B-35 | 实施前复核；设计证据固定 v1.7.0 |
| R15 | OMP 精确分叉基点/最后同步未确认；仅静态审阅 | G3/G4 | 不阻断 B（仅借鉴，O §2）；B-38 登记 | 不移植 OMP 内核；不用其发布流程证明跟随能力 |
| R16 | 跨 run 相对链接分发断链 | G10 | B-38 | 整体归档 research/ 保持目录布局 |
| R17 | quick skill 验证限制与项目验收冲突 | H §9.2 | B-21、B-22 | 上级规则优先；技能正文不绕过验收 |
| R18 | 自更新覆盖回官方包 | P §1.6 | B-33、B-34 | 接管 `PI_SELF_UPDATE_COMMAND`；未知安装方式禁用 |

**决策点汇总**：M1 结束须有 B-05/B-06 go/no-go 与 B-07/B-08/B-09 三项结论；任一「先验证」票结论未登记，对应实现票不得开始。

---

## 8. 整体验收与首版范围

### 8.1 全局 DoD（B-38 核验，对应用户目标）

| 用户目标 | 验收证据 | 票 |
|---|---|---|
| TUI 主 Harness 流程 | 无手工 CLI 完成 start→catalog→select→read→受控执行→sync→close；TUI 展示状态/原因/问询/取消 | B-14/15/16/17 |
| 项目结构与知识持久化 | `.harness` LikeC4/evidence/aliases 维护 + 归档；写成功→pending→verify→proof；三层备份可恢复 | B-20/23 |
| ask 找 skill | catalog→模型选择→select 回执→read 正文/hash 注入；缺正文不执行；`/skill` 兜底 | B-14 |
| skills 内置 | 种子 manifest + 单根 seed（空根不覆盖）+ 升级差异确认 + 健康检查 | B-21/22 |
| 接入官方推荐扩展包 | subagent 官方示例包装（fork 可执行文件、取消/预算/审计）；fetch 按 B-07 决策（不冒称官方） | B-24/25 |
| 后端 + Web 展示 | Web 看同一 task/batch、L3 图/上下文、供应商/模型列表；三标识区分；只读；零凭据 | B-27–32 |
| fork 可持续跟随上游 | diff guard + ledger + 候选 tag 重放 + 契约回归 + 自更新不回官方 | B-03/33/34/35 |
| 可停用/可回滚 | 显式 fallback；停用不删历史；回滚不破坏格式 | B-16/37 |

全局门槛：上游 `npm ci --ignore-scripts && npm run build && npm run check` 绿；下游契约 + L3 正式测试（副本）绿；三平台 CI 绿；故障/恢复/回滚演练通过；验收证据为命令日志/断言/产物哈希（B §9.7）。

### 8.2 灰度与回滚

- 灰度：下游渠道小范围发布 → 指标核验 → 合入 `downstream/main` + 下游 tag（B-37）。
- 代码回滚：revert 票合并提交 + 重跑验收。
- 发行回滚：旧二进制前验证会话格式可读性；必要时恢复升级前备份到独立数据根；不对新格式破坏性降级（B §6.6）。
- 数据回滚：L3 历史/用户技能始终保留；停用扩展不删历史（O §6.8）。

### 8.3 明确不在首版（避免范围蔓延）

- 新增 CLI mode（除非 B-06 闸门批准并重估）；多会话分屏/替换终端内核。
- Web 写操作/切换模型/写配置；浏览器独立驱动 agent；远程/多租户/公网暴露。
- 子代理隔离 worktree 并行写/补丁合并（另行测试）；同进程多 agent（SDK 自建）。
- 向量库/语义检索服务；OMP 全量功能克隆、Rust/LSP/DAP 迁移。
- SDK 宿主主路径（C 为备选，仅 B 闸门失败时启用）；L3 服务重写/进程内移植。
- 自动零冲突上游同步承诺；性能优化先于测量。

---

## 9. 本文档的验证状态

- **已验证（静态）**：通读 B/O/P/H/X 五份前置报告；核对 v1.7.0 源码锚点（`extensions/index.ts` 四内置扩展、`main.ts:110/1042–1085` 分派、`args.ts:11` Mode 联合、`config.ts:338–345` 自更新、subagent `index.ts:389/498`、bundle `external/validateExternalImports`、`types.ts:171–177/1051/1804` UI/边界/appendEntry）。
- **结构自检**：38 张票 ID 唯一、依赖仅引用票号、DAG 无环、里程碑顺序与依赖一致、估算合计 35–55 人日（与 B §8 对齐）；关键路径与 §3.3 一致。
- **未验证**：本文是规划，未实现代码、未安装依赖、未运行 fork/L3；所有人日为【假设】；运行时兼容性须按 M1 PoC 与各票验收证明。前置报告通过其既定验收不代表本规划已获实施验收。