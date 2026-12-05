# 方案 B 实施 Ticket 摘要 / 实施索引（plan-b-tickets-digest）

- **来源**：`docs/plan-b-tickets.md`（957 行，38 票，状态「实施规划，未执行」，日期 2026-12-02）。本文件为只读提取，**未修改原文**。
- **生成日期**：2026-12-02（Asia/Shanghai）。
- **基线**：Pi **v1.7.0** = `earendil-works/pi` commit `fb0fe823539f6d04850f6e34748c01f01f212e1f`；方案 B =「薄 fork + 默认 Harness 扩展 + L3 单写服务 + 只读 Web 投影」。
- **路径约定**（沿用原文）：Pi 源码路径除注明外均相对 `packages/coding-agent/`；L3 路径相对 HarnessL3 固定副本。标记 **【事实】**=前置静态核验支持；**【设计】**=本文新增工程决策（非 Pi/L3 已有接口）；**【假设】**=估算前提。
- **引用代号**（原文定义）：B=方案 B 文档；P=pi-1.7.0-fork-seams；H=harnessl3-harness-analysis；X=similar-products-experience；O=总览与推荐。**注意**：这五份报告及 `repos/pi-1.7.0/` 快照经原文跨 run 相对链接引用，本机 `I:/AI` 下未找到对应目录（见 §6.4），本摘要仅依据原文提取。
- **编号消歧**：原文 §3.3 并行泳道编号 S1–S4 与本摘要 §6.1 独立评审建议 S1–S8 是两套不同编号，勿混淆。

---

## 1. 结论摘要

- **38 张票**（B-01..B-38），**7 个里程碑**（M0–M6），依赖 DAG **63 条边**（独立复算：§3.2 mermaid 63 条 = §3.4 索引表依赖合计 63 条，二者逐票一致；所有边由小号指向大号，无环；跨里程碑边均前向）。
- **估算合计 35–55 人日**【假设】（独立逐票求和：下限 35、上限 55，与原文一致）。原文称与 B §8 的 33–55 对齐，下限略高因 M0 工程底座单列。每候选上游版本另留 1–3 人日维护，不计入票估算。
- **M0 起始票**：**B-01**（fork 与基线）与 **B-04**（L3 源固定与隔离环境），二者无前置、可并行。（B-07 亦无前置，但属 M1。）
- **关键路径**（14 票）：`B-01→B-02→B-05→B-10→B-12→B-14→B-17→B-26→B-27→B-29→B-32→B-36→B-37→B-38`。下限精确 14 人日；上限逐票求和 = **20.5 人日**，原文表述「约 21」（见 §6.1 S6）。
- **决策闸门**：B-05/B-06 为方案 B 的 **go/no-go** 闸门（失败按 O §4 转 C，不在 B 内暗藏第二 runtime）；B-07/B-08/B-09 为「先验证再实现」决策票，结论未登记则对应实现票不得开始。B-06 另可触发「新 mode 闸门」（受控扩张，须重估）。
- **S1–S8 评审建议核对**：S1/S3/S4/S5 判定**未写入**；S2/S8 **未完全写入**；S6/S7 **部分写入**。全部列为「待修订建议」，详见 §6.1（评审全文不在工作区，判定基于任务给定主题对照原文）。
- **主要原文缺口/异常**：B-36 依赖未闭环、B-37 缺 B-23 依赖、兜底命令写法不统一、B-26/B-17 验收前向引用、`session.subscribe` 无源码锚点、关键路径上限取整、跨 run 引用链接本机不可解析等，详见 §6。
- **字段完整性**：38 票均含原文八字段（目标/前置依赖/改动接缝与文件/实施步骤/验收标准/风险与回滚/估算/产出物），无逐票字段缺失；缺失项均为「待实施确定的数值/结论」或跟踪字段（owner/branch/actual/ledger），见 §6.3。

---

## 2. 里程碑表

| 里程碑 | 主题 | 票（票数） | 退出闸门（原文） |
|---|---|---|---|
| **M0** | 基线固定与工程底座 | B-01–B-04（4） | fork 可构建、CI/diff guard 生效、L3 源固定且隔离环境可用；不动真实用户数据 |
| **M1** | 接缝与三项事实 PoC（决策闸门） | B-05–B-09（5） | B-05/B-06 通过（否则转 C）；B-07/08/09 结论登记，兜底方案确定 |
| **M2** | 默认 Harness 扩展最小闭环 | B-10–B-17（8） | 无手工 CLI 完成 start→catalog→select→read→受控执行→sync→close；TUI 展示状态/原因 |
| **M3** | 持久化、恢复与内置 skills | B-18–B-23（6） | 重启/fork/switch/compaction 不串任务；丢响应可恢复无重复提交；内置种子/升级不覆盖用户修改 |
| **M4** | 扩展接入与观测 | B-24–B-26（3） | subagent 取消/预算贯通、子 task 不关父 task；fetch 不越权；observation 区分选择与执行 |
| **M5** | 后端投影与只读 Web | B-27–B-32（6） | Web 看同一 task/batch 与 Pi 上下文/供应商/模型；写请求被服务端拒绝；DTO 零凭据 |
| **M6** | 发布、上游同步演练与整体验收 | B-33–B-38（6） | 自更新不回官方；候选 tag 重放 + 契约回归通过；故障/回滚演练通过；全局 DoD（§8.1） |

> 注：M3 退出闸门文字未显式列出 B-20（freshness/sync）与 B-23（三层备份）的核验项，二者由 §8.1 全局 DoD 覆盖（见 §6.2 A2）。

### 2.1 关键路径与并行泳道（原文 §3.3）

**关键路径**（按票估算下限约 14 人日、上限约 21 人日；总预算 35–55 人日）：

```text
B-01 → B-02 → B-05 → B-10 → B-12 → B-14 → B-17 → B-26 → B-27 → B-29 → B-32 → B-36 → B-37 → B-38
```

含义：事件时序 PoC（B-05）与主链路（B-12/B-14）是最早阻塞点；观测→投影→鉴权收窄（B-26/B-27/B-29/B-32）是 Web 侧最长链。2 人并行不能简单折半自然日（O §7）。

**可并行泳道**【设计】（泳道编号 S1–S4，非评审建议）：

| 泳道 | 票序列 | 并行窗口 |
|---|---|---|
| S1 Pi fork/扩展 | B-01→02→03→05/06→10→12→14/15/16→17→19/20→24/26 | 主线 |
| S2 L3/知识 | B-04→08→11→（汇入 B-12）→18/21→22/23 | B-04/B-08/B-11 与 S1 的 M0/M1 并行；B-21 可与 M2 后段并行 |
| S3 决策/控制面 | B-07、B-09（M1 并行）→28→31；B-29→30/32 | B-07/B-09 不占主线；Web 页在 B-29 后并行 |
| S4 发行/同步 | B-33→34→35→37 | B-33/B-34 可在 M2 后提前启动（依赖已满足），B-35 需 CI 稳定 |

> 注：泳道 S1 序列未列 B-13（M2，依赖 B-10）；泳道为【设计】指导非依赖约束（见 §6.2 A4）。

---

## 3. 逐票明细（B-01..B-38）

> 每票保留：里程碑/依赖/估算、目标与范围、改动接缝与文件（仅原文给出的锚点）、实施要点、逐条验收标准、风险与回滚、产出物。

### M0 · 基线固定与工程底座

#### B-01 · fork 仓库与基线固定
`M0` ｜ 依赖：— ｜ 估算：0.5 人日
- **目标/范围**：建立可复现的整仓 fork 与不可变上游基线，确定分支模型。
- **接缝/文件**：fork `earendil-works/pi`；`git remote add upstream`；tag `baseline/v1.7.0`；`docs/downstream/branching.md`（新增）。
- **实施要点**：1) 复核官方最新 release/npm（G8），记录与 v1.7.0 差异；设计基线仍 pin `fb0fe823539f6d04850f6e34748c01f01f212e1f`。2) fork 整仓；`git config core.longpaths true`（Windows，G9）；clone 失败用 codeload tarball 导入并保留 tag（P §0）。3) 建 `baseline/v1.7.0`（指向上游 commit）、`downstream/main`（发布线）、`feat/*` 约定；写分支/合并/重放规则。4) 登记上游 remote、基线 SHA、取源方式到 `docs/downstream/baseline.md`。
- **验收标准**：
  1. `git rev-parse baseline/v1.7.0` == `fb0fe823…`；
  2. `git remote -v` 含 upstream；
  3. `docs/downstream/baseline.md` 含 SHA/取源/复核日期；
  4. Windows checkout 无长路径错误。
- **风险/回滚**：clone pack 损坏（G9）→ tarball 兜底；纯仓库操作，回滚 = 删除下游分支/重建 fork。
- **产出物**：fork 仓库、基线 tag、branching/baseline 文档。

#### B-02 · 下游构建与 CI 骨架
`M0` ｜ 依赖：B-01 ｜ 估算：1–1.5 人日
- **目标/范围**：fork 可构建出单文件 bundle，CI 复用上游门槛并加下游冒烟。
- **接缝/文件**：`.github/workflows/downstream-ci.yml`（新增）；复用根 `package.json` build 顺序与 `scripts/build-coding-agent-bundle.mjs`。
- **实施要点**：1) 本地跑 `npm ci --ignore-scripts && npm run build && npm run check`，记录基线耗时与产物。2) CI 三平台矩阵（Windows 含 longpaths）；步骤 install→build→check→上游 scoped tests→bundle 产物校验（`dist/bundle/cli.js` 存在、`validateExternalImports` 无未放行外部导入）。3) 下游冒烟：`node dist/bundle/cli.js --version`、`--list-models`（离线/mock）、`--mode rpc` 启动即关。4) 缓存 npm/构建产物；失败日志归档。
- **验收标准**：
  1. CI 三平台绿；
  2. bundle 校验脚本退出码 0；
  3. 冒烟命令日志留存；
  4. `npm run check` 全项通过。
- **风险/回滚**：上游 check 很重致 CI 慢 → 分层（PR 跑 build+check+冒烟，nightly 跑全测试）；回滚 = revert workflow。
- **产出物**：downstream-ci workflow、冒烟脚本、基线构建日志。

#### B-03 · patch ledger 与 CI diff guard
`M0` ｜ 依赖：B-02 ｜ 估算：0.5–1 人日
- **目标/范围**：把「加法式改动」变成机器强制，建立补丁台账。
- **接缝/文件**：`scripts/downstream/diff-guard.mjs`（新增）、`docs/downstream/patch-ledger.md`（新增）、CI 接入。
- **实施要点**：1) guard 对照 `baseline/v1.7.0` 计算 diff 路径；按 §4.3 白名单分类；禁改路径命中即失败；允许小改路径必须在 ledger 有对应条目（票号/理由/删除条件）。2) ledger 模板 + 校验（每条含测试与上游替代能力字段）。3) CI 在 build 前跑 guard；输出改动面统计（新增/小改/禁改计数）作为同步成本度量。4) 自测：越界 diff fixture 断言 guard 失败；合法加法 diff 断言通过。
- **验收标准**：
  1. `node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0` 对当前树通过；
  2. 越界 fixture 失败；
  3. CI 集成生效；
  4. ledger 模板评审通过。
- **风险/回滚**：guard 误报阻塞开发 → 提供 `--explain` 与临时豁免（须 ledger 登记）；回滚 = revert。
- **产出物**：diff-guard 脚本、ledger、CI 检查项。

#### B-04 · L3 源固定与隔离运行环境
`M0` ｜ 依赖：—（与 B-01 并行） ｜ 估算：0.5–1 人日
- **目标/范围**：固定 HarnessL3 可复现版本，建立不触碰真实用户数据的隔离环境。
- **接缝/文件**：`I:/AI/HarnessL3` 只读快照 → 工作副本；`docs/downstream/l3-baseline.md`（新增）；临时 `HARNESSL3_HOME`。
- **实施要点**：1) 对源工作树关键文件计算 SHA-256（H 报告已存选定 hash），固定副本/下游分支；登记版本 `0.1.10`、许可、依赖锁（H §1.1–1.2）。2) 副本 `npm ci`（Node 24.12–24.x）+ `npm run build`；`node bin/harnessl3.mjs --help` 冒烟。3) 建临时数据根（`HARNESSL3_HOME` 指向隔离目录）与测试工作区；验证 `resolveDataRoot` 优先级（`--data-dir` > env > 平台默认，H §3.2）。4) 写隔离规程：禁止指向真实数据根；正式测试只在副本跑。
- **验收标准**：
  1. 副本构建成功；
  2. `--help` 退出码 0；
  3. 隔离根初始化成功且真实根未被写入（前后 hash 对比）；
  4. l3-baseline.md 含 hash/许可/Node 版本。
- **风险/回滚**：源工作树可变（H §9.2）→ 以固定副本为准；Node 版本不符 → 独立运行时，不与 Pi 混用；回滚 = 删除副本/临时根。
- **产出物**：L3 固定副本、隔离环境、l3-baseline 文档。

### M1 · 接缝与三项事实 PoC（决策闸门）

#### B-05 · 扩展事件时序 PoC（go/no-go）
`M1` ｜ 依赖：B-02 ｜ 估算：1.5–2 人日
- **目标/范围**：用运行时证据证明扩展事件足以驱动主 Harness 流程，否则转 C。
- **接缝/文件**：临时 PoC 扩展（不进发布）；`turn_end`/`agent_before_settle`（`runner.ts:1048`、`agent-session.ts:951/2102`）、`tool_call` block、`context`/`before_provider_request`；模拟 provider。
- **实施要点**：1) 项目副本 + 临时 agent-dir + 模拟 provider（禁真实凭据/用户数据，B §9.1）。2) 最小扩展：注入 catalog 上下文 → 模型经工具提交选择 → 读取正文（stub L3）→ 一次受控文件操作 → 边界 `continue:true` 追加有限步骤 → 结束。3) 记录完整事件轨迹（输入/工具/边界/续跑次数）；注入重入、乱序、模型不按目录选取、无限续跑企图，断言闸门与预算生效。4) 结论写 `research/decisions/B-05.md`：时序是否足够、重入防护是否成立、是否转 C。
- **验收标准**：
  1. 事件轨迹日志含边界调用与 `continue` 计数；
  2. 故障注入用例全部断言通过；
  3. 无无限续跑；
  4. 结论文档登记并由第二人评审。
- **风险/回滚**：**B 的最大闸门**——若时序不足/重入不可控 → 按 O §4 转 C，不悄悄复制官方 TUI；PoC 代码不合并发布线。
- **产出物**：PoC 扩展、事件轨迹、go/no-go 决策。

#### B-06 · TUI widgets 主界面可行性 PoC
`M1` ｜ 依赖：B-02 ｜ 估算：0.5–1 人日
- **目标/范围**：证明 `ctx.ui.*` 局部 UI 能承载主 Harness 视图；不足则触发「新 mode 闸门」或转 C。
- **接缝/文件**：`ctx.ui.setWidget/setStatus/setHeader/setFooter/custom`（`types.ts:169` 起；docs/tui.md）；主题 token（`ctx.ui.theme`）。
- **实施要点**：1) PoC widget 展示：绑定状态、阶段、所选技能与原因、待核验标记、错误/取消提示。2) 验证键盘焦点、滚动、与官方 transcript/editor 共存；暗/亮主题 token 渲染。3) 列出 widgets 无法表达的主视图需求（若有）；评估「新增 `src/modes/harness/` + `args.ts`/`main.ts` 分支」维护量（P §8.2），作为重新估算闸门，**不是首期承诺**（B §3）。
- **验收标准**：
  1. widget 在 interactive 模式正常渲染/交互的录屏或终端日志 + 组件快照；
  2. 能力缺口清单（可为空）；
  3. 结论登记。
- **风险/回滚**：缺口大 → 新 mode 闸门（扩大 UI 维护量，重估）或转 C；不得复制整个 InteractiveMode 称薄 fork（B §3）。
- **产出物**：widget PoC、能力缺口清单、决策。

#### B-07 · webfetch 官方性与候选审查（决策票）
`M1` ｜ 依赖：—（M1 并行） ｜ 估算：0.5–1 人日
- **目标/范围**：先验证再实现——确定 fetch 能力来源与官方身份表述，给默认兜底。
- **接缝/文件**：只读核查 `repos/pi-1.7.0/`（`packages/**`、`apps/**`、`docs/**`）、pi.dev 文档/gallery、社区 `pi-web-access`；`research/decisions/B-07.md`（新增）。
- **实施要点**：1) 复核官方仓库/文档是否存在 webfetch 实现或背书（P §3.4 已证仓库内无；G2 要求继续标「待确认」，不得宣称官方推荐）。2) 审查社区候选 `pi-web-access`：锁版本、许可证、依赖树、可执行脚本、安全面（SSRF、私网重定向、超大响应、超时、编码、凭据泄漏）。3) 三选一结论：(a) 找到官方背书证据→按官方接入；(b) 候选通过审查→锁版本/许可/依赖接入；(c) 均不成立→**默认兜底：自建最小 fetch custom tool**（B-25 实现）。4) 登记结论与证据；更新用户文档措辞（不冒称官方 webfetch）。
- **验收标准**：
  1. 决策文档含检索范围/关键词/候选审查表/结论；
  2. 若选 (b) 附版本锁与许可清单；
  3. 兜底路径明确。
- **风险/回滚**：供应链风险（扩展=用户权限代码，X §4.6）→ 审查不通过即自建；决策可随上游证据更新重开。
- **产出物**：B-07 决策、候选审查表、B-25 实现分支选择。

#### B-08 · L3 数据根 loose/packed 核验（决策票）
`M1` ｜ 依赖：B-04 ｜ 估算：0.5–1 人日
- **目标/范围**：先验证再实现——确认真实数据根格式与恢复/迁移策略，防止误删权威 SQLite。
- **接缝/文件**：只读检查真实数据根 marker（`registry.json`、`runtime-format.json`、`current-state.format`）；副本跑 `tests/v1/packed-storage.test.mjs`、`history-recovery.test.mjs`；`research/decisions/B-08.md`。
- **实施要点**：1) **只读**打开真实数据根，记录 format marker/schemaVersion，判定 loose（journal.jsonl/snapshots/blobs）还是 packed（`runtime-archive.sqlite`，packed-sqlite/1）（H §3.2；G5）。2) 隔离副本分别初始化 packed 新根（`initializeNewPackedRoot`）与 loose 旧根，跑恢复测试；验证「marker 在而库丢失时拒绝静默恢复绑定」。3) 审计离线迁移脚本 `scripts/v1/migrate-packed-storage.mjs`（不默认执行）；确定备份/迁移/回滚策略。4) 结论：以 marker 为准的读写/备份策略；**默认兜底：真实根只读、新根走 packed 初始化、迁移单独演练不默认执行、三种 SQLite 分责（archive 权威/current-state 同步值/index 可重建）**。
- **验收标准**：
  1. 决策文档含真实根 marker 证据（脱敏路径）、副本恢复测试日志、迁移演练结论；
  2. L3 正式测试在副本通过。
- **风险/回滚**：误判格式→误删权威数据（H §9.2）→ 兜底策略强制；任何迁移先备份到独立数据根（B-23）。
- **产出物**：B-08 决策、数据根格式证据、备份/迁移策略。

#### B-09 · 模型快照鉴权过滤 PoC（决策票）
`M1` ｜ 依赖：B-02 ｜ 估算：0.5–1 人日
- **目标/范围**：先验证再实现——追清 `getAvailableSnapshot()` 鉴权过滤，确定 DTO 语义，防「已配置≠可调用」误标。
- **接缝/文件**：`src/core/model-runtime.ts`（`getAvailableSnapshot`:508、`getProviderAuthStatus`/`isUsingOAuth`/`listCredentials`:544–655）；`interactive-mode.ts:5503`（只读参照）；`research/decisions/B-09.md`。
- **实施要点**：1) 静态追踪 snapshot 构建全过程（availability 刷新、鉴权过滤），补 P §9.2 缺口（G6）。2) 运行时实验：配置无凭据/过期凭据/有效凭据 provider（mock），对比 `getAvailableSnapshot()` 与 `getProviderAuthStatus()` 输出。3) 确定 DTO 字段语义：available/configured/unknown 三态、配置来源、刷新时间；**默认兜底：不把「已配置凭据」显示成「已验证可调用」，需要完整 unavailable 列表时另作目录适配，不仅凭 available models 推定所有供应商**（B §4.4）。4) 结论登记，供 B-27/B-28 实现。
- **验收标准**：
  1. 决策文档含源码追踪路径 + 实验对照表；
  2. DTO 语义评审通过；
  3. 兜底标注规则明确。
- **风险/回滚**：过滤细节随上游变化 → 契约测试锁定语义（B-28），上游升级重跑（B-35）。
- **产出物**：B-09 决策、DTO 语义规范。

### M2 · 默认 Harness 扩展最小闭环

#### B-10 · Harness 扩展骨架与默认装配
`M2` ｜ 依赖：B-03, B-05, B-06 ｜ 估算：1–1.5 人日
- **目标/范围**：建立下游扩展包 + fork 薄装配层，默认加载且可开关，进入 bundle。
- **接缝/文件**：新增 `src/extensions/harness/index.ts`（薄装配）；`src/extensions/index.ts` 加一行 `{name:"harness",factory:harnessExtension,builtin:true}`；下游包 `@harnessl3-pi/harness-extension`（流程/client/资源）；`scripts/build-coding-agent-bundle.mjs`（如需放行外部依赖，须 ledger）。
- **实施要点**：1) 建下游包骨架（状态机/工具/widgets 占位），fork 装配层只做 import + 注册。2) `extensions/index.ts` 注册；settings 以 `builtin:harness` 引用，`-builtin:harness` 可关闭（P §3.2）。3) 构建 bundle，确认扩展被内联（**不能只发独立 npm 包**，P §1.6）；`validateExternalImports` 通过。4) 建 `npm run test:harness` 契约测试骨架（事件顺序/注册/开关）。
- **验收标准**：
  1. `npm run build && npm run check` 通过；
  2. `pi config` 列出 `builtin:harness`；
  3. 关闭后不加载；
  4. bundle 含扩展代码（产物 grep/哈希）；
  5. diff guard 通过（仅注册行小改 + 新目录）。
- **风险/回滚**：装配层膨胀→坚持薄装配，流程在下游包；回滚 = revert 注册行 + 删目录。
- **产出物**：扩展骨架、注册补丁（ledger）、契约测试骨架。

#### B-11 · L3 client（CLI JSON + requestId）
`M2` ｜ 依赖：B-04, B-08 ｜ 估算：1.5–2 人日
- **目标/范围**：扩展进程外复用 L3 单写服务的稳定客户端。
- **接缝/文件**：下游包 `@harnessl3-pi/l3-client`（新增）；L3 CLI `--json` 契约（`cli/main.ts`、`docs/spec/contracts/`）；服务发现/独占沿用原 controller（H §3.3）。
- **实施要点**：1) 封装 `task start/select/read/close/handoff`、`request status`、`model validate`、`sync verify`；保留 exitCode/requestId/partial/schemaVersion（H §3.3）。2) 超时语义：CLI 超时只停止等待，服务端可能已提交 → 先 `request status` 再决定重试（H §3.3）。3) Node 24.12–24.x 独立运行时调用（子进程），不与 Pi 运行时耦合；stdout/stderr 分离。4) 契约测试：同 requestId 重放不重复提交；丢响应恢复；无效 catalog/modelRevision 变化报错。
- **验收标准**：
  1. client 单测 + 对隔离 L3 服务的集成测试通过；
  2. `tests/v1/task-cli.test.mjs`、`request-recovery.test.mjs` 在副本通过；
  3. 超时/重放断言留存。
- **风险/回滚**：L3 非稳定 SDK（H §9.2）→ 只走 CLI JSON 公开契约，不直接 import core；回滚 = 停用 client，扩展进等待态。
- **产出物**：l3-client 包、契约测试。

#### B-12 · 会话↔task 绑定与业务状态机
`M2` ｜ 依赖：B-10, B-11 ｜ 估算：1.5–2 人日
- **目标/范围**：建立 Pi session ↔ L3 worktree/task/batch 映射与串行状态机。
- **接缝/文件**：下游扩展；`appendEntry("harness.binding", …)`（`types.ts:1804`，custom entry 不进 LLM）；`session_start`/`session_before_switch/fork/compact/tree` 钩子（`types.ts:1651–1678`）。
- **实施要点**：1) 定义版本化映射 schema【设计】：`{schemaVersion, piSessionId, branchLeafId, worktreeId, taskId, batchId, archiveHash, stateVersion, requestId}`（B §4.1）。2) 状态机：未绑定→目录已获取→选择已归档→正文已读取→执行中→待同步→已结束；另有等待用户/失败/暂停；扩展串行队列管理。3) 输入处理：解析 worktree，恢复/创建 task，复用有效绑定；无绑定阻止执行阶段并提示修复；**不在 input hook 递归调用同一 prompt**（B §4.1）。4) L3 是任务回执真源，Pi 是模型上下文真源；重启时与 L3 receipt 对账（细化在 B-18/B-19）。
- **验收标准**：
  1. 状态迁移单测全覆盖（含非法迁移拒绝）；
  2. 绑定 entry 写入 JSONL 且不进 LLM 上下文（导出断言）；
  3. 无绑定执行被闸门拒绝；
  4. 契约测试通过。
- **风险/回滚**：状态机与 hook 重入 → 串行队列 + 显式闸门（B-15）；回滚 = revert，绑定 entry 保留可读。
- **产出物**：绑定 schema、状态机、迁移测试。

#### B-13 · 用户问询工具与取消/超时语义
`M2` ｜ 依赖：B-10 ｜ 估算：0.5–1 人日
- **目标/范围**：把 Pi 原生问询接缝包装为 Harness 工具，处理接入同意/实质未决选择。
- **接缝/文件**：`ctx.ui.confirm/select/input`（`types.ts:171/174/177`）；下游扩展新增问询工具；不照搬 Codex/Claude 工具名（H §8）。
- **实施要点**：1) 注册 `harness_ask_user` 工具【设计】：包装 confirm/select/input，返回结构化选择。2) 取消/无 UI/超时 → 进入等待或失败态，**绝不默认同意**（B §4.3）。3) 非交互模式（print/json/rpc）降级：无 UI 时返回明确「需要用户确认」错误，不静默通过。4) 测试：取消、超时、无 UI、正常选择四路径。
- **验收标准**：
  1. 四路径断言通过；
  2. 取消不被视作授权（H §9.3）；
  3. rpc 模式下经 `extension_ui_request` 桥接或明确降级（P §5.2）。
- **风险/回滚**：问询被滥用为默认同意 → 代码级断言 + 评审；回滚 = revert 工具注册。
- **产出物**：问询工具、语义测试。

#### B-14 · ask 找 skill 主链路（catalog→select→read）
`M2` ｜ 依赖：B-12, B-13 ｜ 估算：1.5–2 人日
- **目标/范围**：实现「ask 找 skill」的事实形态：catalog → 宿主模型选择 → L3 select → read 正文 → 注入。
- **接缝/文件**：下游扩展工具 `harness_skill_catalog/select/read`【设计】；L3 `TaskService.route/select/readFiles`（H §2.2/4.2）；`context`/`before_provider_request` 注入；`/skill` 兜底命令（`registerCommand`）。
- **实施要点**：1) catalog 阶段：取 L3 catalog（name/description/ID），经上下文注入给模型；**不是 embedding 服务，不强制先问用户**（B §4.3）。2) select 阶段：模型经工具提交 skill IDs/stage/reason；L3 校验 catalog/model revision，冻结选中字节；返回 selection receipt。3) read 阶段：`task read` 取正文/附件，按 hash 注入模型；**仅有 receipt 不算应用技能**（B §4.1）。4) 歧义/授权 → B-13 问询；显式 `/harness-skill <id>` 兜底；Pi 原生 skills 与 L3 catalog 建立显式 ID 映射，防重复注入（H §4.3）。5) 触发规则：每轮重判；同 goal/target 且版本适用复用正文；切换 stage 保留旧 batch；丢正文读归档（H §4.1）。
- **验收标准**：
  1. 端到端用例：catalog→select→read→注入可关联（hash 一致）；
  2. 缺正文禁止进入受控执行；
  3. catalog 变更/空根/冲突/ask 取消注入用例通过（B §9.3）；
  4. 无重复注入断言。
- **风险/回滚**：模型不按目录选取 → 显式工具 + 闸门，不把提示词当可靠调度（B §7）；回滚 = revert，L3 历史不丢。
- **产出物**：ask 主链路工具、注入/选择测试。

#### B-15 · 执行闸门与有限续跑
`M2` ｜ 依赖：B-12 ｜ 估算：1–1.5 人日
- **目标/范围**：工具执行经业务闸门校验；边界续跑有限、可预算。
- **接缝/文件**：`tool_call`（block/改 input/terminate，`types.ts:1483`）；`turn_end`/`agent_before_settle` 返回 `BoundaryResult{continue:true}`（`types.ts:1051`；`runner.ts:1048`）。
- **实施要点**：1) 闸门：执行阶段工具调用前校验状态（正文已读取、绑定有效、权限允许）；不满足 → block + 修复提示。2) 续跑：边界最多追加有限未完成步骤；续跑次数/预算为产品配置【设计】，数值由 B-05 PoC 定；**绝不无限 `continue:true`**（B §4.1）。3) 防重入：同一 prompt 不在 input hook 递归；续跑与用户输入互斥。4) 测试：未授权执行被 block；预算耗尽停止；乱序/重入注入。
- **验收标准**：
  1. 闸门/预算/重入断言通过；
  2. 事件轨迹显示续跑计数上限；
  3. `npm run test:harness` 相关用例绿。
- **风险/回滚**：闸门过严阻塞正常流 → 配置化 + 明确错误；回滚 = revert 闸门（保留状态机）。
- **产出物**：闸门、续跑预算、故障注入测试。

#### B-16 · TUI Harness 状态视图与命令
`M2` ｜ 依赖：B-12 ｜ 估算：0.5–1 人日
- **目标/范围**：主流程状态在 TUI 可见、可操作。
- **接缝/文件**：`ctx.ui.setWidget/setStatus`（B-06 验证的能力）；`registerCommand`/`registerShortcut`；主题 token。
- **实施要点**：1) widget 展示：绑定、阶段、所选技能与原因、待核验/错误标记；status 显示当前 task/batch。2) 命令：`/harness status`、`/harness bind`、`/harness skill <id>`、`/harness fallback`（显式切普通 Pi，O §6.8）。3) 复杂图留 Web（H §5.2）；TUI 只放摘要与导航。4) 暗/亮主题、窄终端降级测试。
- **验收标准**：
  1. widget/命令在 interactive 模式可用（终端日志/快照）；
  2. fallback 须显式确认且不伪装已归档；
  3. 主题 token 无硬编码色。
- **风险/回滚**：widgets 能力不足 → 回到 B-06 闸门；回滚 = revert UI 注册。
- **产出物**：状态 widget、命令、UI 测试。

#### B-17 · M2 端到端闭环验收
`M2` ｜ 依赖：B-14, B-15, B-16 ｜ 估算：0.5–1 人日
- **目标/范围**：产品化最小闭环，作为 M2 退出闸门。
- **接缝/文件**：集成测试（新增 `test/harness/e2e-min-loop.test.ts`）；临时 agent-dir/HARNESSL3_HOME；模拟 provider。
- **实施要点**：1) 场景：输入任务 → 无手工 L3 CLI 完成 start→catalog→select→read→一次受控文件操作→sync→close（B §9.2）。2) TUI 展示状态/原因；导出 JSONL、receipt、状态迁移轨迹；Web 看同一 task/batch（Web 完整验收在 M5，此处用 L3 现有 view 验证关联）。3) 断言：正文/回执/实际结果可关联；无手工 CLI；关闭在结束条件成立后执行，不因模型文本「完成」就关闭（B §4.1）。
- **验收标准**：
  1. e2e 用例通过并留存命令日志/产物哈希；
  2. 轨迹含完整状态迁移；
  3. 关联断言（toolCallId↔observation↔receipt）通过。
- **风险/回滚**：闭环不成立 → 回查 B-05 结论，必要时转 C；本票为验收票，不改产品代码（除修复集成缺陷）。
- **产出物**：e2e 用例、闭环验收证据、M2 闸门结论。
- **异常注**：验收第 3 项的 observation 关联依赖 B-26 适配器（B-26 依赖 B-17），原文未说明 M2 阶段如何满足，见 §6.2 A1。

### M3 · 持久化、恢复与内置 skills

#### B-18 · requestId 对账与故障恢复
`M3` ｜ 依赖：B-17 ｜ 估算：1–1.5 人日
- **目标/范围**：跨系统非原子提交下可恢复、无重复。
- **接缝/文件**：l3-client `request status`；扩展恢复逻辑；L3 `/requests/:id`（H §7.1）。
- **实施要点**：1) 稳定 requestId 贯穿 select/read/persist/close；提交后崩溃 → 重启同 requestId 查询恢复（B §4.1）。2) 注入：提交后丢响应、杀 Pi、杀服务；断言无重复 L3 提交、未知不盲重试（B §9.4）。3) 对账：重启时 Pi 绑定 entry ↔ L3 receipt 比对，不一致进修复态。
- **验收标准**：
  1. 故障注入用例通过；
  2. `tests/v1/request-recovery.test.mjs` 副本通过；
  3. 对账日志留存。
- **风险/回滚**：丢响应误重试→重复提交（B §7）→ 先查 status 强制；回滚 = revert 恢复逻辑（保留 requestId 字段）。
- **产出物**：恢复/对账逻辑、故障注入测试。

#### B-19 · 会话生命周期恢复（compaction/fork/switch）
`M3` ｜ 依赖：B-17 ｜ 估算：1.5–2 人日
- **目标/范围**：会话树操作后绑定正确、旧分支不污染。
- **接缝/文件**：`session_before_switch/fork/compact/tree`、`session_compact` 钩子；`appendEntry` 映射；compaction 草稿（`types.ts:1651–1678`）。
- **实施要点**：1) switch/fork/tree 后重绑定；旧分支选择不能污染新分支（B §4.1）。2) compaction 保留引用并按需重读正文，不保证全文永驻；压缩后 taskId 可恢复（H §9.3）。3) 重启后关联正确；父子 task 隔离（子 task 关闭不关父 task，与 B-24 联测）。4) 测试：compaction/fork/switch/重启矩阵。
- **验收标准**：
  1. 矩阵用例通过；
  2. JSONL 树（id/parentId）解析断言绑定叶子正确；
  3. 压缩后正文按需重读可验证。
- **风险/回滚**：compaction 丢绑定（H §8）→ 引用持久化 + 重读；回滚 = revert，历史 entry 保留。
- **产出物**：生命周期恢复逻辑、矩阵测试。
- **异常注**：步骤 3「与 B-24 联测」为并行票软耦合，见 §6.1 S8。

#### B-20 · 知识维护与 freshness/sync 流程
`M3` ｜ 依赖：B-17 ｜ 估算：1.5–2 人日
- **目标/范围**：代码变更→知识维护→验证→proof 的受控流程。
- **接缝/文件**：Pi 文件工具结果事件（`tool_result`）；L3 freshness（`core/freshness.ts`）、`model validate`/`model maintain`/`sync verify`（H §3.1）。
- **实施要点**：1) 文件写成功 → 触发 freshness **pending**，不直接 verified（B §4.2）。2) 维护阶段：Pi 普通文件工具改 `.harness/model/**/*.c4|likec4`、`evidence.json`、`aliases.json`、`project.json`；保留稳定 UUID 与 fact/human/inference 状态；Markdown 附件是补充，不替换 LikeC4（B §4.2）。3) validate / `sync verify` → 记录 proof；外部 URL 证据 hash/observedAt 不假定已抓取（H §3.1）。4) 不在终端渲染热路径跑 LikeC4/SQLite 重活（B §7）。
- **验收标准**：
  1. `tests/v1/freshness.test.mjs` 副本通过；
  2. 写成功→pending→verify→proof 轨迹断言；
  3. snapshot 模式不冒充 verified（H §9.3）。
- **风险/回滚**：把工具成功当语义验证 → 状态机强制分离；回滚 = revert 流程钩子。
- **产出物**：知识维护流程、freshness 联测。

#### B-21 · 内置 skills 种子与 manifest
`M3` ｜ 依赖：B-10, B-04 ｜ 估算：1–1.5 人日
- **目标/范围**：发行版捆绑已审查 Agent Skills，单根 seed，健康检查。
- **接缝/文件**：L3 `skills/`（7 类 27 方法，H §4.3）、`seedSkills`；下游包资源 + manifest【设计】；`skills/LICENSE`/`UPSTREAM.md`。
- **实施要点**：1) 审查种子技能许可/来源/可执行脚本；锁版本/hash manifest（B §4.3）。2) 首次安装种子到 L3 单有效根；**已有根（含空根）不覆盖**（H §4.3）。3) 内置技能清单 + 安装健康检查命令（`/harness skills check`【设计】）。4) quick 等正文的验证限制不得覆盖项目验收与上级规则（B §4.3；H §9.2）。
- **验收标准**：
  1. `tests/v1/skills.test.mjs` 副本通过；
  2. 空根不被覆盖断言；
  3. manifest hash 校验通过；
  4. 许可清单评审。
- **风险/回滚**：技能越权/许可风险（B §7）→ 审查 + 锁版本；回滚 = 移除种子资源，不删用户根。
- **产出物**：种子 manifest、健康检查、许可清单。

#### B-22 · 内置 skills 升级与自定义根策略
`M3` ｜ 依赖：B-21 ｜ 估算：1–1.5 人日
- **目标/范围**：发行升级不静默覆盖用户修改；自定义根语义清晰。
- **接缝/文件**：seed/升级逻辑；`HARNESS_SKILLS_ROOT`/项目 `skills.root`/dataRoot 解析（H §4.3）；Pi 原生 skills 映射。
- **实施要点**：1) 升级用显式差异确认 + 三方合并；修改过的 skill 不静默覆盖；历史始终读捕获字节（B §4.3）。2) 用户选自定义有效根时明确显示 builtin 被替代/禁用，不宣称自动叠加（B §4.3）。3) Pi 原生 skills 可分发入口说明，但 L3 方法库只由 L3 catalog 路由；显式 ID 映射防重复注入（B §4.3）。4) 测试：升级冲突、自定义根、空根、重复注入。
- **验收标准**：
  1. 升级/冲突用例通过；
  2. 自定义根提示断言；
  3. 无重复注入；
  4. 归档字节不变断言。
- **风险/回滚**：静默覆盖用户技能（X 模式 E 反例）→ 差异确认强制；回滚 = 恢复升级前备份（B-23）。
- **产出物**：升级策略、冲突测试、根语义文档。

#### B-23 · 三层备份与数据根隔离
`M3` ｜ 依赖：B-08 ｜ 估算：0.5–1 人日
- **目标/范围**：Pi JSONL / 项目知识 / L3 机器根分别备份，可恢复。
- **接缝/文件**：备份脚本（新增 `scripts/downstream/backup.mjs`）；L3 数据根（B-08 策略）；`.harness/`；Pi sessions 目录。
- **实施要点**：1) 三层分别备份：Pi JSONL、项目知识文件、L3 机器数据根；不双写 DB（B §4.2）。2) 恢复演练：备份恢复到独立数据根；验证 archive/current-state/index 分责（index 可重建，current-state 不可随意丢，H §3.2）。3) 升级/回滚前自动备份钩子（供 B-37 调用）。
- **验收标准**：
  1. 备份/恢复脚本在隔离根通过；
  2. 恢复后 `tests/v1/history-recovery.test.mjs` 通过；
  3. 三层产物哈希留存。
- **风险/回滚**：误删权威 SQLite → B-08 兜底 + 备份强制；回滚 = 用备份恢复独立根。
- **产出物**：备份脚本、恢复演练证据。

### M4 · 扩展接入与观测

#### B-24 · subagent 官方示例包装
`M4` ｜ 依赖：B-17 ｜ 估算：1.5–2.5 人日
- **目标/范围**：把 v1.7.0 官方 subagent 示例包装为随发行版分发的已审查扩展。
- **接缝/文件**：`examples/extensions/subagent/index.ts:389/498`（spawn `pi --mode json -p --no-session`）；下游包装扩展；fork 可执行文件解析。
- **实施要点**：1) 固定示例源码快照，审查后包装；**子进程命令解析到自有 fork 确定可执行文件，避免 PATH 命中官方版**（B §5）。2) 子任务独立 task + handoff，显式继承允许的上下文/权限/预算；子 task 关闭不关父 task（B §5）。3) 限制递归/并发；共享 checkout 首期串行写；隔离 worktree/补丁合并另行测试（不在首版）。4) 父取消传播 Windows 子进程树；`--no-session` 下子执行审计额外归档，不误称天然持久化（B §5）。
- **验收标准**：
  1. 子代理超时/Windows 取消用例通过；
  2. 无遗留子进程断言；
  3. 父子 task 隔离断言；
  4. 审计归档可查。
- **风险/回滚**：PATH 命中官方版→身份混淆（B §5）→ 绝对路径解析 + 断言；回滚 = 停用包装扩展。
- **产出物**：subagent 包装、取消/预算测试、审计归档。

#### B-25 · webfetch 实现（按 B-07 决策）
`M4` ｜ 依赖：B-07, B-10 ｜ 估算：1.5–2.5 人日
- **目标/范围**：提供受控网页抓取能力，外部内容为不可信证据。
- **接缝/文件**：按 B-07 结论：审查通过的社区包（锁版本）或自建最小 fetch custom tool（`registerTool`）；下游扩展。
- **实施要点**：1) 若 B-07 选 (b)：锁版本/许可/依赖接入并复跑安全审查；若 (c)：自建最小 fetch（URL 校验、超时、大小上限、编码处理）。2) 防护：SSRF、重定向至私网、超大内容/超时、类型/编码、凭据泄漏（B §5）。3) 返回正文标为不可信证据；不执行网页指令；不自动写 verified 知识（B §5）。4) 测试：私网重定向、巨响应、超时、编码、凭据泄漏扫描。
- **验收标准**：
  1. 安全用例全部断言通过；
  2. 外部内容不标 verified；
  3. DTO/日志零凭据；
  4. 版本锁/许可清单（若用候选）。
- **风险/回滚**：供应链/SSRF（B §7）→ 审查 + 防护强制；回滚 = 停用 fetch 工具（hidden 重注册，P §2.2）。
- **产出物**：fetch 工具/接入、安全测试、来源登记。

#### B-26 · Pi observation adapter
`M4` ｜ 依赖：B-17 ｜ 估算：1–1.5 人日
- **目标/范围**：从 Pi 结构化事件生成执行观测，区分选择与实际执行。
- **接缝/文件**：`tool_result`/`message_end` 事件；`toolCallId` 关联（`docs/message-types.md:165`）；L3 `ObservationManager`（`core/observation.ts`，无 Pi 适配器，H §2.2）。
- **实施要点**：1) 新增 Pi adapter【设计】：工具结果关联 toolCallId，保存 execution observation；失败/取消/缺事件明确 unknown/partial（B §4.1）。2) **不伪造 Codex/Claude 日志**（H §8）；复用 L3 observation 存储语义。3) 与 B-14 选择回执关联：selection receipt ≠ execution observation。4) 测试：成功/失败/取消/部分执行/缺事件五路径。
- **验收标准**：
  1. 五路径断言通过；
  2. observation 与 JSONL toolResult 按 ID 关联可验证；
  3. L3 Web 可显示执行状态（联测 B-30）。
- **风险/回滚**：把选择当执行（O §6.3）→ 显式分离断言；回滚 = revert adapter。
- **产出物**：Pi observation adapter、关联测试。
- **异常注**：验收第 3 项前向引用 B-30（M5），见 §6.1 S2。

### M5 · 后端投影与只读 Web

#### B-27 · 同进程投影桥
`M5` ｜ 依赖：B-26, B-09 ｜ 估算：1.5–2 人日
- **目标/范围**：扩展内适配器把脱敏会话/模型投影推送 sidecar，父会话不走 RPC 自举。
- **接缝/文件**：下游扩展适配器【设计】；`session.subscribe` 事件；`modelRuntime.getAvailableSnapshot()`（只读）；L3 client 投影推送。
- **实施要点**：1) 推送内容：会话标识、模型快照版本、branch、工具结果摘要、已提交 entries 游标（B §4.4）。2) owner epoch/seq/时间戳/stale 标识；断线标 stale（B §7）。3) 脱敏：凭据不进投影（O §6.7）；按 B-09 语义标 available/configured/unknown。4) 测试：断线/重连、seq 单调、脱敏扫描。
- **验收标准**：
  1. 投影推送集成测试通过；
  2. 凭据零泄漏扫描；
  3. stale 标识断言；
  4. 不新建第二 session/模型状态（O §6.1）。
- **风险/回滚**：投影过期被误认实时（B §7）→ epoch/seq/stale 强制；回滚 = 停推送，Web 标 stale。
- **产出物**：投影桥、脱敏/重连测试。
- **异常注**：`session.subscribe` 无源码锚点，见 §6.1 S5。

#### B-28 · provider/model 脱敏 DTO 与端点
`M5` ｜ 依赖：B-27 ｜ 估算：1–1.5 人日
- **目标/范围**：输出供应商/模型只读 DTO，语义按 B-09。
- **接缝/文件**：投影 DTO `ProviderModelSnapshot`【设计】：providerId/modelId/显示名/能力/窗口/可用状态/配置来源/刷新时间；sidecar 只读端点。
- **实施要点**：1) 实现 DTO 映射（同 runtime 快照，不自己解析 models.json，P §4.4）。2) 三态语义 + 「已配置≠已验证可调用」标注（B-09 兜底）。3) 需要完整 unavailable 列表时另作目录适配，不仅凭 available models 推定（B §4.4）。4) 契约测试：字段完整性、脱敏、语义标注。
- **验收标准**：
  1. DTO 契约测试通过；
  2. 零凭据；
  3. 语义标注与 B-09 决策一致；
  4. 上游升级重跑（B-35）。
- **风险/回滚**：鉴权过滤随上游漂移（G6）→ 契约锁定；回滚 = revert DTO 版本。
- **产出物**：DTO 规范、端点、契约测试。

#### B-29 · sidecar 投影存储与只读 API
`M5` ｜ 依赖：B-27 ｜ 估算：1–1.5 人日
- **目标/范围**：L3 服务新增投影存储与只读 API，复用现有鉴权/SSE。
- **接缝/文件**：L3 下游副本 `service/main.ts` 新增投影 ingest（Bearer，仅本机扩展）+ 只读端点；`/events` SSE 复用（H §7.1）；投影表【设计】。
- **实施要点**：1) 新增投影写入端点（加法式，ledger 登记 L3 侧改动）；只存投影与关联，不写权威归档（B §4.4）。2) 只读 API：按 session/worktree/task/batch 查投影；重连先取快照再续订阅（B §4.4）。3) token 增量可合并丢弃，持久终态不能丢；断线 stale。4) 测试：`tests/v1/web-projection.test.mjs` 扩展用例；快照/续订阅一致性。
- **验收标准**：
  1. 投影端点集成测试通过；
  2. 重连快照一致；
  3. 终态不丢断言；
  4. L3 单写纪律不破坏（archive 不被投影写）。
- **风险/回滚**：投影成第二套状态（X §5.1）→ 只读投影 + 关联强制；回滚 = 移除端点，Web 降级。
- **产出物**：投影端点、存储、一致性测试。

#### B-30 · Web L3 页面复用与 Pi 上下文页
`M5` ｜ 依赖：B-29 ｜ 估算：1–1.5 人日
- **目标/范围**：Web 展示 L3 图/归档正文/选择原因 + Pi 当前上下文。
- **接缝/文件**：L3 `web/`（StructurePanel/HistoryPanel/SkillLane，H §5.2）；新增 Pi 上下文页【设计】；`view(worktree,task,batch)` + SSE seq。
- **实施要点**：1) 复用 L3 view/SSE 显示图、归档正文、选择原因；保留 seq/batch 历史。2) 新增 Pi 当前上下文页：读 B-29 投影；**L3 packet、Pi 模型实际上下文、历史原始会话三者分别标识**（B §4.4）。3) 会话定位：Pi session ↔ task/batch 双向 ID 关联（H §5.2）。4) 测试：历史 view 用归档 model/catalog，不拿当前覆盖过去（H §5.1）。
- **验收标准**：
  1. 页面渲染验证（`web/verify-*.mjs` 参照）；
  2. 三标识断言；
  3. 历史/当前不混淆；
  4. SSE 刷新正确。
- **风险/回滚**：浏览器独立驱动推理（O §6.1）→ 只读强制；回滚 = 隐藏新页（服务端仍只读）。
- **产出物**：Pi 上下文页、复用验证、标识测试。

#### B-31 · Web 供应商/模型页
`M5` ｜ 依赖：B-28, B-29 ｜ 估算：0.5–1 人日
- **目标/范围**：展示供应商/模型列表与可用状态。
- **接缝/文件**：L3 `web/` 新增页【设计】；读 B-28 DTO。
- **实施要点**：1) 列表：providerId/modelId/显示名/能力/窗口/可用状态/来源/刷新时间。2) 三态标注 + stale 显示；不显示凭据；不提供切换/写配置入口（首期只读，B §4.4）。3) 测试：脱敏扫描、stale、空列表/错误态。
- **验收标准**：
  1. 页面验证通过；
  2. 零凭据；
  3. 只读（无写请求）；
  4. 与 TUI `/model` 快照同源一致（B-09）。
- **风险/回滚**：误标可调用（G6）→ B-09 兜底标注；回滚 = 隐藏页。
- **产出物**：供应商/模型页、脱敏测试。

#### B-32 · Web 鉴权收窄与只读化
`M5` ｜ 依赖：B-29 ｜ 估算：1–1.5 人日
- **目标/范围**：服务端收窄写白名单，本机最小权限。
- **接缝/文件**：L3 `service/main.ts`/`controller.ts`/`web-access.ts`（H §7）；写白名单收窄【设计】。
- **实施要点**：1) 服务端删除/拒绝原有 task 写白名单（start/select/query/read/close 等），**不仅隐藏按钮**（B §4.4；H §5.2）。2) loopback + Host/Origin + Bearer/cookie 校验保留；链接过期、跨 target 边界测试。3) 明确本机单用户模型，不开放公网/多租户（现有 cookie 无每项目 ACL，H §7.2；G5）。4) 测试：`tests/v1/web-auth.test.mjs` + 跨 Origin/过期链接/写拒绝用例。
- **验收标准**：
  1. 写请求被服务端拒绝（403/401 断言）；
  2. 跨 Origin 拒绝；
  3. 过期链接拒绝；
  4. web-auth 测试通过。
- **风险/回滚**：权限过大（B §7）→ 收窄强制；回滚 = 恢复白名单须显式决策（默认不恢复）。
- **产出物**：只读化补丁、鉴权测试、安全说明。

### M6 · 发布、上游同步演练与整体验收

#### B-33 · 发行身份与自更新接管
`M6` ｜ 依赖：B-10 ｜ 估算：1–1.5 人日
- **目标/范围**：独立发行身份，`pi update` 不回官方包。
- **接缝/文件**：`package.json`（命名/版本，lockstep）；`src/config.ts:338–345`（`PI_SELF_UPDATE_COMMAND`/`selfUpdateCommand`）；安装根/命令名【设计】。
- **实施要点**：1) 定稿发行 scope/命令/安装根（§2.3 默认名可调整，登记 ledger）。2) 接管自更新：指向下游渠道；未知安装方式禁用自更新而非冒险覆盖（B §6.5）。3) 测试：`pi update` 后仍为 fork 版本（断言包名/版本）；官方包不被拉回。
- **验收标准**：
  1. 自更新测试通过；
  2. `--version` 显示下游身份；
  3. install-lock 指向下游包；
  4. ledger 登记。
- **风险/回滚**：自更新覆盖回官方（P §1.6）→ 接管强制 + 测试；回滚 = revert 发行补丁。
- **产出物**：发行身份补丁、自更新测试。

#### B-34 · bundle/lockstep 发布流水线
`M6` ｜ 依赖：B-33, B-02 ｜ 估算：0.5–1 人日
- **目标/范围**：可复现下游发布产物。
- **接缝/文件**：`scripts/publish.mjs`/`sync-versions.js`（lockstep:34/:4）；`scripts/build-coding-agent-bundle.mjs`；`install-lock/`；下游 release workflow（新增）。
- **实施要点**：1) 版本策略：下游版本号与上游基线映射（如 `1.7.0+harness.N`【设计】）；lockstep 校验通过。2) `node scripts/publish.mjs --dry-run`；产物哈希/CHANGELOG/install-lock 生成。3) CI 发布 job：build→check→test→dry-run→（手动批准）发布到下游渠道。
- **验收标准**：
  1. dry-run 通过；
  2. lockstep/pinned-deps 检查通过；
  3. 产物哈希留存；
  4. 发布流程文档。
- **风险/回滚**：混用 Pi 子包版本（P §7.2）→ lockstep 强制；回滚 = 撤回下游 tag/产物。
- **产出物**：发布流水线、dry-run 证据、版本策略。

#### B-35 · 上游候选 tag 重放演练
`M6` ｜ 依赖：B-03, B-34 ｜ 估算：1–2 人日
- **目标/范围**：证明 fork 可持续跟随上游。
- **接缝/文件**：`sync/<tag>` 临时分支；`git range-diff`；CI diff guard + 契约测试；`docs/downstream/sync-log.md`（新增）。
- **实施要点**：1) 选下一候选稳定 tag（实施时定）；`git fetch upstream --tags`；临时 `sync/<tag>` 从新 tag 重放下游提交（rebase/cherry-pick），**不 rebase 公共发布线**（B §6.2）。2) `range-diff` 对照旧队列；冲突优先上游实现，薄桥迁移。3) 跑上游 `npm ci --ignore-scripts`/build/check/scoped tests + 下游契约/事件顺序/UI/恢复测试。4) 人工审查 extensions/types、session-format、模型快照语义、bundle/install-lock 改动（即使无文本冲突，B §6.4）。5) 记录 upstream SHA/改动文件数/冲突解决时间/契约失败/补丁删除；评估 ledger 删除条件。
- **验收标准**：
  1. 重放后 CI 绿；
  2. 契约用例全通过；
  3. sync-log 完整；
  4. 自更新仍指向 fork（B-33 回归）。
- **风险/回滚**：上游大改（P §7.1 churn）→ 若需持续改高 churn 核心，暂停 B 扩张重评 C/A（B §6）；回滚 = 丢弃 sync 分支。
- **产出物**：sync 分支、range-diff、sync-log、回归证据。

#### B-36 · 故障注入与跨平台验收
`M6` ｜ 依赖：B-17, B-24, B-25, B-26, B-32 ｜ 估算：1–1.5 人日
- **目标/范围**：全链路故障/性能/三平台稳定性。
- **接缝/文件**：故障注入套件（新增）；隔离数据根；三平台 CI。
- **实施要点**：1) 注入：杀 Pi/杀服务/断网/丢响应/大项目/长历史；断言恢复、无重复、无遗留子进程（B §9.4–9.5）。2) Windows 进程树取消、长路径、Node 24 隔离；macOS/Linux 对照。3) 性能测量：LikeC4/SQLite 大历史吞吐/延迟（不在渲染热路径）；记录基线，不先重构（B §7）。4) sidecar 离线：Harness 暂停，用户可显式切普通 Pi，不假装已归档（B §7）。
- **验收标准**：
  1. 故障矩阵用例通过；
  2. 三平台 CI 绿；
  3. 性能基线报告（数值留存）；
  4. 离线降级断言。
- **风险/回滚**：性能不达标 → 测量后再考虑 worker/队列，不先大重构（B §7）；回滚 = 按票 revert。
- **产出物**：故障套件、跨平台报告、性能基线。
- **异常注**：依赖未覆盖 B-18/B-19/B-20/B-30/B-31，见 §6.1 S1。

#### B-37 · 灰度发布与回滚预案
`M6` ｜ 依赖：B-33, B-34, B-36 ｜ 估算：0.5–1 人日
- **目标/范围**：可灰度、可回滚，不破坏历史。
- **接缝/文件**：下游灰度渠道【设计】；回滚脚本；B-23 备份钩子。
- **实施要点**：1) 灰度：小范围下游渠道发布，收集契约/故障指标后合入发布线并打下游 tag（B §6.6）。2) 回滚：旧二进制前验证会话格式可读性；必要时恢复升级前备份到独立数据根；**不对新格式执行破坏性降级**（B §6.6）。3) 停用扩展/回滚后 L3 历史未丢断言（B §9.7）。4) 演练：发布→灰度→回滚全流程一次。
- **验收标准**：
  1. 灰度/回滚演练日志；
  2. 回滚后会话可读、L3 历史完整；
  3. 备份恢复独立根成功。
- **风险/回滚**：格式降级破坏历史 → 可读性验证强制；回滚本身即本票产出。
- **产出物**：灰度/回滚预案、演练证据。
- **异常注**：使用 B-23 备份钩子但依赖未含 B-23，见 §6.1 S3。

#### B-38 · 首版整体验收与文档
`M6` ｜ 依赖：B-18, B-19, B-20, B-22, B-23, B-30, B-31, B-35, B-36, B-37 ｜ 估算：0.5–1 人日
- **目标/范围**：全局 DoD 核验，交付首版文档与缺口登记。
- **接缝/文件**：`docs/downstream/`（用户/运维文档）；`research/decisions/` 汇总；整体归档 `research/`（G10）。
- **实施要点**：1) 逐条核验 §8.1 全局 DoD，留存证据索引。2) 用户文档：安装/自更新、主流程、ask/skills、Web 只读、fallback、备份/回滚。3) 更新缺口登记（§7）：已关闭/仍开放项；webfetch 官方性、L3 数据根、鉴权三项决策结论归档。4) 整体归档前置报告与本文（跨 run 相对链接需保持目录布局，G10）。
- **验收标准**：
  1. §8.1 清单全绿；
  2. 文档评审通过；
  3. 缺口登记更新；
  4. 归档链接可定位。
- **风险/回滚**：DoD 未达 → 不开首版，回查对应票；本票为验收票。
- **产出物**：首版验收报告、用户/运维文档、缺口登记、归档。

---

## 4. 依赖邻接表（63 条边）

> 边 = 「后置票依赖前置票」。独立复算：下表「依赖」列合计 63 条，「直接后继」列合计 63 条，与原文 §3.2 mermaid（63 条 `-->`）及 §3.4 索引表逐票一致。所有边由小号指向大号，DAG 无环。

| ID | 依赖（前置） | 直接后继（被依赖） |
|---|---|---|
| B-01 | — | B-02 |
| B-02 | B-01 | B-03, B-05, B-06, B-09, B-34 |
| B-03 | B-02 | B-10, B-35 |
| B-04 | — | B-08, B-11, B-21 |
| B-05 | B-02 | B-10 |
| B-06 | B-02 | B-10 |
| B-07 | — | B-25 |
| B-08 | B-04 | B-11, B-23 |
| B-09 | B-02 | B-27 |
| B-10 | B-03, B-05, B-06 | B-12, B-13, B-21, B-25, B-33 |
| B-11 | B-04, B-08 | B-12 |
| B-12 | B-10, B-11 | B-14, B-15, B-16 |
| B-13 | B-10 | B-14 |
| B-14 | B-12, B-13 | B-17 |
| B-15 | B-12 | B-17 |
| B-16 | B-12 | B-17 |
| B-17 | B-14, B-15, B-16 | B-18, B-19, B-20, B-24, B-26, B-36 |
| B-18 | B-17 | B-38 |
| B-19 | B-17 | B-38 |
| B-20 | B-17 | B-38 |
| B-21 | B-10, B-04 | B-22 |
| B-22 | B-21 | B-38 |
| B-23 | B-08 | B-38 |
| B-24 | B-17 | B-36 |
| B-25 | B-07, B-10 | B-36 |
| B-26 | B-17 | B-27, B-36 |
| B-27 | B-26, B-09 | B-28, B-29 |
| B-28 | B-27 | B-31 |
| B-29 | B-27 | B-30, B-31, B-32 |
| B-30 | B-29 | B-38 |
| B-31 | B-28, B-29 | B-38 |
| B-32 | B-29 | B-36 |
| B-33 | B-10 | B-34, B-37 |
| B-34 | B-33, B-02 | B-35, B-37 |
| B-35 | B-03, B-34 | B-38 |
| B-36 | B-17, B-24, B-25, B-26, B-32 | B-37, B-38 |
| B-37 | B-33, B-34, B-36 | B-38 |
| B-38 | B-18, B-19, B-20, B-22, B-23, B-30, B-31, B-35, B-36, B-37 | — |

**63 条边显式枚举**（按前置票分组，格式 `前置→后置`）：

```text
B-01→02
B-02→03,05,06,09,34
B-03→10,35
B-04→08,11,21
B-05→10
B-06→10
B-07→25
B-08→11,23
B-09→27
B-10→12,13,21,25,33
B-11→12
B-12→14,15,16
B-13→14
B-14→17
B-15→17
B-16→17
B-17→18,19,20,24,26,36
B-18→38
B-19→38
B-20→38
B-21→22
B-22→38
B-23→38
B-24→36
B-25→36
B-26→27,36
B-27→28,29
B-28→31
B-29→30,31,32
B-30→38
B-31→38
B-32→36
B-33→34,37
B-34→35,37
B-35→38
B-36→37,38
B-37→38
```

---

## 5. 决策闸门

### 5.1 READY 与决策登记规则（原文 §1.1/§1.3/§7）

- `READY` 当且仅当全部前置依赖为 `DONE`；**决策票还须结论已登记**。
- 决策/PoC 票（B-05/06/07/08/09）结论 + 证据链接 + 日期写入 `research/decisions/B-xx.md`（实施期产物）。
- **决策票先行**：B-07/B-08/B-09 是「先验证再实现」票，结论决定下游实现票分支；**未登记结论不得开始对应实现票**。
- **M1 结束须有** B-05/B-06 go/no-go 与 B-07/B-08/B-09 三项结论；任一「先验证」票结论未登记，对应实现票不得开始。

### 5.2 B-05 / B-06：方案 B 的 go/no-go 闸门

| 闸门 | go 条件（通过） | no-go 条件（失败处置） |
|---|---|---|
| **B-05 事件时序 PoC** | 运行时证据证明扩展事件足以驱动主 Harness 流程；事件轨迹含边界调用与 `continue` 计数；故障注入（重入/乱序/模型不按目录选取/无限续跑企图）全部断言通过；无无限续跑；结论登记并经第二人评审 | 时序不足 / 重入不可控 → **按 O §4 转 C**，不悄悄复制官方 TUI、不在 B 内暗藏第二 runtime；PoC 代码不合并发布线 |
| **B-06 widgets 可行性 PoC** | `ctx.ui.*` 局部 UI 能承载主 Harness 视图；interactive 模式正常渲染/交互（录屏或终端日志 + 组件快照）；能力缺口清单（可为空）；结论登记 | 缺口大 → 触发**「新 mode 闸门」**（扩大 UI 维护量、重新估算）或转 C；不得复制整个 InteractiveMode 称薄 fork |

- B-05/B-06 失败均按 O §4 转 C；B-06 的「新 mode 闸门」是受控扩张：须证明 widgets 不足，新增 `src/modes/<name>/` + `args.ts`/`main.ts` 分支并重估；出现大面积私有组件依赖按 C 重新立项（O §4）。新 mode **不是首期承诺**（§8.3：除非 B-06 闸门批准并重估）。

### 5.3 B-07 / B-08 / B-09：先验证再实现决策票

| 决策票 | 决定的下游分支 | 默认兜底（原文） |
|---|---|---|
| **B-07 webfetch 官方性** | B-25 实现来源：(a) 官方背书→按官方接入；(b) 社区候选 `pi-web-access` 通过审查→锁版本/许可/依赖接入；(c) 均不成立→自建最小 fetch custom tool | 自建最小 fetch custom tool；措辞不冒称官方 webfetch（G2 仍标「待确认」） |
| **B-08 L3 数据根格式** | B-11/B-23 读写/备份/迁移策略；以 marker 为准判定 loose/packed | 真实根只读、新根走 packed 初始化、迁移单独演练不默认执行、三种 SQLite 分责（archive 权威/current-state 同步值/index 可重建） |
| **B-09 模型快照鉴权** | B-27/B-28 DTO 语义（available/configured/unknown 三态） | 不把「已配置凭据」显示成「已验证可调用」；需完整 unavailable 列表时另作目录适配，不仅凭 available models 推定所有供应商 |

---

## 6. 待修订建议 / 异常

### 6.1 独立评审建议 S1–S8 核对

> **依据声明**：S1–S8 评审全文不在工作区（原文引用的相邻 run 目录本机缺失，见 §6.4）。以下判定基于**任务给定的建议主题**逐条对照原文现状；「部分写入」指原文含疑似回应措辞但关注点未完全消解。所有未完全写入项均列为**待修订建议**，**未擅自修改原文**。

| # | 建议主题 | 原文现状（证据） | 判定 |
|---|---|---|---|
| **S1** | B-36 依赖闭环 | B-36 依赖 = B-17/B-24/B-25/B-26/B-32（§3.4 与票内一致）；其验收覆盖「恢复、无重复」（B-18/B-19 能力）与 LikeC4/SQLite 性能（B-20 相关），但依赖**未含** B-18/B-19/B-20/B-30/B-31；闭环仅在 B-38 保证 | **未写入 → 待修订**（建议将恢复/知识维护/Web 页相关票纳入 B-36 依赖，或显式说明由 B-38 闭环） |
| **S2** | B-26 验收前向引用 | B-26 验收第 3 项仍为「L3 Web 可显示执行状态（联测 B-30）」；已标注联测票号，但仍列为 B-26 验收项，未显式「延至 B-30、非本票阻塞项」。B-30 属 M5 且依赖 B-26 下游链，按 §1.2 DoD（验收全过）B-26 无法先于 B-30 DONE。对比 B-17 有显式延后措辞「Web 完整验收在 M5，此处用 L3 现有 view 验证关联」 | **未完全写入 → 待修订**（建议显式延后或移入 B-30 验收） |
| **S3** | B-37→B-23 依赖 | B-37 依赖 = B-33/B-34/B-36；接缝明列「B-23 备份钩子」、验收「备份恢复独立根成功」，但 **B-23 不在前置依赖** | **未写入 → 待修订**（建议 B-37 增加 B-23 依赖） |
| **S4** | 兜底命令写法 | 多处不一致：§2.2「`/skill:name` 兜底」；B-14 接缝「`/skill` 兜底命令」；B-14 步骤 4「显式 `/harness-skill <id>` 兜底」；B-16「`/harness skill <id>`」；§8.1「`/skill` 兜底」。未统一，且原生 `/skill:name` 与下游 `/harness*` 关系未说明 | **未写入 → 待修订**（建议统一兜底命令写法并澄清原生/下游命令关系） |
| **S5** | B-27 接口引用 | B-27 接缝仍写「`session.subscribe` 事件」，全文**无源码锚点**，§9 已验证锚点清单未含此项；Pi 源码快照不在工作区，无法核实真伪 | **未写入 → 待修订**（建议实施时对照 v1.7.0 ExtensionAPI 核实并补锚点或更正接口名） |
| **S6** | 关键路径上限 | §3.3 写「下限约 14 人日、上限约 21 人日」；沿该路径逐票上限独立求和 = **20.5 人日**（下限精确 14）。「约 21」为取整表述 | **部分写入 → 待修订/确认口径**（若评审要求精确值或取整说明，建议标注 20.5≈21） |
| **S7** | B-06 证据口径 | B-06 验收为「录屏**或**终端日志 … + 组件快照」；含终端日志/组件快照选项，但「录屏」仍为并列可接受项，与 §1.2 DoD「命令 + 退出码 + 关键断言输出，不是截图单证」口径未完全对齐 | **部分写入 → 待修订**（建议明确录屏仅作辅助、以日志/断言为主证） |
| **S8** | B-19 联测措辞 | B-19 步骤 3 仍为「（子 task 关闭不关父 task，与 B-24 联测）」；B-24 与 B-19 同依赖 B-17、互为并行，B-19 验收不含该联测；原文未注明「该断言在 B-24/B-36 验证、非 B-19 阻塞项」 | **未完全写入 → 待修订**（建议注明联测归属与阻塞语义） |

### 6.2 其他内部不一致 / 歧义

- **A1 · B-17 验收前向引用 observation**：B-17 验收第 3 项「关联断言（toolCallId↔observation↔receipt）」，但 Pi observation adapter 是 **B-26** 产出（B-26 依赖 B-17）。原文未说明 M2 阶段如何满足该断言（是否借 L3 现有 observation 语义或延后）→ 歧义/前向引用，**原文未给出**澄清。
- **A2 · M3 退出闸门覆盖不全**：M3 闸门文字未显式列 B-20（freshness/sync）与 B-23（三层备份）核验项；二者由 §8.1 全局 DoD 覆盖，但里程碑闸门文本不完整。
- **A3 · 估算区间措辞**：§1.3「合计与 B §8 的 33–55 人日对齐」vs §3.4 实际合计 35–55（原文解释「下限略高因 M0 工程底座单列」）。「对齐」措辞与数值差并存，建议统一表述（非实质矛盾）。
- **A4 · 泳道 S1 漏列 B-13**：§3.3 泳道 S1 序列未含 B-13（M2，依赖 B-10）；泳道为【设计】指导非依赖约束，但易误读。另：泳道编号 S1–S4 与评审建议 S1–S8 撞号，本摘要已消歧。
- **A5 · 跨 run 引用链接本机不可解析**：见 §6.4。
- **A6 · `research/decisions/` 与 `research/` 归档根目录位置**：原文未明确相对项目根还是 run 目录 → **原文未给出**明确根位置。
- **A7 · B-21 与 B-08 潜在隐式依赖**：B-21 依赖 B-10/B-04，未含 B-08（数据根格式决策）；种子经 L3 `seedSkills`/单有效根，原文未说明 B-08 结论是否影响种子策略 → 可能的隐式依赖未声明（轻量观察，非必然缺陷）。

### 6.3 缺失字段清单（「原文未给出」）

> 38 票八字段格式齐全，无逐票结构字段缺失。以下为原文未给出的**值/结论/跟踪字段**：

- **逐票 owner / branch / actual / ledger 条目 ID**：§1.1 定义为跟踪系统字段，原文逐票**未给出**（实施期维护）。
- **B-05/B-06/B-07/B-08/B-09 决策结论**：实施期产物，原文**未给出**（仅给判定标准与兜底）。
- **B-15 续跑次数/预算数值**：原文**未给出**（明示「数值由 B-05 PoC 定」）。
- **B-35 候选上游 tag**：原文**未给出**（「实施时定」）。
- **B-33 发行 scope/命令/安装根定稿值**：原文**未给出**定稿（§2.3 给默认名 `@harnessl3-pi/pi-coding-agent` 等，「B-33 定稿」）。
- **B-24 递归/并发限制数值**：原文**未给出**。
- **B-25 fetch 超时/大小上限数值**：原文**未给出**。
- **Pi 侧 Node 版本（B-02/B-36 矩阵）**：原文仅「Pi 按上游要求」，具体版本号**未给出**（L3 侧给出 24.12–24.x）。
- **B-06 能力缺口清单内容**：原文**未给出**（PoC 产出，「可为空」）。
- **B-08 真实数据根实际格式（loose/packed）**：原文**未给出**（待核验，已给兜底）。
- **B-09 鉴权过滤最终语义**：原文**未给出**（待 PoC，已给三态兜底）。
- **B-07 webfetch 官方性结论**：原文**未给出**（P §3.4 已证仓库内无，G2 仍标「待确认」）。

### 6.4 环境性发现（只读核查）

- 原文头部以相对链接 `../../2026-12-02T…/research/…` 引用 B/P/H/X/O 五份前置报告，并称源码快照在相邻 run `repos/pi-1.7.0/`。经本机核查，`I:/AI` 下**未找到**这些 run 目录与报告文件（`find` 无匹配）。这与原文 R16/G10「跨 run 相对链接分发断链」风险一致，须由 B-38 整体归档保持目录布局。
- 影响：本摘要无法对照前置报告核实【事实】锚点（如 `session.subscribe`、各 `types.ts` 行号），仅能依据原文转录；相关核实留待实施期取得 v1.7.0 源码后进行。
- 本任务全程**只读** `docs/plan-b-tickets.md`，未修改原文、未写代码、未改其他文件；唯一新增文件为本摘要 `docs/plan-b-tickets-digest.md`。

---

## 7. 全局约束速查（适用于所有票，原文 §4/§6/§8）

- **上游门槛**：`npm ci --ignore-scripts && npm run build && npm run check`（biome/pinned-deps/runtime-deps/ts-imports/entry-graphs/install-lock/tsc/browser-smoke）+ 相关上游测试。
- **下游契约**：`npm run test:harness`（B-10 起建）：事件顺序/闸门/requestId 重放/恢复对账/skills 种子升级/投影脱敏/Web 只读。
- **L3 正式测试**（副本 + 临时 `HARNESSL3_HOME`）：`tests/v1/{task-cli,skills,packed-storage,history-recovery,request-recovery,freshness,web-auth,web-projection}.test.mjs`；不用原型 `server/*.mjs` 代替正式验收。
- **改动面白名单**（diff guard 强制）：允许新增 `src/extensions/harness/**`、`src/modes/<name>/**`（仅闸门后）、下游包目录、`scripts/downstream/**`、`docs/downstream/**`、发行资源；允许小改（须 ledger）`src/extensions/index.ts`、`src/main.ts`/`src/cli/args.ts`（仅闸门后）、bundle/publish/sync-versions 脚本、`package.json`、`install-lock/**`；**禁改** `interactive-mode.ts`、`agent-session.ts`、`core/tools/**`、`packages/tui/**`、`session-manager.ts`、`core/extensions/types.ts`。
- **数据/安全不变量**：父 TUI `AgentSession` 唯一推理状态；L3 controller 单写、同 requestId、先查 status；选择≠执行；写成功→pending 不自动 verified；Web 首期只读、loopback+Host/Origin+鉴权、凭据不进页面/日志/SSE/URL/localStorage；可停用可回滚、fallback 须显式、停用不删历史。
- **单票 DoD**（§1.2）：改动可独立合并；验收命令 CI+本地各跑一次留日志（命令+退出码+断言，非截图单证）；上游检查不回归；diff guard 通过；文档同步；可回滚。
- **首版明确不做**（§8.3）：新增 CLI mode（除非 B-06 闸门批准）、Web 写/切模型/写配置、浏览器独立驱动 agent、远程/多租户/公网、子代理隔离 worktree 并行写、向量库/语义检索、OMP 全量克隆、SDK 宿主主路径、L3 服务重写、自动零冲突同步承诺、性能优化先于测量。