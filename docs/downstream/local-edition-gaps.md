# 限定版本地发行缺口登记（local-edition）

**第33层现行状态见 §6。以下 §1–5 原样留存为第32层历史快照，不代表当前门禁红。**

日期：2026-12-04。基线：`fb0fe823539f6d04850f6e34748c01f01f212e1f`（baseline/v1.7.0）。
本文件是第31层之后限定交付范围（普通本地文档、数据管理、包治理、人工确认与界面）的缺口登记。
历史缺口仍以 `gap-register-2026-12-03.md`、`plan-b-status.md`、`patch-ledger.md` 为准，本文件不修改它们。
本轮独立核验证据：`.artifacts/layer-32-local-edition/acceptance.md` 及 `acceptance-work/`。
本文件不含攻击、漏洞利用或入侵细节；排除能力只按类别登记。

## 1. 当前强制验收状态（本轮实测）

| 项目 | 本轮结果 | 证据 |
|---|---|---|
| 限定包真实构建/打包（依赖 Work） | PASS，tgz 19476 B，SHA-256 `ed1a34a4…fa9b` | `.artifacts/layer-32-local-edition/report.md` |
| 限定包离线隔离安装（本轮新前缀复测） | PASS，exit 0，added 1 | `acceptance-work/install.log` |
| 安装后 bin version/help/非终端拒绝 | PASS | `acceptance-work/installed-version.log`、`installed-help.log`、`pipe-cancel.log` |
| 安装后真实 ConPTY 功能冒烟（本轮复测） | 18/18，子进程 exit 0 | `runs/installed-pty-04/result.json` |
| 限定版单元测试（本轮重跑） | 13/13，exit 0 | `acceptance-work/unit-rerun.log` |
| 生产树完整原样 `npm run check`（九阶段） | **PASS，exit 0** | `acceptance-work/check-full.log` |
| 生产树 `npm run build:offline`（固定官方 catalog） | **PASS，exit 0**，89 bundle 文件 | `acceptance-work/build-offline.log` |
| 双 patch-ledger guard（原命令） | **exit 1**，仅剩 7 条遗留 B-14 未登记 | `acceptance-work/guard-after-registration.log` |
| 保护路径保全（check/build 前后 64 路径） | 0 差异 | `acceptance-work/compare` 记录 |
| 跨平台 | **跨平台待补**（仅 Windows x64 / Node v24.22.3 实测） | 本轮全部运行记录 |
| owner 最终签署 | 未取得，不宣称 | — |

生产树完整 check 与 build:offline 本轮已在当前树实际通过，但**不等于生产整包发行放行**：
guard 仍红（见 2.1），原票据状态不升格，发行/安装接管（B-34）未实施。

## 2. 当前强制验收未满足项（阻断项）

### 2.1 patch-ledger guard 红：7 条遗留 B-14 路径未登记

- 影响：`npm run check:patch-ledger` / `diff-guard.mjs` 对当前树 exit 1；不能宣称治理门通过。
- 证据：本轮 guard 实测输出（登记前 15 条未登记 = 7 条 B-14 + 8 条限定版；限定版 10 条登记后仅剩下列 7 条）。
- 精确路径与当前指纹（本轮实测）：

| 路径（`packages/coding-agent/src/extensions/harness/b14-skills/` 下） | bytes | SHA-256 |
|---|---:|---|
| `README.md` | 4382 | `2577d3226a93bff2196502cdc653a88311dcc2763b90e0110000324307e5a89d` |
| `catalog-client.ts` | 1974 | `6eb10429c4d2f798e6993bbcca35e5ec8fc6600d8485ecc17ea83d756644d759` |
| `chain.test.mjs` | 11422 | `53e06c1a0d60b04b77af8efb92272878ee9de367648cce4d1ec126d5ddf8fbc7` |
| `chain.ts` | 16660 | `6b1938edf7cbacfe4aada126c44f5aa31067fa6b700d1253b9061cd7ae93097a` |
| `host.test.mjs` | 8064 | `bc2dfe9d6be5eb67b2d75c4ecd371d51a4f8435497a09dc026214dda6f465569` |
| `host.ts` | 6749 | `31f7ab64e798526d7d8142e9a2a9c1d01d08ef20b10e80f033a2c4225ea62613` |
| `package.json` | 235 | `1939fa53a05c444ebab4ea4908d80b88423c401f81fe786f3bc09d5ccb73da8b` |

- 本轮处置：任务明确禁止登记这 7 条遗留候选以消红，未登记、未修改其字节。
- 所需人工决定：负责人逐路径核定内容/票面适用性后精确登记，或决定移除/退回候选；两者都须独立审查，不能由 ledger 自授权。
- 备注：这 7 条文件本轮随生产树完整 check 通过类型/lint（`tsc --noEmit`、biome 均 exit 0），但类型通过不替代登记与票面验收。

### 2.2 B-14 整票未闭合（IN_REVIEW 保留）

- 三个未应用候选未接入；历史测试与当前源码字节的完整绑定不足（第28层判词保留）。
- 已登记 `wire.ts`/`policy.ts`（PATCH-608/609）保持 `delivered-not-DONE`。
- 影响：B-14 不能标 DONE；依赖它的后续票不解锁。补救：负责人限定普通数据范围后逐路径决策。

### 2.3 B-33 完整配套 UNKNOWN（IN_REVIEW 保留）

- 第31层局部静态类型通过仅覆盖三个私有候选与 B33-only config；完整 CLI/version-check 配套未证明。
- `package-manager-cli.ts`、`version-check.ts`、共享 `config.ts` 属 M/unknown，须负责人精确逐路径授权；本轮未应用、未登记。
- 缺第二个可信发行版本，真实跨版本升级未验证；同版本/初装证据不能替代。
- 影响：B-33 不能 DONE，B-34 不放行。补救：owner 对 M/unknown 精确授权 + 第二可信版本 + 真实跨版本实测。

### 2.4 B-34 前置未满足（BLOCKED 保留）

- 依赖 B-33（未 DONE）与 B-02（DONE）；本轮限定包私有 pack 不是 B-34 正式发行/安装接管。
- 影响：正式发行身份、install-lock 接管、launcher/installer 未实施。补救：B-33 闭合后由 owner 决策 B-34 范围。

### 2.5 真实 LLM 端到端验收缺失

- 限定版本地产品不含模型调用，本轮未进行真实 LLM 运行；原票据中要求真实模型反馈的验收仍缺证据。
- 影响：不能宣称原票端到端验收。补救：在合规范围内由 owner 决定是否以本地凭据进行真实调用测试（凭据文件保持忽略、未跟踪，本轮未读取/打印/哈希/移动/删除）。

### 2.6 跨平台待补

- 仅 Windows x64 实测；Linux/macOS 构建、安装、启动与 CI 证据未补。
- 按已批准 Windows 优先策略延后，不据此放宽 build、完整 check、guard、安装与启动验证。

## 3. 原38票未纳入范围（排除内容，历史状态不升格）

以下票据本轮不作整票实施/验收，原状态与依赖保留于 `plan-b-status.md` 与 `plan-b-tickets.md`：

| 原票集合 | 处置 | 原依赖（示例，完整以冻结票据为准） |
|---|---|---|
| B-01–B-12 | 保留原基线、治理与历史判词 | 见 plan-b-tickets.md |
| B-13、B-23 | 历史 DONE 保留；限定版确认/备份功能不构成新整票验收 | B-13←B-10；B-23←B-08 |
| B-14、B-15、B-16、B-21、B-25、B-33 | IN_REVIEW 保留，不接线、不重放候选 | B-21←B-10,B-04；B-22←B-21 |
| B-17–B-20、B-22、B-24、B-26–B-32、B-35–B-38 | 不实施/不验收 | 见 plan-b-tickets.md |
| B-34 | BLOCKED 保留 | B-33、B-02 |

排除能力类别（不实施、不接线、不构建为限定发行品、不提供部署方法）：
自动攻击、漏洞利用、入侵工作流、扫描工作流、通用不受控自动执行；
限定产品中的模型/agent/L3/MCP/工具编排/动态扩展、shell 调度、自动联网、自更新/跨版本安装事务、远端发布。
生产树中既有的 agent/工具链源码仅作为已登记基线被完整 check 与 build:offline 编译核验，本轮未激活、未启动、未将其构建为限定发行品，也未修补以便运行。

## 4. 限定版自身已声明的技术边界（非阻断，使用约束）

来自 `scripts/downstream/local-edition/README.md`（本轮代码审查确认与实现一致）：

- 路径检查与文件使用之间存在 TOCTOU 窗口；对可并发替换祖先目录的同权限进程不构成沙箱。独占创建防同 ID 覆盖，不防目录重定向竞争。
- 异常中断可能留下无效新文件或不完整数据根；既有数据不被覆盖；无断电/卷持久化保证。
- 校验和（SHA-256）检测意外损坏，不是签名或作者身份证明；发行文件名版本只是声明。
- 终端确认是应用级确认，不是 OS 访问控制，不能区分粘贴字串与物理击键。
- 映射盘物理位置判定与多用户隔离不在保证范围；要求操作者自控本地目录。
- 分页/小屏幕/异常断电的完整交互覆盖未做；跨平台待补。

## 5. 登记约定说明

本轮新增 10 条 ledger 条目（8 条限定版源文件 + 本文件 + `local-edition-release.md`）使用范围标签
`LOCAL-EDITION` 作为 ticket 字段：这是第31层后新限定范围的描述性标签，**不是原38票票号**，
不虚构 B-xx 票号，也不把限定版功能计为任何旧票完成。guard 对 ticket 仅要求非空字符串；
类别准入依据为 §4.3 与现行 classify 的 `scripts/downstream/**`、`docs/downstream/**` 新增 A 规则（负责人已确认）。
该约定如与负责人期望的票面映射不符，由负责人决定改映射，不影响本轮字节登记的可逆性。

## 6. 第33层现行状态（2026-12-04）

本节更新 §1 与 §2.1 的当前判定；原表及七条精确指纹保留为第32层历史审计记录。依据本轮精确退回授权，仅移除 §2.1 所列七个未跟踪、未登记、无现行生产引用的遗留候选。逐路径开工指纹一致，退回后七条均实际缺席，未新增可运行历史副本；`wire.ts`、`policy.ts`、旧日志及路径指纹记录保全。B-14 不升格 DONE。

| 当前工程验收 | 本轮实测 | 证据（`.artifacts/layer-33-local-edition/`） |
|---|---|---|
| 原样双 patch-ledger guard（退回后） | exit 0 / 0，CHANGES 619 / LEDGER 619，九冻结 9/9 | `guard-after-retirement.log`、`diff-guard-after-retirement.log` |
| 完整 `npm run check` | exit 0，九阶段；Biome 2745 文件，无修复 | `check-full.log` |
| `npm run build:offline` | exit 0，固定官方 catalog 校验通过，89 bundle | `build-offline.log` |
| 源码保全 | 退回仅七条缺席；5860 个 git 可见路径在 check/build 前后无字节差异 | `tree-before.json`、`tree-after-retirement.json`、`verification-after-check.json`、`verification-after-build.json` |
| 限定包与输入闭包 | tgz 19476 B、SHA-256 与第32层一致，闭包 11/11（含锚点和许可共14路径不变）；沿用真实安装、ConPTY 18/18、单测13/13证据 | `extra-before.json`、`verification-after-build.json`；第32层接受报告 |

§2.1 的七条未登记阻断项已通过真实退回解除，未补登记、未放宽门禁；本文档沿革后最终双 guard 实测结果见 `retirement.md`。既有 619 条库存、v1–v4 和九冻结不改变。历史 §2.2–2.6、§3–5 的票面状态及限定范围仍适用。生产整包仅作既有工程编译核验，未安装、启动或放行；旧 `dist/extensions/harness/b14-skills/` 的12个编译残留超出本轮精确写集，未改变，不是限定发行产物，不能据此认定生产整包干净可发布。真实 LLM 未验收，跨平台待补，无 owner 签署。完整证据：[第33层退回报告](../../.artifacts/layer-33-local-edition/retirement.md)。

## 7. 第34层新版当前缺口（L34-02b/05，2026-12-05）

本节覆盖新版当前状态，§1–6 作为旧版第32/33层历史保留。依据已成功的源码迁移前序，本次实际执行原样构建与完整根工程门；**没有生成新版包，未完成新版可安装运行交付。** 原失败日志与本次初始日志采集失败均保留。详见 `.artifacts/layer-34-joi/build-report.md`、`build-work/`，原 ID 与历次事实保留于 `.artifacts/layer-34-joi/gaps.md`。

| ID | 需求与现行证据 | 影响/建议 | 用户需提供 |
|---|---|---|---|
| L34-01 | REQ-CON-PLANB-SRC：43条限定指纹开工核验通过，check/build后0差异；八源、九冻结、根包/锁及已知门禁/绑定记录未改 | 仅为限定范围核验；不重复整树调查，敏感内容仍不读不哈希；不宣称已排除全局并发 | 无 |
| L34-02 | REQ-DEL-PLANB、REQ-CON-PLANB-VERIFY：L34-02a身份与16/16单测成立；本次 unchanged build exit1，`spawnSync git EPERM`，无 stage/tgz | L34-02b未完成；无新版包指纹、许可随包验证、输入闭包实构建验证或直接 bundle 启动。须在支持原样构建的环境中补齐，不能改名旧包 | 无凭据或重复授权；执行环境需支持所需子进程 |
| L34-03 | REQ-DEL-JOI-CLI：未安装；唯一 bin 的源码声明为 joi，前序源码入口已验证 | 取得合格包后实际安装，再核 `where joi`/`Get-Command joi` 和 npm shim身份；本 Work 不改 PATH/执行策略，不操作同名桌面应用 | 无 |
| L34-04 | REQ-DEL-JOI-E2E：新版安装后 Windows 真实终端功能验证未执行 | 绑定新版实包、安装入口，验证普通本地功能、确认/拒绝路径与正常退出；旧18/18不替代 | 无 |
| L34-05 | REQ-CON-A0-OFFLINE-BUILD、REQ-CON-PLANB-SRC：完整check exit1（TypeScript命名管道拒绝/超时）；离线build exit1（esbuild spawn EPERM）。双guard最终原样结果见本次报告 | 新版工程门未通过；固定官方catalog校验已实际通过，不能代替整个build。原样补齐所有门；文档/ledger仅记录事实，不扩例外 | 无凭据或重复授权；执行环境需支持子进程及命名管道 |

生产树离线build的已完成步骤生成了既有正常编译/水合输出；最终打包脚本清理重建 `packages/coding-agent/dist/bundle/` 后失败，当前为空，不是第33层的89个bundle。原38票范围与状态不升格，也不据此安装或启动生产 coding-agent。源代码、构建/门禁策略未为这些运行时错误修改。本轮只追加两份既有A文档与其ledger现行指纹沿革；前序源码登记及库存字段原样保留。

Windows基准不变，**跨平台待补**；无 owner 签署。限定产品只含普通本地文档、笔记/备份、摘要、包治理和人工确认界面；§3的原38票未纳入集合与§4的并发/持久化边界继续适用。包存在、类型编译中间步骤或历史通过均不证明新版目标完成。

## 8. 第34层原生 shell 补缺后的当前状态（2026-12-05）

本节更新 §7；保留历次失败与原 L34-01～05 身份。本 Work `work_a7a621c6-7647-4c64-acc0-2db1682891a1` 已实际生成新版包并执行当前工程门，不改前序失败身份或恢复序号。完整证据为 `.artifacts/layer-34-joi/native-build-report.md`、`native-work/`；早期执行环境错误不代表本轮不可执行。

| ID | 对应需求、本次证据 | 现行影响与后续条件 | 用户需提供 |
|---|---|---|---|
| L34-01 | REQ-CON-PLANB-SRC：43条限定路径开工匹配最新 `build-work/final.json`；check/build后0差异；八源、11输入及保护路径保持；本轮 Node 派生 Git、esbuild服务探针均通过 | 限定范围已核，不宣称整树副作用全部排除；进程 cwd/句柄与旧构建删除差异仍未知，不自动回滚 | 无 |
| L34-02 | REQ-DEL-PLANB、REQ-CON-PLANB-VERIFY：原样限定构建 exit 0；离线 pack 成功；实包6文件/来源/许可/闭包通过，直接 bundle version/help exit 0；同字节16/16沿用 | L34-02b 的真实新版包已生成；仍非安装交付。包为19863 B，SHA-256 `c833d3a188212efdc4fbb6b976044f949f207a65805e3fb48d7dc880e083b01f` | 无 |
| L34-03 | REQ-DEL-JOI-CLI：本轮不安装，源码及实包唯一 bin 均为 joi | **未验证**：后续真实安装、普通终端解析和 npm shim 归属仍强制；不操作既有桌面应用，不以直接运行 bundle 代替 | 无凭据或重复授权 |
| L34-04 | REQ-DEL-JOI-E2E：本轮未执行新版安装后终端功能测试 | **未验证**：取得上述同摘要包、实际安装入口后做 Windows 普通本地功能及确认/拒绝 E2E，旧18/18不替代 | 无 |
| L34-05 | REQ-CON-A0-OFFLINE-BUILD、REQ-CON-WIN-BASELINE：完整根 check exit 0（九阶段，Biome无修复），原样 build:offline exit 0（官方 catalog 原校验，89 bundle）；两文档及 ledger 追加后双 guard 原样执行结果见本次报告及最终日志 | check/build已补齐；最终 guard 只能由实际退出码及完整范围判定，不以指纹表替代，不改门禁或例外；正式文档保留完整旧前缀 | 无 |

实际包路径为 `.artifacts/layer-34-joi/joi-pi-joi-1.7.0-local.2.tgz`，身份 `@joi-pi/joi@1.7.0-local.2` / private:true / 唯一命令 joi。6文件精确清单及每文件摘要见 `native-work/package-manifest.json`。先前为空的生产 `packages/coding-agent/dist/bundle/` 现为本次原样构建生成的89文件；这仅补工程门，不证明生产 coding-agent 可运行或获发行批准。没有构建前完整 dist 快照，不能追认旧4476项副作用已全部核清；没有手工清理或恢复旧产物。

本轮范围内剩余强制交付是 L34-03/04；最终双 guard 如失败仍构成 L34-05 阻断，以本次报告实测为准。只交付普通本地文档、笔记/备份、摘要、包治理与人工确认界面；原38票排除集合和旧票状态、owner未签署均不变；**跨平台待补**。不接入或启动模型、agent、工具编排或排除能力。

## 9. 第34层真实用户级安装与终端实测后的状态（L34-03/04，2026-12-05）

本节更新§8的安装/E2E缺口，历史与原ID保留。Work `work_b4701cdf-4882-4ab1-950d-03135c98ddd8` 报告 `.artifacts/layer-34-joi/e2e-report.md`，本轮补充缺口仍使用 `.artifacts/layer-34-joi/gaps.md`，未另造缺口文档。

| ID | 本轮实际证据与状态 | 影响/后续建议 | 用户需提供 |
|---|---|---|---|
| L34-01 | 开工43条限定路径匹配最新 `native-work/final.json`；实包19863B、SHA-256 c833d3a188212efdc4fbb6b976044f949f207a65805e3fb48d7dc880e083b01f，6文件与前序一致；未做历史5806路径重哈希 | 限定安装输入合格；历史缺完整dist构建前快照，无法证明全部字节/删除归属、全局并发、进程cwd/句柄。当前无具体意外差异，不阻独立包安装；不清理未知产物，未来遇具体差异逐路径决策 | 无；不索取秘密或扩大权限 |
| L34-02 | 复用已成功的新包及同代码真实构建/check/build:offline、16/16单测；本轮不重建、不改包 | 来源/工程门历史绑定保持；不把旧包18/18当新版结果 | 无 |
| L34-03 | **本轮安装与普通终端实测通过**。正常用户npm prefix已在原PATH，安装前无目标或命令冲突；离线单包全局安装exit0，added1，保留安装。已安装6文件匹配；cmd和PowerShell直接joi version/help及无参真实TTY菜单均通过 | 当前可直接joi启动。三npm shim归属已核，未改PATH/策略，独立同名Electron不动。复现/仅本包卸载说明见发行指引§9；本轮未卸载 | 无 |
| L34-04 | **本轮新版安装后Windows实测通过**。最终ConPTY5会话40/40断言、子进程均exit0；8菜单、确认/取消、输入/schema/摘要拒绝、既有测试数据不覆盖、旧marker/schema兼容均有终端与文件断言。另4项非TTY写入拒绝、2项无效参数拒绝通过 | 首轮驱动的路径引号和shim斜杠断言问题已保留并仅修复忽略目录脚本，未重装或改应用。最终结果见install-work/pty-e2e-02/result.json、supplemental-02.json。夹具自动确认不是业务授权/owner签署 | 无 |
| L34-05 | 同代码完整check九阶段与固定catalog离线build复用native-work成功证据；本轮两文档/ledger纯追加，619库存原字段/历史/v1–v4保留 | 追加后原样双guard真实结果见e2e-report.md §6和install-work/*guard-final.log，不以文件存在或小范围哈希代替；如失败仍阻断治理交付 | 无 |

本轮没有发现应用/包阻断缺陷。测试未覆盖全部文件系统竞态、断电持久化、所有小屏/极限输入；这些仍为§4声明边界，非新增保证。全程离线、空npm配置和专用缓存，不读用户token或凭据内容、不运行生命周期、不启动完整Pi/模型/工具编排、无发布或commit/push。凭据仅检查存在/忽略/未跟踪元数据，未随包或ledger交付。

当前只确认限定版Windows技术安装与功能实测；原38票排除集合、B-14/B-33 IN_REVIEW、B-34 BLOCKED保持，不等于生产整包或B-34正式安装接管。**跨平台待补**；完整Coding Agent、真实LLM不在本限定版验收内；owner最终签署未取得。历史dist未知产物保留，后续如需判断其归属，须独立构建前快照或明确的逐路径证据，不能倒推或自动清理。

## 10. 中文手册与仓库提交/推送剩余项（2026-12-05）

新增 [joi 中文使用说明书](joi-user-guide.zh-CN.md)，对应 REQ-DEL-JOI-USER-GUIDE；按实际源码和第34层实测编写，不扩展功能、历史票面或签署结论。发行指引追加入口；ledger 仅为新手册增加一条精确 A 路径，保留原619条字段/顺序/状态和 v1–v4 历史。文档门禁与原字节保全证据见本机忽略目录 `.artifacts/layer-35-repository-delivery/report.md`。

本轮用户要求的**本地提交、下游推送及远端 OID 回读仍未完成**。直接阻断是执行角色明确禁止 `git add/commit` 和联网，而非已发现的认证错误或非快进错误；没有尝试提交或 push，不存在可报告的新提交 OID/远端一致结论。需移交具备相应授权的角色，按现行 ledger 逐路径审查全部既有成果、检查秘密风险及暂存差异后执行，不能用绿 guard 代替提交前审查，不向官方上游推送。

这不是新增产品功能阻断，§9 的既有 Windows 安装与功能证据仍有效。本轮不重建、重装、重做 E2E 或全树哈希，不清理历史 dist，不改门禁或增加例外。保留 **跨平台待补**、历史 dist 审计边界、真实 LLM/owner 签署未验收及原38票状态；不是完整 Coding Agent 发行放行。当前剩余操作需要执行角色交接，不需要用户提供凭据内容。


## 11. 第36层 Git 交付准入核定（2026-12-05）

本节补充 §10 的仓库交付缺口，不重审产品。Work `work_fde26d82-c1d5-49ea-abf7-28a59bba1b01` 的本机证据在 `.artifacts/layer-36-git-preflight/report.md`、`candidate-paths.json`、`excluded-paths.json`、`confirmation-scope.json` 和 `remote.json`；这些忽略的取证材料不随 Git 提交。本轮未执行 add、commit、push、fetch、切分支或其他 Git 写操作。

| 缺口证据 | 影响及建议补救 | 真正需要用户决定的范围 |
|---|---|---|
| `plan-b` 的 HEAD 仍为固定基线 `fb0fe823539f6d04850f6e34748c01f01f212e1f`；3 个 tracked 修改与 617 个非忽略 untracked 共 620 路径，与 r100 集合相同；index 开工为空 | 不能声称已有新提交或远端同步；逐路径实态、ledger ID/状态、归属依据和风险已列出。r100 仅有部分路径指纹，不能推称其余全部字节未变 | 不需要秘密内容 |
| 根 `AGENTS.md` 明定 “Only commit files YOU changed in THIS session.”；620 个完整文件均为跨会话成果。本轮只对两份既有治理文档追加，不取得旧内容的提交所有权 | 428 路径有前序结果精确路径记录；192 路径仅有 ledger 声明，创建会话 UNKNOWN。登记、换角色或触碰文件不能覆盖该规则 | 若继续提交，须明确覆盖该规则，范围以 `confirmation-scope.json` 的 `proposedDeliveryPaths` 精确 597 路径为准；不以目录或全部库存笼统授权。两份本轮追加文档也包含此前内容 |
| 620 库存中 PATCH-292～314 为 23 个历史 Node 编译缓存；精确路径见 `excluded-paths.json` | 缓存排除于建议提交集合，不暂存、不删除、不改其登记。仅提交其余 597 文件会使干净检出的 ledger 引用缺席缓存，不能把当前工作树绿 guard 当成该子集的可交付证明 | 另行批准这 23 条缓存及 ledger 关联记录的逐路径治理处置；本 Work 不改条目、例外或门禁，也不请求允许把缓存一起提交 |
| 对 597 文本文件约 11.8 MB 全内容作有界秘密模式检查；1417 个治理 authorization 字段命中及 8 个固定测试占位命中均已分类，定义模式内无待判定项；128 路径含机器/工作区位置 | 不是穷尽秘密、全文人工语义审计或历史日志公开发布许可。23 二进制缓存不作秘密放行；机器位置的精确行号与来源未知项保留在逐路径清单。未读用户认证配置或环境变量值 | 跨会话提交确认应明确涵盖所列历史证据/日志；不要求提供凭据 |
| 本地 origin fetch/push 均只有一个有效目标 `github.com/LChJo/Joi-pi`，与官方 upstream 区分；tracking、pushRemote、pushDefault、push refspec 均未设置 | 只证明现有本地下游路由一致，不证明 GitHub fork 元数据、仓库可见性或写权限。后续使用明确 origin 与 plan-b refspec，禁止向官方上游推送 | 无新的目标选择要求 |
| 唯一一次非交互 `git ls-remote --symref origin HEAD refs/heads/plan-b refs/heads/main refs/heads/master` exit 128，远端读取不可用；未取得 OID | 不能认定远端分支不存在、空仓库、快进或已同步。未重试、未 fetch；具体认证/网络/主机原因未充分区分。后续在正常既有认证环境取得成功只读结果，缺对象时不猜祖先关系 | 无需提交秘密或修复内部角色设置；远端读回是待补执行证据 |
| 本轮 Node 取证驱动派生 Git 报 EPERM；已用 PowerShell 正常只读 Git 完成库存和远端尝试 | 库存采集不是原 guard 成功的替代。最终两份原样 guard 的实际退出码及完整输出见 report 和 `guard-final.json/log`、`diff-guard-final.json/log`；未取得成功仍阻断 Git 准入，不改门禁、启动参数或例外 | 不要求扩大权限；后续须补成功原命令证据 |

本轮只追加本节及 ledger 的必要现行字节沿革，旧前缀、620 条字段/顺序/状态、v1–v4、冻结与应用源码保持。只运行文档要求的两份原样 guard，不重建、安装、启动应用或重测 E2E；复用第34层已验收的完整 check、固定 catalog 离线 build、16/16 单测、真实 Windows 安装、ConPTY 40/40 与补充拒绝测试。**跨平台待补**；B-14/B-33 IN_REVIEW、B-34 BLOCKED、范围外原票、历史 dist 审计边界及 owner 未签署不升格。Git 准入仍未放行。

## 12. 第37层 Git 独立技术补证（2026-12-05）

本节更新 §11 的当前技术证据，保留其失败历史。Work `work_c94679a0-f3be-47a5-9355-161de0eba2eb` 在绑定仓库正常原生 shell 中执行，不重放旧 Work、不改恢复序号。证据位于本机忽略目录 `.artifacts/layer-37-git-execution/`；完整结论见 `report.md`。

| 项目 | 新实测与影响 | 后续及用户动作 |
|---|---|---|
| 当前实态与 Node→Git | plan-b、HEAD/tree、固定基线、空暂存及 index 字节匹配 r101；620 路径集合和32条有限指纹开工全部匹配；Node v24.22.3 正常派生 Git exit 0 | 先前 EPERM 不代表本轮引擎失败；不泛化为全树内容审计。无需用户修角色或提供秘密 |
| 原样双 guard | 追加前两条原命令均 exit 0：CHANGES 620 / LEDGER 620；九冻结、PoC/PTY 与 v1–v4 检查通过，门禁源码未变。见 `guard-initial.log`、`diff-guard-initial.log` | 本节与 ledger 追加后的最终原命令结果见 `guard-final.json/log`、`diff-guard-final.json/log` 及报告；不以前次结果替代最终状态，不证明597子集干净检出 |
| 下游 refs | origin fetch/push 仍唯一匹配 github.com/LChJo/Joi-pi 的既有 SSH 路由；一次非交互、有超时 ls-remote exit 0（UTC 07:44:37–07:44:40）。HEAD 指向 refs/heads/main，二者 OID 均为 `89192621924dfe8d0d1329c8ce1f38739079de4c`；本次可见返回中没有 plan-b/master | 只证明查询时读取成功；不证明写权限、公开范围或之后 refs 不变。未查官方上游，未变认证/信任设置，无重试 |
| 已有对象祖先关系 | 远端 OID 的本地 commit 对象存在，cat-file exit 0；与本地 HEAD `fb0fe823539f6d04850f6e34748c01f01f212e1f` 双向 merge-base --is-ancestor 均 exit 1 | 现有本地图内互非祖先；不能向 main 当作快进更新，也不等于 plan-b 非快进。未 fetch，未合并或 force；后续获准交付时仍以明确 plan-b 目标、当时 refs 和正常非 force 规则处理 |

两项人类决定**仍未取得**：`layer-36-git-preflight/confirmation-scope.json` 的597条精确跨会话提交确认（覆盖 AGENTS 本会话限制，含历史证据/日志），以及 `excluded-paths.json` 的23缓存与 PATCH-292～314 关联记录治理决定。绿 guard 仅证明当前620路径工作树，不能解除该缓存导致的597子集干净检出库存缺口；本轮不清理缓存或改库存。实际提交、新提交OID、推送及推送后OID一致回读均未执行，仍无交付完成证明；无需用户提供认证内容。

本轮仅追加本节与必要 ledger 字节沿革；原文、库存字段/状态/顺序、版本绑定及例外保留。不改源码、包、安装树、dist、锁文件，不重建、安装、启动或重跑 check/build/E2E，沿用第34层既有产品实测。**跨平台待补**；B-14/B-33 IN_REVIEW、B-34 BLOCKED、范围外旧票、真实 LLM/完整 Coding Agent 未验收及 owner 未签署均保持。技术补证不等于 Git 交付准入或提交/推送授权。

## 13. 第38层限定 Git 交付（2026-12-05）

本节更新 §11–12 的当前授权及治理状态，保留全部历史。用户 question v19（sourceRevision24）明确选择“批准上述限定方案，验证通过后提交并推送”：仅本批允许按第36层 confirmation-scope.json 的 proposedDeliveryPaths 提交597精确跨会话路径，覆盖 AGENTS 本会话提交限制；含历史日志、机器路径、部分创建会话未知和仓库可见性未核事实。该文件原 approvalReceived:false 是历史记录，原文不改；两项决定不再待授权。此批准不是 owner 票级签署或后续任意提交权限。

23个 excluded-paths.json 所列 Node 缓存（PATCH-292～314）已逐项正常 rename，可逆隔离到本机忽略目录 `.artifacts/layer-38-scoped-delivery/quarantine/` 下原相对路径；未删除、未读取二进制或重算其内容哈希，原位置均缺席，目标存在且大小/时间不变。现行唯一库存移出这23项，原条目原文移入 ledger 历史退役附录，剩余597项字段/ID/顺序/状态/原指纹保持、不重编号。旧记录不改，不追称历史缓存已删除；无新例外、门禁/冻结/绑定变更。

开工当前620集合和597交付字节匹配既有证据，30条其他有限保护指纹保持；下游只读查询 exit0，HEAD→main（89192621924dfe8d0d1329c8ce1f38739079de4c），本次未返回 plan-b。该查询不证明推送成功。取证包括 before.json、文档原件、inventory-before.json、retired-original-entries.json、quarantine-final.json 和 restore-guide.md；全部位于上述忽略目录。

本节写入时实际暂存树核验、最终双原guard、正常提交、显式向 origin 的 plan-b 非强制推送及推后OID读回尚待执行；不得把授权或工作树绿门当作完成。最终真实结果、commit/tree/parent OID、push exit与远端一致性只写该目录 report.md 及对应日志，避免自引用OID产生二次提交。失败保留已发生的隔离/暂存/提交及证据，不reset、强推或盲目恢复。

产品代码、包、锁、安装树和dist未改；复用第34层同代码真实构建、完整check、固定catalog离线build、安装与Windows实机40/40及6拒绝项，不重建、安装、启动或重跑产品验收。本轮仅证明获准暂存树及Git分支交付，不宣称已实测干净克隆、不发布忽略tgz。**跨平台待补**；历史dist归属审计不完整，B-14/B-33 IN_REVIEW、B-34 BLOCKED、范围外旧票保持；不是完整Coding Agent，真实LLM和owner签署未验收。当前强制Git项的最终缺口/影响/证据/补救/是否需用户动作见上述 report.md 专节。

