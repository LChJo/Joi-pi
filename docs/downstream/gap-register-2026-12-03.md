# Plan B 缺口快照：2026-12-03

## 第 25 层当前快照（2026-12-03）

详见 `.artifacts/layer-25-closure/`（报告 `report.md`、原始命令日志、快照与归档核验）。下方旧快照保留原文和原判词，不以本轮局部成果追认历史 DONE。**B-13、B-23 按任务治理口径登记 DONE（非 owner 签署）；B-14–B-38 剩余票未实施/候选未合并。跨平台待补。**

| 缺口 | 本轮事实 / 解除条件 |
|---|---|
| B-13 完整 check（原授权外新阻断） | **已解除**：两个一次性装配副本 `{tree,check-replica}` 经只读预检（归属、未跟踪/未冻结、0 外部链接、0 真实凭据/用户数据、无活跃使用、空间可行）后压缩为可验证离线归档，恢复试验与候选指纹核验通过后才移除；持久证据 27/27 原字节保留。生产原样完整 `npm run check` **exit 0**，九阶段全执行，Biome 2743 文件 No fixes applied，`--write` 改动 0 路径。未放宽检查/配置/忽略。 |
| B-13 / B-23 DONE 登记 | 共同门（完整 check exit 0 + 最终双 guard exit 0/0、607/607）达成，既有绑定守恒（九冻结 9/9、v4 2/2、共享入口 7329B/`4dee137f…`、HEAD/index 不变）。按最新独立核定口径登记两票 **DONE（非 owner 签署）**。G1/G2/G3、18/18、B-23 DoD 25/25/6/6 不重放；历史 REVISE/FAILED 不改判。 |
| 台账余额 | 本轮无新增 git 可见路径（报告/日志/归档均在已 ignore 的 `.artifacts/layer-25-closure/`）；仅更新已登记的状态板/缺口快照/ledger 现行字节。最终双 guard **607/607**，addition 594 + small 4 + exception 9，forbidden/unknown=0/0。原 607 条 id/顺序/字段与 v1–v4 绑定逐字节保留；ledger 仅追加现行指纹沿革表，未新增 JSON 块。 |
| B-14–B-38 剩余 | B-14 未实施（需 B-12/B-13，现已具备）；B-15/B-16 独立增量 IN_REVIEW、未正式装配；B-17–B-20、B-22、B-24、B-26–B-32、B-34–B-38 未实施，按依赖推进，不提前放行。 |
| 候选未合并（B-21/B-25/B-33） | 独立增量与隔离装配候选保持 IN_REVIEW；共享入口现字节仍由 v4 固定沿革保护，须 M2/B-14 完整合并后统一精确授权；B-33 正式托管 updater、B-34 发行流水线/全 workspace 身份策略待实施。隔离候选安装/启动不等于正式发行。 |
| 最终安装与启动 / 真实 LLM | 正式最终树须重新 pack、隔离安装、启动、交互/故障验证；用户需提供合规真实 LLM 调用通道及明确测试预算，不要求提供或读取本地凭据。 |
| 跨平台待补 | Linux/macOS 真实 runner 仍待补，Windows 不替代三平台；不降低完整 check/build/guard/install/start 门槛。 |

本轮未修改门禁、检查配置、忽略、九冻结文件、v1–v4 绑定、共享 downstream/index.ts（7329B）及历史证据；未提交/推送/发布，未操作本地凭据或真实用户数据。归档/移除严格限定于两个自建一次性目录及本轮自有恢复试验目录。

## 第 24 层当前快照（2026-12-03）

详见 `.artifacts/layer-24-closure/`（报告 `report.md`、原始命令日志与快照）。下方旧快照保留原文和原判词，不以本轮局部成果追认历史 DONE。**B-13 IN_REVIEW，六个独立增量 IN_REVIEW；无 owner 票级签署。跨平台待补。**

| 缺口 | 本轮事实 / 解除条件 |
|---|---|
| B-13 原 C1（历史日志命名） | **已解除**：唯一授权可逆改名 `.artifacts/b13-review-2/biome.json` → `biome-command.json` 已执行，144B / SHA `f9e78f87…` 前后一致，旧名无残留，映射可读取；原 deserialize 冲突不再出现。旧报告/脚本/判词字节保留。 |
| B-13 完整 check（新阻断，授权外） | 原样 `npm run check` **exit 1**：装配泳道副本 `.artifacts/layer-24-assembly/{check-replica,tree}/` 的 6 个根形 `biome.json`（含 apps/p2/p3）被 Biome 发现为嵌套根配置而中止。生产代码层面已干净（packages 全域只读 exit 0、2742 文件）。该 6 文件不在本轮唯一改名授权内，未触碰。**解除条件**：owner 批准对 6 个副本配置的版本化精确路径可逆改名（保留字节与映射），或授权移除一次性装配工作副本 `{check-replica,tree}（报告/清单/补丁/完整性记录为持久证据），然后原样复跑完整 check 取得 exit 0；不放宽检查/配置/忽略。精确路径/字节/SHA 见 `replica-config-blocker.json`。 |
| B-13 独立核定 | 本轮新增证据（改名、B-21 修复、八阶段独立诊断、build、双 guard）尚需独立核定；G1/G2/G3 不重放、18/18 不重放、历史 REVISE/FAILED 不改判。完整 check exit 0 前不登记 DONE。 |
| 台账余额 | 开工 607/601（六项欠登记）→ 本轮逐项独立复算后追加 PATCH-602–607，**607/607**。最终双 guard exit 0/0，addition 594 + small 4 + exception 9，forbidden/unknown=0/0。原 601 条 id/顺序/字段与 v1–v4 绑定逐字节保留；结构性插入诚实记录。 |
| B-21 语言检查/装配 | 私有模块 8 项 lint/格式诊断已最小修复（行为不变，14/14 重测、定向 tsc/Biome exit 0、packages 全域只读 exit 0）；新指纹沿革已记。seed 静态资源布局、config.ts 资产 helper、安装后健康命令、共享入口指纹审批仍待补；B-22 需 B-21。 |
| B-23/B-25/B-33 装配 | 独立增量证据保持各自时点；正式固定 L3 集成、共享入口候选合并、B-33 正式发行身份与 B-34 发布链仍待统一审批与实施。 |
| M2 | B-14 需 B-12/B-13；B-15 局部闸门、B-16 局部 TUI 已实施，均未正式装配；共享入口现字节仍由 v4 固定沿革保护，须统一候选与精确独立审批；B-17 需 B-14/15/16。 |
| 最终安装与启动 / 真实 LLM | 正式最终树须重新 pack、隔离安装、启动、交互/故障验证；用户需提供合规真实 LLM 调用通道及明确测试预算，不要求提供或读取本地凭据。 |
| 跨平台待补 | Linux/macOS 真实 runner 仍待补，Windows 不替代三平台；不降低完整 check/build/guard/install/start 门槛。 |

本轮未修改门禁、检查配置、忽略、九冻结文件、v1–v4 绑定、共享 downstream/index.ts（7329B）及历史证据；未提交/推送/发布，未操作本地凭据或真实用户数据。唯一例外为授权内的历史日志改名。

## 第 23 层当前快照（2026-12-03）

详见 `layers/layer-23-integration.md` 及 `.artifacts/layer-23-integration/`。下方旧快照保留原文和原判词，不以本轮局部成果追认历史 DONE。**B-13 IN_REVIEW，六个独立增量 IN_REVIEW；无 owner 票级签署。跨平台待补。**

| 缺口 | 本轮事实 / 解除条件 |
|---|---|
| B-13 C1 / 完整 check | 只读 Biome 与原样完整 check 均 exit 1；实际 `.artifacts/b13-review-2/biome.json` 144B，SHA-256 `f9e78f872e15530ad298906dbb5b19aee848c4965a4a8debe3bf488e046d430e` 被误识别为配置。保留原位、原字节、原失败日志。owner 须批准 `layers/layer-23-preflight.md` §2.3 的唯一旧名到 `biome-command.json` 的可逆迁移及固定消费者路径映射，然后原样复跑完整 check；不移动其它文件、不改配置或弱化检查。G1/G2/G3 不重复授权，18/18 不重放。 |
| B-21 类型问题 / 语言检查 | 前序局部修复 5→0；本轮生产离线 build exit 0、11 workspace/89 bundle；根 tsc 与 examples tsc 独立 exit 0。完整 check 的后八阶段未随该命令执行，不能以独立 tsc 替代。 |
| 台账余额 | 开工 606/409，unknown=0、forbidden=0。191 个有前序精确字节来源的现有合法 A 项和本轮明确报告路径登记，保留旧 409 条；余下六项的精确字节与范围决策见下表及 `.artifacts/layer-23-integration/registration-plan.json`。文档和 ledger 落盘后双 guard 各 exit 1、607/601、unknown/forbidden=0/0，仅六条未登记；最终复跑原码见 `final-guard.*`、`final-ledger.*`。本轮隔离门禁回归 88 拒绝、3 正常，exit 0，不冒称生产 guard 通过。 |
| B-21 装配 | seed 静态资源布局、config.ts 资产 helper、安装后的健康命令、共享入口指纹审批；B-22 需 B-21。 |
| B-23 装配 | 正式固定 L3 417/417 的历史源核验及隔离三层恢复证据有效；原 tar 缺失，不能声称重核验 tar。B-37 调用、停写确认及实际发行/还原流程尚待安全集成。 |
| B-25 装配 | 独立本地测试已实施；共享入口候选未应用，需与 B-13、M2 其他接线统一审批，真实业务会话及合规正常网络互操作待补。 |
| B-33 装配 | 6 个候选未应用；4 个现行 unknown 既存 M 路径需独立 owner 范围决策，另两个 install-lock 属既有 small 谓词但仍需正式合并决策。B-34 决定发布暂存或 workspace 改名/alias、生成器与托管根，不能将隔离候选安装当正式发行。 |
| M2 | B-14 需 B-12/B-13；B-15 局部闸门、B-16 局部 TUI 已实施，均未正式装配，B-14 归档、B-15 生命周期、B-16 业务状态与显式普通模式处理未完成。共享入口现字节仍由 v4 固定沿革保护，须统一候选和精确独立审批；B-17 需 B-14/15/16。 |
| 后续依赖 | 状态板第 23 层逐票表；B-18/19/20/24/26 依赖 B-17，B-22 依赖 B-21，B-27–32 依赖投影链，B-34–38 依赖各真实发布及验收前置，不提前放行。 |
| 最终安装与启动 / 真实 LLM | 既有 B-13 安装与 B-33 隔离候选证据保持各自时点；正式最终树须重新 pack、隔离安装、启动、交互/故障验证。用户需提供合规真实 LLM 调用通道及明确测试预算，不要求提供或读取本地凭据。 |
| 跨平台待补 | Linux/macOS 真实 runner 仍待补，Windows 不替代三平台；不降低完整 check/build/guard/install/start 门槛。 |

六个未登记路径均为独立 guard 认可的 addition/A，不是 forbidden/unknown，也不是新例外请求。B-14 超出本次六票登记范围；其余五项缺少任务所引前序交付清单内可独立比对的完整 SHA-256/bytes 对，当前测量仅供精确决策，不以本次测量自授权。需明确确认以下字面路径、票号、type A、bytes/SHA 后追加；不改已有字节。

| Ticket | 路径 | bytes | 当前 SHA-256 |
|---|---|---:|---|
| B-14 | `docs/downstream/b14-implementation-report.md` | 6836 | `be8731f1792f2858548a4439c65cee12e586701726f54715bc9938435b902e98` |
| B-15 | `docs/downstream/b15-local-increment.md` | 10794 | `46b8fe0115c80eb1b9a975cf5cabcd821b79e846fee2363d5453b0863452df6b` |
| B-16 | `docs/downstream/b16-local-increment.md` | 15874 | `0d0b14494c22f81240dc7e18f5ec704f39bf6291f6447721b363944c0383ce4e` |
| B-25 | `docs/downstream/b25-evidence/fingerprints.json` | 6762 | `1056631bf5386b29f35ad632a95ec1662697a50e5a6237cea4480b2d69c50b2a` |
| B-33 | `docs/downstream/b33-evidence/fingerprints.json` | 10592 | `f6cc849863c83b2b107c25ca9aff07d219a13aadf8b59d5a69d138c89cf07cef` |
| B-03（治理报告） | `docs/downstream/layers/layer-23-preflight.md` | 18089 | `8237db3165b216b7d9fc4f8651c91a7aa93eb1eb324ddf1a47762fed9d461038` |

## 以下为 B-13 当前快照原文（历史时点）

## B-13 当前快照（2026-12-03）

**B-13 IN_REVIEW**：本次 owner 明确批准 v4 双路径固定字节例外（REQ-CON-B13-V4-EXCEPTION）；接受 G2 结构性登记（REQ-CON-B13-STRUCTURAL-REG）；G3 补跑 18/18、exit 0，固定 L3 commit a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23 / 0.1.10。原两次 FAILED、两份 REVISE 不改判。收口报告 `b13-closure-report.md`；本轮构建、完整 check、双 guard 及边界核验见 `.artifacts/b13-closure/`；双 guard exit 0/0、409/409、unknown/forbidden=0，九冻结及两 v4 字节未变；最终独立复核尚待确认。

| 当前缺口 | 影响与最小处置 |
|---|---|
| B-13 完整 check 新证据 | build:offline exit 0；完整 check exit 1，历史证据 `.artifacts/b13-review-2/biome.json` 被 Biome 误识别为配置；保留原文件及失败日志。另获精确授权后，将该历史证据以保留字节和索引的方式移出配置文件名冲突，再原样复跑完整 check；不放宽检查 |
| B-13 最终独立收口复核 | 补齐本轮完整 check 并核对本次授权、G2/G3 与最终证据后方可按任务治理口径登记 DONE；不要求重放有效动态证据 |
| 跨平台待补 | Windows 实测，Linux/macOS 后补；不降低构建、完整 check、guard、安装启动门槛 |
| 真实 LLM 待合规通道 | faux 与自动化 UI 不代表真实远端推理；后续合规调用测试 |
| owner 票级/里程碑签署 | 尚无本轮签署；不追认既有状态差异，不放行 M2 |
| 安装与启动 | 已有当前树 Windows 8/8 打包、真实安装 exit 0、bundle/安装后 CLI 各 4/4 的证据；本轮未重装，最终发行前仍需新发行验收 |
| B-14–B-38 未开工 | 剩余 25 票按依赖后续推进；完整 Plan B 尚未交付 |
| 其他常设缺口 | 人工 TUI、RPC 子进程业务交互、B-04 H 快照/发布隔离、后续契约/预算/装配约束仍按历史来源跟进；两次历史 artifact 缺失清单仍未取得 |

## 以下为 B-11 / B-12 快照（历史，不代表当前库存与后续票状态）

当前：**B-11、B-12 DONE**，仅按本治理任务口径登记；依据 `reviews/B-11-B-12-review.md` 两票限定 ACCEPT，票面阻断 0，不构成 owner 票级签署或里程碑放行。B-10 已收口；B-13–B-38 未开工，本轮不启动后续票。Windows 为唯一实测基准，**跨平台待补**。

本轮双 guard exit 0/0、385/385；build:offline 与完整 check exit 0/0（2722 files、No fixes applied）；九冻结文件 9/9。见 `b11-b12-evidence/closure-report.md` 及同目录原始日志。开工 9 条缺登记均以既有 addition 谓词登记，无 unknown、无新增例外。B-12 index.ts 既有条目指纹已刷新；v3 仍只覆盖原 B-10 单文件。

| 当前缺口 | 影响与处置 |
|---|---|
| 真实 LLM 未验证 | faux 契约不代表远端推理；后续须使用合规测试通道取得实际调用证据 |
| 跨平台待补 | 不宣称 Linux/macOS 可运行；真实 runner 后补 build/check/guard/安装启动 |
| owner 票级/里程碑签署未做 | DONE 是本任务登记，不替代 owner 核定，历史状态差异不追认 |
| B-10 后新发行安装/启动冒烟待复跑 | 本轮仅构建/check，不升级旧安装证据；发布前重新 pack、隔离安装与启动 |
| B-13–B-38 未开工 | 项目主体未完整交付；按依赖另行实施，当前 catalog 保守阻断工具不等于完整技能执行闭环 |
| 其他常设缺口 | 交互覆盖、B-04 H 快照/发布隔离、后续契约/预算/装配约束仍沿下方历史来源逐项跟进，无新证据关闭 |

## 以下为 B-10 收口快照（历史，不代表当前库存与后续票状态）

该时点：**B-10 DONE（2026-12-03，按本次任务定稿口径）**。独立技术复核 ACCEPT 仅限被审 v3 实施增量；本次定稿不构成 owner 票级签署或里程碑放行。Windows 11 / Node v24.22.3 为唯一实测基准，**跨平台待补**。

## v3 当前缺口与证据

owner 决策 REQ-CON-B10-V3-EXCEPTION 已批准单路径固定字节，实施及完整命令见 `b10-evidence/v3-exception/implementation-report.md`；独立复核 `reviews/B-10-v3-exception-review.md` 已给出限定范围 ACCEPT。F2 unknown 测试路径缺口关闭：仅原获批 3476 字节绑定可接纳，不扩大其他路径权限。F1 精确登记缺口经本次登记复核报告及两份收口证据关闭；ledger 369→372，保留原 id/顺序/状态，仅刷新状态板及本快照指纹。

最终实测见 `b10-evidence/v3-exception/closure-report.md` 与 `closure-guards.txt`：双 guard exit 0/0、372/372；build:offline 与完整 check exit 0/0（2720 files、No fixes applied）；九冻结文件 9/9、guard 和 v1/v2/v3 原字节未变。不将历史 REVISE 改签 ACCEPT，下方原记录继续保留历史身份。

仍有缺口：owner 票级/里程碑签署未完成、跨平台待补、真实 LLM/provider 推理待合规凭据通道、新发行安装待重验、B-11–B-38 未开工。Windows ConPTY 不等于全部交互场景通过；B-04 H 快照/发布隔离及后续契约、预算、装配约束仍按下方历史来源逐项跟进。冻结票据与旧快照不变。

## 以下为上一轮快照原始记录（历史，不代表 v3 当前状态）

历史结论：**NEEDS_REVISE**。下文“当前”“本轮”“未批准”均指 v3 授权前的原时点，保留其证据身份。

## 来源与快照关系

以 `reviews/B-10-implementation-review.md` 的 REVISE、F1/F2、精确路径清单和 v3 提案为准，票面为冻结的 `docs/plan-b-tickets.md` B-10。实施报告 `b10-implementation-report.md` 不等于独立放行。当前状态见 `plan-b-status.md`。

本快照取代 `gap-register-2026-12-02.md` 作为当前缺口索引；旧快照原字节保留，旧时点的未实施、失败和未交付描述不改写。冻结主登记 `docs/plan-b-gap-register.md` 不修改。本快照不追溯升格历史判词，也不使旧快照中所有缺口自动闭合。

## 本轮真实执行

复现入口：仓库根运行 `node docs/downstream/b10-evidence/governance/capture.mjs`。完整 stdout/stderr、命令、退出码、平台、时间见 `b10-evidence/governance/`。日志 UTC 时间对应本地 2026-12-03。

| 检查 | 当前结果 | 证据 |
|---|---|---|
| npm run build:offline | exit 0；固定官方 catalog SHA-256 校验、完整构建、Harness inlined、89 bundle files | governance/build.txt/json |
| npm run check | exit 0；2720 files、No fixes applied；依赖、导入、entry graph、install-lock、两个 tsc、browser-smoke 全执行 | governance/check.txt/json |
| npm run check:patch-ledger -- --explain | exit 1；未登记与 unknown 均存在 | governance/guard.txt/json；文档写完后 final-guard.txt/json |
| node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain | exit 1；同上，不是另一个放宽实现 | governance/diff-guard.txt/json；文档写完后 final-diff-guard.txt/json |
| 九冻结文件 SHA-256 | 9/9 与 b03-exception.md 匹配 | governance/after.json；final-integrity.json |
| ledger / guard | 登记 0 条；既有 233 条、id/顺序/数量不变；两 guard 原字节与哈希不变 | governance/before.json、after.json、final-integrity.json |

表中 governance 路径均相对 `b10-evidence/`。命令输出库存会随着证据文件落盘增加；以各次日志的时点为准，不把较早的 31 条未登记当作最终总量。未修改门禁谓词，因此不进行授权清单变异或负例实验，不以历史负例通过数替代本次测试。review 目录与报告可见且保留，不删除其隔离缓存或失败日志。

## 未解决事项

| ID / 未解决事项 | 受影响要求 | 证据 | 影响 | 建议处置 | 用户提供或裁决 |
|---|---|---|---|---|---|
| F1 全量精确 ledger 登记欠缺 | B-10 diff guard；REQ-CON-PLANB-VERIFY、REQ-DEL-PLANB | 独立复核 F1、inventory-original.json、final-inventory.tsv；本轮双 guard 输出 | guard 阻塞，B-10 不能 DONE | 按批准范围逐字面路径登记全部实际净变更和证据；package.json 用途需涵盖 test:harness。REVISE 分支本轮不登记有争议路径，也不批量接纳 | 先解决 F2 并下发有界修复任务；本快照不是授权 |
| F2 测试路径 unknown / v3 未批准 | B-10 diff guard；独立路径授权；REQ-CON-B03-EXCEPTION 不覆盖该路径 | 独立复核 F2、v3 提案；双 guard 的 unknown 拒绝 | 仅追加 ledger 无法修复 | 下节精确提案先获独立范围批准，再实现固定映射、保持旧谓词并做 fail-closed 反例；不能修改测试断言或重绑漂移后的哈希 | 是否批准精确 v3 范围及另行下发 guard 实施任务；当前无批准 |
| 跨平台待补 / 三平台 CI 未实跑 | REQ-CON-WIN-BASELINE；B-02/B-03 与后续 CI | 独立复核仅 Windows；本轮 platform win32；downstream-ci.yml 不是 CI 运行证明 | 无 Linux/macOS 或三平台通过结论 | 后续在真实三平台 runner 重跑构建、完整 check、guard、安装与启动；不能用 Windows 代替 | 另行授权推送以触发 CI，或提供自托管 runner；本轮禁止 commit/push |
| B-11–B-38 未开工，项目未完整可运行 | REQ-OBJ-PLANB、REQ-DEL-PLANB、REQ-CON-PLANB-SRC | 状态板；B-10 阻塞；票据依赖图 | L3 单写服务、业务工具、Web 投影及发布链未全部交付 | B-10 治理修复与 owner 核定后按依赖推进，不提前实现后续票 | 后续有界任务与里程碑核定；本轮不宣告开工 |
| 真实 provider 推理未验证 | REQ-CON-PLANB-VERIFY；REQ-OBJ-PLANB | 原安装 smoke 无 provider 凭证；B-10 faux 测试不是远端调用证明 | 不能宣称真实推理或完整业务运行 | 另行安排受控真实 provider 测试，明确模型、费用与日志脱敏边界；不读取本地凭据，不继承 provider 环境 | 提供合规测试通道或明确环境受限处理；不要求在文档中提供密钥 |
| tmux 等交互环境门未全部闭合 | 原交互测试规范；运行实证要求 | 旧快照 G-04；B-06 real-pty-report、独立复核；B-10 review 的 ConPTY config 证据 | Windows ConPTY 已证实的限定场景不等于全部交互推理或 tmux 规范通过 | 保留已取得 ConPTY 证据，不回退成“完全无 TUI 验证”；若要 tmux 规程，另备合规环境并完整实测 | 提供 tmux 环境或确认对应环境限制；跨平台待补 |
| 新发行 pack/install/smoke 尚未重验 | REQ-DEL-PLANB、REQ-CON-PLANB-VERIFY | B-10 review：本票未重装；既有 B-02 安装证据 | 构建/config 成功不等于当前新发行包已安装 | 发布验收时重做真实打包、隔离安装与启动，保留产物哈希；不擅加为 B-10 新票面阻断 | 发布任务与环境安排；本轮不改历史安装判词 |
| owner 票级核定及历史状态差异 | 票级/里程碑治理；REQ-CON-PLANB-SRC | review“历史判词与残留”；状态板既有 DONE 标签；B-05/B-06 附约束、B-09 DTO ACCEPT | 不能把局部 ACCEPT 当票级 DONE；旧状态板升格差异不追认 | owner 依据原始证据分别核定；保留旧失败、no-go 和复核限制 | owner 裁决；本实现者不签署 |
| B-04 H 快照对应与发布隔离级别 | 旧快照 G-06/G-07；真实源码与发布边界 | b04-report.md、l3-baseline.md；旧快照 | 本轮无新证据可关闭发布前问题 | 发布前核定历史 H 对应及是否要求 OS/容器级隔离；不把应用路径隔离描述成安全沙箱 | 接受固定 commit 替代或提供 H 快照；确认隔离级别 |
| 后续契约、预算与装配约束 | 旧快照 G-09/G-10/G-12；B-05–B-09 决策 | decisions/B-05.md 至 B-09.md、B-09-dto-review.md、layer-12-integration.md | 旧“决策全部空缺”已不是当前状态，但不能宣称未来业务契约已落实 | 后续票逐项吸收 B-05/B-06 装配约束、B-09 五建议、有限预算与依赖歧义；不修改冻结票据 | 有重大语义分歧再提交 owner 决策 |

## F2 精确 v3 提案（引用独立复核，不实施、不授权）

建议记录路径：`docs/downstream/b03-harness-test-exception-v3.md`，本轮不创建。唯一绑定：

```json
{
  "packages/coding-agent/test/harness-extension.test.ts": {
    "sha256": "fae4f5dbf87b9222b19ae44dbbe765087afed68e206b07cd8dcf2cc3b430c597",
    "bytes": 3476,
    "ticket": "B-10",
    "type": "A"
  }
}
```

无 glob、无目录前缀、无自动接纳 ledger 新键。获批后的 guard 独立固定映射必须固化以上五项，authorization 精确引用 v3 记录，记录仅供三方比对，不从可编辑记录或 ledger 导出授权集合。保留 forbidden 优先、九冻结文件、v1/v2 绑定和既有分类键。

负例期望沿用复核：清单外测试即使登记仍 unknown/exit1；已列路径单字节变化 exit1；清单缺失、JSON 畸形、多块、多键、非对象、非普通文件、非 A、任一字段错误均 exit1；仅给记录或 ledger 加键不扩大授权；只有正确绑定且完整精确登记的现有树才可能 exit0。本轮实际执行这些反例 **0 项**，没有获批就不改 guard。

## 本轮停止线

仅更新状态板、新增本快照与 governance 证据；不修改 ledger、guard、九冻结文件、旧快照、独立复核、生产实现或历史判词。不联网，不读写凭据，不 commit/push，不实施 B-11+。新文档与证据仍未登记且会被 guard 正确拒绝；这不是豁免。NEEDS_REVISE 的两阻断为 F1/F2，完整 build/check 通过及九文件一致不能替代 diff guard 通过。

## 第 29 层最新缺口快照（2026-12-03）

以本节更新当前事实；上方旧时点快照及判词原样保留。来源：第28层独立核定 REVISE（work_62242279-8851-4085-9feb-233b36229f04）、`.artifacts/layer-29-b14-data/report.md` 与原始记录、第25层共同门/候选证据。B-13/B-23 保留既有 DONE（非 owner 签署），B-14 保持 IN_REVIEW；不重新签署历史判词。**跨平台待补。**

第29层新增实际验证仅为普通文档元数据的固定良性纯数据输入：`wire.ts`/`policy.ts` 两文件 65/65、exit 0、stderr 0 B，运行前后六文件指纹相同。只建立这两份源码与本次测试的字节绑定；其余七文件及三组历史测试未获完整绑定。历史分类 guard 616/607、exit 1，九路径未登记，失败原判保留。三候选未合并。本次文档维护不是该测试的重跑，不运行项目代码、check、guard、build 或测试。

| 缺口 | 受影响要求 | 实际证据 / 影响 | 推荐补足方向 | 后续所需证据或资源 |
|---|---|---|---|---|
| B-14 当前字节与历史测试绑定不完整 | 票据 §4.4、B-14 DoD；REQ-CON-PLANB-VERIFY | 第28层九文件指纹；历史 chain 9/9、host 2/2、candidate-host 1/1 日志一致，运行输入清单不足；三候选仅与历史类型检查指纹一致 3/3。第29层仅两文件纯数据 65/65，不能外推其余七文件或候选 | 保留原日志身份；后续仅在合规范围取得与实际输入字节、真实命令及结果绑定的新证据，不人为补造旧时点指纹 | 真实运行输入清单与可核验结果；当前无需用户补交资源 |
| B-14 九路径未登记 | B-03 精确双向库存；REQ-CON-B03-EXCEPTION、REQ-CON-B13-V4-EXCEPTION | 第28层分类原日志 616/607、exit 1，九条未登记；本次维持607项原库存，静态分类不能代替批准或双 guard | 保留缺口，后续合法范围另行核定；不以文档或 ledger 自行授权，不扩大例外 | 本次不登记、不请求新权限；实际门禁证据仍缺 |
| 候选未合并 / 共享入口保护 | REQ-CON-PLANB-SRC；既有 v1–v4 绑定、B-14 及 M2 | B-14 三候选未应用；第28层生产入口 7329 B / `4dee137f…` 与保护绑定一致。B-15/16 局部证据未接线，B-17 前置未满足 | 保持保护与候选分离；后续按票面前置核定良性、合规范围及正式交付证据，不提前放行 | 实际合法生产验收证据；本次不接线、不批准候选或新例外 |
| B-21 / B-25 / B-33 非生产集成 | 各票 DoD、REQ-DEL-PLANB、REQ-CON-PLANB-VERIFY | 局部与隔离候选证据保留，未正式合并；不能当作生产集成。B-22 依赖 B-21，B-34 依赖 B-33/B-02 | 保持 IN_REVIEW，按真实前置及合规验收范围推进，不跳过 B-22/B-34 前置 | 正式生产交付的实际验收证据；本次无新实测 |
| B-33 第二可信发行版本缺失 | B-33 跨版本升级、B-34 / B-37 后续发行验收 | 第25层候选 16/16、离线安装122包 exit 0、CLI `1.7.0+harness.1`、同版判定有效，但仅有一个可信发行版本；不等于真实跨版本升级成功 | 保留同版原证据，避免用重复同版安装替代跨版本验证；未来在真实可信版本齐备时取得验证结果 | 到相应验收门时提供第二个可信发行版本及可独立核验的发行身份/完整性证据；本次不获取、不请求 |
| 全38票 / 依赖未闭合 | REQ-OBJ-PLANB、REQ-CON-PLANB-SRC、REQ-DEL-PLANB | 状态板第23层逐票前置，结合第25/28/29层当前事实；B-17–B-20、B-22、B-24、B-26–B-32、B-34–B-38 仍未实施；已有局部增量不等于里程碑放行 | 按真实前置及限定合规范围完成验收；B-38 全局 DoD 不跳过依赖；不重评既有 DONE 或 owner 签署 | 各票实际交付证据与必要核定；本次不宣布开工 |
| 当前生产完整 check / 双 guard / 离线 build | REQ-CON-A0-OFFLINE-BUILD、REQ-CON-WIN-BASELINE、REQ-CON-PLANB-VERIFY | 第25层原样完整 check exit 0（九阶段，无自动修复）、双 guard exit 0/0、607/607 仅为原时点成功；第24层离线 build 原时点 exit 0。新增 B-14 后无本次成功实测，历史616/607 guard失败不得升格 | 最终合法生产树需原样实跑完整 check、双 guard、已批准离线 build，保留真实退出码、计数、输入及产物哈希；不弱化门禁，不用历史或静态推断替代 | 实际最终树完整命令日志；本次三项均未做 |
| 最终 pack / 独立安装 / 启动 / 复现说明 | REQ-DEL-PLANB、REQ-CON-PLANB-VERIFY | 既有真实构建、安装启动和隔离候选证据仍有效于各自时点；未覆盖最终树。无最终整合版本可复现安装运行说明 | 待合法最终树齐备，取得真实打包、隔离安装、启动及对应产物完整性记录，交付按实测可复现说明 | 最终发行物与真实安装启动日志；本次未做，不将旧记录当作最终树 |
| 端到端真实 LLM | REQ-OBJ-PLANB、REQ-CON-PLANB-VERIFY | faux、纯数据及局部证据不是远端真实推理或业务运行验收；最终树端到端证据缺失 | 在合规的良性验收范围保留真实调用及脱敏结果，不以模拟结果冒充 | 到对应验收门时需合规调用通道、明确预算及实际证据；本次不调用、不获取或处理凭据、不请求资源 |
| 跨平台待补 | REQ-CON-WIN-BASELINE | 已有证据仅 Windows；Linux/macOS 未补，跨平台 CI 暂缓不等于通过 | 后续真实平台 runner 取得 build/check/guard/install/start 证据，保持既有标准 | 届时需可信平台运行证据；本次不启动跨平台验证 |

原有其他常设缺口（交互环境、B-04 H 快照/发布隔离、契约/预算、owner 核定等）仍按历史来源跟进，无新证据关闭。上述每项实测或资源缺口均不能仅靠修改报告解除。本次只维护两份文档与现行指纹沿革，无新库存条目、例外、策略、功能或票级判词。保全证据见 `.artifacts/layer-29-docs/report.md`。

## 第 30 层限定登记增量（2026-12-03）

本节仅更新第29层库存缺口：在普通 A 类独立准入与本任务精确路径范围内，PATCH-608 `wire.ts`（4388 B / `98310fa5ba5ed4901af70f7ee3c419892e1633faf8800411d4b9c7862c4bc4f2`）及 PATCH-609 `policy.ts`（1815 B / `03aed6d8ef05f643aa6a4a53787d9622653ef434df3d1f19cd0b1fb0fa23620b`）已登记，均为 `packages/coding-agent/src/extensions/harness/b14-skills/` 下的 B-14/type A 普通文档纯数据模块。库存607→609，另七文件仍欠登记；没有新例外、策略变更、源码修改或正式集成。三候选仍未应用，历史三组测试缺完整当前字节绑定。第29层65/65历史纯数据结果仅覆盖本次两文件。

历史616/607 guard exit 1 为原时点失败，保留原判。本轮只是限定文档登记及静态保全核对，未执行项目双 guard、负例、完整 check、build、测试、pack、安装、启动或真实 LLM，不以库存609或局部历史成功替代这些实际验收证据。B-14 保持 IN_REVIEW，B-13/B-23 既有 DONE 非 owner 签署；其他未消除缺口及依赖条件沿用第29层，跨平台待补。旧字节快照、精确结构差异、原/新指纹与核对结果见 `.artifacts/layer-30-b14-registration/report.md`。
