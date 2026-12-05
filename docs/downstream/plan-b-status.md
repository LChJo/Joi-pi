# Plan B 状态板

## 第 25 层当前增量（2026-12-03）

本节覆盖下方旧时点描述，不修改旧判词；B-01–B-12 保留原状态。依据 `.artifacts/layer-25-closure/` 原始日志、快照与归档核验。独立模块已实施不等于里程碑放行。**跨平台待补。**

| 事项 | 本轮事实 |
|---|---|
| 共同最终门（完整 check） | **已解除**。两个一次性装配工作副本 `.artifacts/layer-24-assembly/{tree,check-replica}` 先经只读归属/安全预检，再压缩为同工作区已 ignore 目录内可验证离线归档（53,934 普通文件逐字节 SHA-256、4,553 目录、19 内部 junction 目标映射；0 外部链接、0 真实凭据/用户数据；257 个 credential/secret 命名经逐文件比对与生产基线字节一致，确认为上游/包内普通源文件）。归档读取核验与隔离恢复试验均通过（恢复后 11/11 候选指纹、5,318/5,318 源输入指纹与原 manifest 一致），确认可复原后才移除两目录。持久证据（报告/清单/补丁/日志/缓存/发行包/安装根/重建重装脚本）27/27 原字节保留。随后生产**原样完整 `npm run check` exit 0**，九阶段全部真实执行（Biome 2743 文件 No fixes applied、pinned/runtime-deps、ts-imports、entry-graphs、install-lock、根 tsc、examples tsc、browser-smoke），stderr 空，`--write` 改动 0 路径。未改检查/配置/忽略/guard，未以八独立诊断替代。 |
| 最终双 guard | 文档落盘后实测 **exit 0/0、607/607**，addition 594 + small 4 + exception 9，forbidden/unknown=0/0（`final-guard.*`/`final-ledger.*`）。九冻结 9/9、v4 2/2、共享 downstream/index.ts 7329B/`4dee137f…` 不变，HEAD/index 不变。 |
| B-13 收口 | 原 C1（历史日志命名）与六项登记已于第 24 层独立 ACCEPT；本轮共同门（完整 check exit 0）达成。按最新独立核定口径与任务治理登记 **B-13 DONE（2026-12-03，非 owner 票级签署）**。G1/G2/G3、历史联合 18/18、v4 双路径绑定不重放、不重新授权；历史 REVISE/两次 FAILED 保留原判词。 |
| B-23 收口 | 自身 DoD（隔离三层备份恢复 25/25、真实 L3 history-recovery 6/6、三层哈希、417/417 固定副本源核验、升级前备份钩子、index 可重建/current-state 不可丢）已于第 24 层独立 ACCEPT。本轮共同门达成，按同一口径登记 **B-23 DONE（2026-12-03，非 owner 票级签署）**。B-37 未来调用不是 B-23 前置门；原 tar 缺失如实保留，不宣称重核验 tar。 |
| 归档与恢复 | 归档 `.artifacts/layer-25-closure/archive/{payload.bin.gz,index.json}`；清单 `archive-manifest.json`；读取核验 `archive-verify.json`；恢复试验 `restore-trial.json`（试验目录已移除，不留 biome 扫描冲突）；候选可恢复核验 `candidate-restore-check.json`；持久证据核验 `durable-evidence-check.json`；移除记录 `removal.json`。old→archive 恢复映射与命令见 `report.md`。 |

**当前缺口（B-14–B-38 剩余）**：B-14 未实施（需 B-12/B-13，现已具备）；B-15/B-16 独立增量 IN_REVIEW，未正式装配；B-17–B-20、B-22、B-24、B-26–B-32、B-34–B-38 未实施，按依赖推进。B-21/B-25/B-33 独立增量与隔离装配候选 IN_REVIEW，**候选未合并**：共享入口现字节仍由 v4 固定沿革保护，须 M2/B-14 完整合并后统一精确授权；B-33 正式托管 updater、B-34 发行流水线待实施。真实最终树须重新 pack、隔离安装、启动、端到端交互验证；**真实 LLM 需合规通道**（不读取本地凭据）。Windows 为当前实测基准，**跨平台待补**。不签署 owner 票级或里程碑放行，不据此宣布后续票开工。

## 第 24 层当前增量（2026-12-03）

本节覆盖下方旧时点描述，不修改旧判词；B-01–B-12 保留原状态。依据 `.artifacts/layer-24-closure/` 原始日志、`layers/layer-23-integration.md` 及各独立报告。独立模块已实施不等于票级 DONE 或里程碑放行。**跨平台待补。**

| 事项 | 本轮事实 |
|---|---|
| 历史日志命名冲突（原 C1） | 已按本轮唯一授权执行可逆改名 `.artifacts/b13-review-2/biome.json` → 同目录 `biome-command.json`；独立预验 144B / SHA-256 `f9e78f872e15530ad298906dbb5b19aee848c4965a4a8debe3bf488e046d430e`，改名后复算一致、旧名无残留、映射可读取（`rename-mapping.json`/`rename-verify.json`）。原 deserialize 冲突不再出现；旧报告/脚本/判词字节保留，六个固定消费者引用记录在案。 |
| 完整 check 新阻断（授权外） | 原样 `npm run check` 仍 **exit 1**：并行装配泳道（work_8d1ca498）在 `.artifacts/layer-24-assembly/{check-replica,tree}/` 留下整仓副本，其 6 个根形 `biome.json`（含 apps/p2/p3 副本）被 Biome 发现为嵌套根配置而在第一阶段中止。生产根配置未变（`ab28b614…`），生产 apps/* 由根配置 `!!apps` 屏蔽，副本不受屏蔽。此 6 文件属另一已完成 Work 的证据副本，不在本轮唯一改名授权内，**未触碰**；精确阻断与最小后续处置见 `replica-config-blocker.json`。`--write` 实测改动 0 路径，HEAD/index 不变。 |
| B-21 私有模块诊断修复 | 只读诊断确认 health/index/seed.ts 共 8 项（2 处 `noImplicitAnyLet` + 3 文件 organizeImports/format）。在未冻结 addition 私有模块内做最小修复（`type Stats` 标注 + 定向 `--write` 仅这 3 文件），行为不变：模块 **14/14** 重测、定向 tsc/Biome exit 0、packages 全域只读 **exit 0（2742 文件，No fixes applied）**。新指纹沿革记于 ledger（PATCH-502/503/508 原值保留）。正式资源布局/接线仍待补。 |
| 六项合规登记 | 601→**607**（PATCH-602–607：B-14/B-15/B-16/B-25/B-33 报告或清单、B-03 预检报告）。逐项对当前复算、第23层 before/final 快照、deferred 计划、guard 字面 `A addition` 分类及原始交付源全部匹配；B-25/B-33 清单内部一致性 39/39、53/53。结构性插入诚实记录，原 601 条 id/顺序/字段与 v1–v4 绑定逐字节保留。 |
| 本轮真实验证 | 改名 exit 0；只读 Biome exit 1（副本配置）；原样完整 check exit 1（第一阶段中止，后八阶段未随该命令执行）；**八阶段独立无副作用诊断各 exit 0**（pinned/runtime-deps、ts-imports、entry-graphs、install-lock、根 tsc、examples tsc、browser-smoke；两 tsc stderr 空）；`build:offline` **exit 0**（固定 catalog SHA 校验、11 workspace、89 bundle 文件）。独立诊断不替代完整 check，不称完整 check 通过。 |
| 最终双 guard | 文档与 ledger 落盘后实测 **exit 0/0、607/607**，addition 594 + small 4 + exception 9，forbidden/unknown=0/0（`final-guard.*`/`final-ledger.*`；登记后预跑 `guard-preliminary.*`/`ledger-preliminary.*` 亦 0/0）。 |

**B-13 仍 IN_REVIEW**：原 C1 历史日志冲突已消除，但完整 check exit 0 因授权外的装配副本嵌套根配置未达成；需 owner 对该 6 文件作精确可逆处置（或移除一次性装配工作副本）后原样复跑完整 check，再经独立核定本轮新增证据。G1/G2/G3 不重放、18/18 不重放、历史 REVISE/FAILED 不改判。B-14 未实施；B-15/B-16/B-23/B-25/B-33 独立增量仍 IN_REVIEW，六模块正式装配、真实 LLM、最终发行安装/启动及端到端验收待补。其余逐票直接前置见下方第 23 层表。不签署 owner 票级或里程碑放行。

## 第 23 层当前增量（2026-12-03）

本节覆盖下方旧时点的 B-13–B-38 开工描述，不修改旧判词；B-01–B-12 保留原状态及其限制，不重新核定。独立模块已实施不等于票级 DONE 或里程碑放行。依据 `layers/layer-23-integration.md`、各独立报告及 `layers/layer-23-preflight.md`。

| Ticket | 当前事实与直接前置 |
|---|---|
| B-13 | IN_REVIEW；G1/G2/G3 既有独立核对通过，历史联合 18/18 不重放；本轮完整 check 仍阻断，待独立核定 |
| B-14 | 未实施；需 B-12、B-13 正式收口 |
| B-15 | IN_REVIEW；B-12 前置，私有闸门局部 21/21（历史本票实测），共享装配与 B-14 归档待补 |
| B-16 | IN_REVIEW；B-12 前置，私有 UI 局部 22/22、两组真实 ConPTY 各 16/16（历史本票实测）；未接入业务绑定、技能及正式模式切换 |
| B-17 | 未实施；需 B-14、B-15、B-16 正式装配与验收 |
| B-18、B-19、B-20 | 未实施；分别需 B-17 |
| B-21 | IN_REVIEW；依赖 B-10、B-04，独立种子/manifest/健康模块已实施；前序类型修复后模块 14/14、真实 L3 25/25；待合法接线、资源布局与统一验收 |
| B-22 | 未实施；需 B-21 |
| B-23 | IN_REVIEW；依赖 B-08，独立三层备份恢复 25/25、真实 L3 6/6；原 tar 缺失，已留固定副本 417/417 历史核对证据；待集成、统一验收和 B-37 调用 |
| B-24 | 未实施；需 B-17 |
| B-25 | IN_REVIEW；依赖 B-07、B-10，独立受限读取 25/25；待合法装配、集成会话及批准的正常网络互操作验证 |
| B-26 | 未实施；需 B-17 |
| B-27 | 未实施；需 B-26、B-09 |
| B-28、B-29 | 未实施；分别需 B-27 |
| B-30 | 未实施；需 B-29 |
| B-31 | 未实施；需 B-28、B-29 |
| B-32 | 未实施；需 B-29 |
| B-33 | IN_REVIEW；依赖 B-10，独立发行身份模块 35/35，隔离候选安装/启动已有证据；正式 CLI 与下游发行装配未批准 |
| B-34 | 未实施；需 B-33、B-02，明确发行身份、锁步、install-lock 与导入策略 |
| B-35 | 未实施；需 B-03、B-34 |
| B-36 | 未实施；需 B-17、B-24、B-25、B-26、B-32 |
| B-37 | 未实施；需 B-33、B-34、B-36 |
| B-38 | 未实施；需 B-18、B-19、B-20、B-22、B-23、B-30、B-31、B-35、B-36、B-37 |

本轮实际生产树：只读 Biome exit 1、原样完整 `npm run check` exit 1（历史配置名冲突，后续八阶段未执行）；离线 build exit 0，固定官方 catalog 校验、11 workspace、89 bundle 文件；独立根 tsc 与 examples tsc 各 exit 0，不替代完整 check。开工 guard exit 1，606/409，unknown/forbidden=0；第 23 层对 191 条现有可逐项复算路径及明确的新集成报告追加登记，六个待精确登记路径见集成报告。文档与 ledger 落盘后双 guard 实测 exit 1/1，各 607/601，unknown/forbidden=0/0，仅六条未登记；最终复跑原码见 `.artifacts/layer-23-integration/final-guard.*` 和 `final-ledger.*`。隔离门禁回归 88 拒绝、3 正常，exit 0；不以隔离回归或历史 409/409 冒充生产通过。

B-13 仍需历史证据名称的精确处置授权、完整 check exit 0 及独立核定。B-21/B-25/B-33 与 B-15 既有候选未合并；B-14/B-16 最终装配内容缺失。真实 LLM 通道、最终发行真实安装/启动及端到端验收待补；Windows 实测，**跨平台待补**。不签署 owner 票级或里程碑放行。

## 以下为前序状态板（历史时点，保留原文）

截至 2026-12-03。以下状态按本 Work 用户指定口径登记，不是本实现者签署验收或里程碑放行。

| Ticket | 状态 |
|---|---|
| B-01 | DONE |
| B-02 | DONE |
| B-03 | Windows 独立模板复核 ACCEPT；第 12 层增量验证见层报告 |
| B-04 | DONE |
| B-05 | go（附装配约束），第二人评审接受；票级待 owner 核定 |
| B-06 | go（附装配约束），真实 PTY 证据独立复核 ACCEPT；票级待 owner 核定 |
| B-07 | DONE |
| B-08 | DONE |
| B-09 | DTO 独立评审 ACCEPT（阻断 0、建议 5）；票级待 owner 核定 |
| B-10 | DONE（2026-12-03，按本次任务定稿口径；非 owner 票级签署） |
| B-11 | DONE（2026-12-03，独立复核 ACCEPT 后按本任务治理口径登记；非 owner 签署） |
| B-12 | DONE（2026-12-03，独立复核 ACCEPT 后按本任务治理口径登记；非 owner 签署） |
| B-13 | IN_REVIEW（v4 已获明确授权，G2 已接受，G3 补跑证据齐备；本轮完整 check 环境阻塞，待补证及独立复核） |
| B-14–B-38（逐票均适用） | 未开工；按依赖推进，本轮不实施 |

## 基准与缺口

三平台 CI 暂时放行，以 Windows 为当前实测基准；**跨平台待补**。这不降低 build、完整 check、guard、安装与启动要求，不将 Windows 结论替代为跨平台通过。

第 12 层登记 B-06 真实 PTY 增量、B-06 证据复核及 B-09 DTO 评审，接入五文件精确字节 v2 例外；整合实测见层报告。B-06 完整 InteractiveMode、transcript 双向滚动、editor/widget 共存已有真实 ConPTY 证据，独立复核 ACCEPT（10/10 屏幕匹配、源码 7/7）；驱动自身退出码缺独立外层记录，不作为独立证实事实。B-09 DTO 可作为后续语义输入，available 不等于已验证可调用，五项建议须交下游吸收。B-05 go 附装配约束，第二人接受结论与证据一致性，不代表 DONE。历史 no-go 和失败记录保留，不改判；B-10 历史增量见下节；B-11/B-12 历史治理见下节；B-13 当前治理见新增专节，B-14–B-38 未开工，不据此宣布后续开工或里程碑放行。真实 LLM 推理未验证，符合现有凭据边界的通道待用户提供。既有 DONE 标签未由本轮重新核定。

## B-13 当前治理（2026-12-03）

owner 本次明确批准 REQ-CON-B13-V4-EXCEPTION，仅两个固定路径和字节；G2 结构性登记已接受（非整文件纯追加），G3 已有真实固定 L3 夹具联合测试 18/18、exit 0。历史 REVISE 和两次 FAILED 保留。收口报告 `b13-closure-report.md`，本轮日志 `.artifacts/b13-closure/`；本轮离线构建 exit 0；完整 check exit 1，Biome 将历史证据 `.artifacts/b13-review-2/biome.json` 识别为配置而拒绝。未改检查、未移动历史证据；后续阶段未执行。双 guard exit 0/0、409/409，unknown/forbidden=0；九冻结与两 v4 文件未变。补齐完整 check 并经独立收口复核确认后才可按任务治理口径登记 DONE，不代表 owner 票级签署或 M2 放行。

既有当前树 Windows 安装证据：8/8 打包、安装成功、bundle 和安装后 CLI 各 4/4；非本轮重装。真实 LLM 待合规通道，跨平台待补。B-14–B-38 未开工。

## B-11 / B-12 历史治理（2026-12-03）

独立复核 `reviews/B-11-B-12-review.md`：两票均 ACCEPT（仅实施增量），票面阻断 0；实施依据 `b11-implementation-report.md`、`b12-implementation-report.md`。本任务据此登记两票 DONE，不改签独立报告，不代表 owner 票级签署或里程碑放行。

收口报告 `b11-b12-evidence/closure-report.md`；双 guard 原始输出 `b11-b12-evidence/closure-guards.txt`，最终 exit 0/0，CHANGES / LEDGER 385/385；离线构建、完整 check 均 exit 0（2722 files、No fixes applied），见同目录 build-offline.txt、full-check.txt。原 372 条 id/顺序/status 保留，追加 13 条，刷新状态板、缺口快照与 B-12 index.ts 指纹；无 unknown、无新增例外，guard 与九冻结文件未变。

未通过票面项：0。常设缺口仍为真实 LLM 未验证、跨平台待补、owner 签署未做、B-10 后新发行安装/启动冒烟待复跑、B-13–B-38 未开工；当前 catalog 保守阻断工具，完整技能执行闭环属后续票。仅 Windows 实测，不推断其他平台通过。

## B-10 v3 治理（历史收口时点，2026-12-03）

owner 已批准 REQ-CON-B10-V3-EXCEPTION 的单路径、3476 字节固定绑定。实施记录：`b10-evidence/v3-exception/implementation-report.md`；独立复核：`reviews/B-10-v3-exception-review.md`，ACCEPT 仅针对被审 v3 实施增量。本次按任务要求登记 B-10 DONE（2026-12-03），不改写历史 REVISE，不构成 owner 票级签署或里程碑放行。

收口证据：`b10-evidence/v3-exception/closure-report.md`、`closure-guards.txt`。双 guard 最终均 exit 0，CHANGES / LEDGER 372/372；`npm run build:offline` 与完整 `npm run check` 均 exit 0（2720 files、No fixes applied）。本轮只更新两个文档既有指纹，追加复核报告及两份收口证据，共 369→372 条；原条目 id、顺序、状态与其他字段保留。ledger 不授予路径权限。九冻结文件 9/9、guard、v1/v2/v3 记录字节未变；本轮不重做已复核的契约测试与负例。

该时点未重做安装与真实 provider 推理，跨平台待补；该时点 B-11–B-38 未开工，现状以上方当前治理为准。下节保留上一轮历史事实，不作为当前阻断状态，不升格其 REVISE 判词。

## B-10 上一轮治理记录（历史，2026-12-03）

按独立复核 **REVISE** 执行情形 B，不走 ACCEPT 分支。实现报告为 `b10-implementation-report.md`；独立复核为 `reviews/B-10-implementation-review.md`。本层不改生产实现、guard 或 ledger，不授予 v3 例外。

- F1：diff guard 未通过；复核原库存 264 路径、ledger 233，31 路径未登记。复核及本轮证据继续增加库存，31 不是最终未登记总量。ledger 本轮登记 **0 条**，原 233 条原样保留；package.json 的既有条目还须准确描述 test:harness。
- F2：`packages/coding-agent/test/harness-extension.test.ts` 为独立策略的 unknown，不能仅追加 ledger。精确 v3 提案、绑定及负例期望沿用独立复核报告，须另行批准和下发实现任务。
- 当前实测 `npm run build:offline` **exit 0**；完整 `npm run check` **exit 0**（2720 files、No fixes applied，两个 tsc 及全部原子阶段保留）。两 guard **exit 1 / 1**，未伪装通过。未登记和 unknown 两原因均仍存在。
- 九冻结文件对 `b03-exception.md` 绑定 **9/9** 匹配；命令前后原 264 路径、独立复核报告及复核完整性记录哈希无变化。状态板是本轮明确允许更新的文档，不将其后续变化当成原始材料被篡改。
- 命令、完整输出、退出码、键顺序与脚本哈希：`b10-evidence/governance/`（`before.json`、`after.json`、`build.*`、`check.*`；文档写入后 `final-guard.*`、`final-diff-guard.*`、`final-integrity.json`）。review 目录可见且原样保留；门禁实现未改，未做策略变异实验。
- 当前缺口快照：`gap-register-2026-12-03.md`；取代旧快照作为当前索引，旧快照和冻结主登记不改。**跨平台待补**；未重做 pack/install、真实 provider 推理或新的终端实验，不将历史安装证据升级为 B-10 新发行证明。

本层结论 **NEEDS_REVISE**。只记录治理阻塞，不签署验收、不宣告里程碑放行；B-11+ 不实施。既有 DONE 标签和历史判词仍待 owner 按原证据核定。

## 验证引用

- B-02 build/check：`b02-path-a/production-landing-report.md`、`b02-path-a/production/`。
- 安装/启动沿用 Work `work_bc9844e0-2a5e-4f24-bc69-ed03d4e3ef69` 的 Windows 证据：当前 bundle 4/4、安装后 CLI 4/4；本轮未复跑，未修改生产源码或依赖。
- 第 12 层报告：`layers/layer-12-integration.md`；门禁、负例、构建、完整 check 原始命令与退出码：`layers/layer-12-evidence.txt`。此前整合日志 `ledger-integration-evidence.txt` 保留历史身份，不替代本层实测。
- 十文件例外：`b03-poc-exception-v1.md`；本层五文件增量：`b03-poc-exception-v2.md`；九文件原例外：`b03-exception.md`。
- 原始失败尝试 `attempt-01-*`、`attempt-02-*` 均保留，未当作临时残留删除。

## 第 29 层最新状态（2026-12-03；以本节更新当前事实）

依据第28层独立静态核定（work_62242279-8851-4085-9feb-233b36229f04）与 `.artifacts/layer-29-b14-data/report.md`。上方各节为原时点记录，全部保留。本节仅维护状态，不改判历史 REVISE、FAILED、UNKNOWN 或既有 DONE，不构成门禁放行、票级验收或 owner 签署。**跨平台待补。**

| 事项 | 当前事实与范围限制 |
|---|---|
| B-01–B-12 | 既有状态及附带限制不变，不重评。 |
| B-13 / B-23 | 保留第25层原 DONE（非 owner 签署），原时点完整 check exit 0、双 guard exit 0/0、607/607 有效，不覆盖 B-14 新增后的生产树。 |
| B-14 静态事实 | 第28层独立测量九文件指纹；九路径仍未登记。三候选未合并，与历史类型检查 overlay 指纹匹配 3/3；不是装配或功能验收。第28层 REVISE 保留，B-14 仍 IN_REVIEW。 |
| B-14 新增局部证据 | 第29层 Windows/Node v24.22.3 纯数据测试实际 65/65（exit 0，stderr 0 B），固定良性普通 Markdown 术语表/摘要元数据，无真实用户数据。只绑定 `wire.ts`（4388 B，`98310fa5ba5ed4901af70f7ee3c419892e1633faf8800411d4b9c7862c4bc4f2`）与 `policy.ts`（1815 B，`03aed6d8ef05f643aa6a4a53787d9622653ef434df3d1f19cd0b1fb0fa23620b`）当前字节；运行前后六项输入/脚本指纹一致。未覆盖其余七文件，不重放历史测试，不代表全票或生产 check 通过。证据：`.artifacts/layer-29-b14-data/{before.json,after.json,runs/data/command.json,runs/data/stdout.log,runs/data/stderr.log}`。 |
| B-14 历史测试与门禁 | chain 9/9、host 2/2、candidate-host 1/1 为真实历史日志，尚缺与当前九文件/候选的完整运行输入字节绑定；新两文件纯数据证据不补签三组历史测试。历史分类 guard exit 1、CHANGES 616 / LEDGER 607（addition 603 + small 4 + exception 9，九条未登记，forbidden/unknown=0）保留失败身份，当前未重跑。静态分类不是登记授权。 |
| B-15 / B-16 | 保留第23层局部证据、IN_REVIEW；未正式接线，M2 未放行，B-17 前置未满足。 |
| B-21 / B-25 / B-33 | 独立增量和隔离候选非生产集成，仍 IN_REVIEW；不改共享入口或候选，不从候选成功推断正式发行。B-33 第25层本地受管更新候选有 16/16 局部测试、真实离线安装 exit 0（122 包）、CLI `1.7.0+harness.1` 启动及同版本判定证据；仅其原时点候选有效。现仅一个可信发行版本，真实跨版本验证仍缺第二版本。依据 `.artifacts/layer-25-b33/report.md`。 |
| 后续依赖 | B-22 仍需 B-21；B-34 仍需 B-33、B-02 与正式发行链验收；B-17–B-20、B-24、B-26–B-32、B-35–B-38 按第23层逐票前置表推进，未满足不得跳过，不宣布开工。 |
| 最终交付 | 全38票尚未闭合，最终生产树的完整 check、双 guard、实际离线 build、真实 pack/独立安装/启动、端到端真实 LLM、可复现安装运行说明仍无覆盖最终树的证据。既有构建及安装日志保持其原时点身份。 |

本次仅追加状态板、缺口快照与两文档指纹沿革，库存仍为原607项，无新登记，无新例外，九路径缺口未解除。第29层文档维护不运行项目代码、check、guard、build 或测试，不操作候选、保护文件或凭据。缺口与证据需求见 `gap-register-2026-12-03.md` 末尾第29层快照；保全证据见 `.artifacts/layer-29-docs/report.md`。本次没有需要立即请求的新增权限或资源。

## 第 30 层限定登记（2026-12-03）

本节仅更新第29层库存事实，保留上方历史判词。依据冻结票据 §4.3、现行独立 guard 的普通 A 类准入规则及本任务两字面路径授权，实际登记 PATCH-608（`packages/coding-agent/src/extensions/harness/b14-skills/wire.ts`）和 PATCH-609（`packages/coding-agent/src/extensions/harness/b14-skills/policy.ts`），均 B-14/type A、delivered-not-DONE。两文件精确 bytes/SHA-256 与第29层纯数据证据一致，基线无、未跟踪、未忽略；未修改源码。库存 607→609，仅此两项，不新增例外或分类权限。原607条及 v1–v4、九冻结、历史沿革保留；最小 JSON 结构插入及旧字节重建证据见 `.artifacts/layer-30-b14-registration/report.md`。

第29层 65/65、exit 0、stderr 0 B 仅是两份纯数据模块的原时点测试，本轮没有重跑。另七文件仍未登记，三候选未应用，历史三组测试的当前字节绑定缺口仍在。历史 guard 616/607、exit 1 保留，不从609条库存推断当前 guard 通过；本轮未执行双 guard、完整 check、build、测试、pack、安装、启动或真实 LLM。B-14 仍 IN_REVIEW，第28层 REVISE 及其他历史失败保留；B-13/B-23 既有 DONE 非 owner 签署。其他票及依赖状态不变，跨平台待补。
