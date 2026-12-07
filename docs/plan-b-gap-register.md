# Plan B 缺口登记

更新：2026-12-02，B-02。来源：`plan-b-tickets-digest.md` **第 6 节**（任务指令称第 4 节，实际第 4 节是依赖图）、票据原文、[构建实测](plan-b-build-log.md)。保留原文，不据本表擅改依赖或宣称后续票已完成。同 ID 更新，不重复立项。

需求简称：OBJ=REQ-OBJ-PLANB，DEL=REQ-DEL-PLANB，SRC=REQ-CON-PLANB-SRC，VERIFY=REQ-CON-PLANB-VERIFY。下表除标明已缓解者外均未闭环；“无”表示当前无需用户输入，不表示问题已解决。

## 原票据评审与歧义

下列证据来自 digest §6.1/6.2，评审全文尚缺，属于原文对照发现，不是本轮运行时缺陷确认。

| ID / 状态 | 影响的需求/票 | 证据 | 影响面 | 建议补救 | 需用户提供什么 |
|---|---|---|---|---|---|
| S1 待澄清 | OBJ/SRC B-36 | 依赖不含 B-18/19/20/30/31，验收涉及恢复/Web | 依赖闭环 | 补前置或明确 B-38 闭环 | 无，相关票前评审 |
| S2 待澄清 | SRC B-26/30 | B-26 验收前向引用 B-30 | DONE 顺序 | 将 Web 联测显式延到 B-30 | 无 |
| S3 待澄清 | SRC B-37/23 | 用备份钩子却无 B-23 前置 | 回滚安全 | B-37 增加备份前置 | 无 |
| S4 待定 | OBJ B-14/16 | `/skill:name`、`/skill`、`/harness-skill`、`/harness skill` 混用 | 用户命令契约 | 统一下游命令并区分原生命令 | 无，实施票给出设计 |
| S5 待核验 | SRC B-27 | `session.subscribe` 无源码锚点 | 观察接缝 | 按真实 v1.7.0 API 补锚点，不猜接口 | 无，源码已在根 |
| S6 待确认 | OBJ 估算 | 关键路径精确上限 20.5，原文约 21 | 排期口径 | 明确取整 | 无 |
| S7 待澄清 | VERIFY B-06 | 录屏或日志措辞与 DoD 非截图单证要求 | PoC 验收 | 日志/断言主证，录屏辅助 | 无 |
| S8 待澄清 | SRC B-19/24 | 并行票联测未明确阻塞语义 | 生命周期验收 | 指定 B-24/B-36 联测归属 | 无 |
| A1 待澄清 | SRC B-17/26 | M2 验收 observation 早于 B-26 适配器 | 循环验收风险 | 明确 L3 现有语义或延后断言 | 无 |
| A2 待澄清 | OBJ M3 | M3 闸门未显式含 B-20/23 | 维护/备份漏验 | 闸门列全或明确全局 DoD | 无 |
| A3 待确认 | OBJ 估算 | 33–55 对齐 vs 35–55 | 排期措辞 | 统一口径，保留 M0 增量解释 | 无 |
| A4 待澄清 | OBJ B-13 | 泳道 S1 漏 B-13，且与评审 S 编号冲突 | 执行索引 | 显式补泳道/编号前缀 | 无 |
| A5 待补资料 | DEL/SRC B-38 | 跨 run B/P/H/X/O 链接本机不可解析（digest §6.4） | 引用复核与交付 | 归档报告及引用目录，不用虚构内容补齐 | 可提供原报告或可访问归档路径 |
| A6 待定 | DEL 决策归档 | 原文未定义 research 根 | 证据路径 | 建议项目根 research/decisions，首次决策票确认 | 无 |
| A7 待核验 | SRC B-21/08 | 种子依赖无格式决策前置 | 数据根策略 | 核验 B-08 是否影响种子，决定是否加依赖 | 无 |

## 实施期未给出的值

这些是后续票的合法待决事项，本轮不代替 PoC 作结论。关联问题只在本节登记一次。

| ID / 状态 | 影响的需求/票 | 证据 | 影响面 | 建议补救 | 需用户提供什么 |
|---|---|---|---|---|---|
| F-TRACK 待维护 | SRC 所有票 | digest §6.3 未给逐票 owner/branch/actual/ledger | 追溯 | 实施时维护；本票 branch=plan-b，执行耗时见 build-log，ledger 留 B-03 | 无 |
| F-DEC05 待 PoC | OBJ B-05 | 无事件时序结论 | B-10 go/no-go | 留运行轨迹和第二人评审，失败按票转 C | 无 |
| F-DEC06 待 PoC | OBJ B-06 | 无 widgets 结论/缺口清单 | UI 主路线 | 真 TUI 验证，缺口可为空但须有证据 | 无 |
| F-DEC07 待审查 | SRC B-07 | 无 webfetch 官方性结论 | B-25 来源 | 核实官方/社区许可依赖，否则最小自建 | 无 |
| F-DEC08 待核验 | SRC B-08 | 无真实根 loose/packed 结论 | B-11/23 存储 | 真实根只读，隔离副本核验 marker | 若实施环境无数据根，需指定可只读检查的路径 |
| F-DEC09 待 PoC | VERIFY B-09 | 无鉴权过滤最终语义 | DTO 可用性误标 | mock 过期/缺失凭据验证三态，configured 不等于可调用 | 无，不索要真实密钥 |
| F-BUDGET 待定 | OBJ B-15 | 续跑预算未定，指定 B-05 PoC 决定 | 无限续跑风险 | 以 PoC 决定有限预算并断言 | 无 |
| F-TAG 待定 | SRC B-35 | 候选 tag 实施时定 | 重放演练 | 届时核验官方 tag 和 SHA | 无 |
| F-IDENTITY 待定 | DEL B-33 | scope/命令/安装根未定稿 | 发行隔离 | 定稿映射并接管自更新 | 发行阶段需确认 scope/命令所有权；当前不需要凭证 |
| F-SUBAGENT 待定 | OBJ B-24 | 递归/并发限值未给 | 资源/写冲突 | 保守有限并发与递归预算，故障断言 | 无 |
| F-FETCH 待定 | OBJ B-25 | 超时/大小上限未给 | 内存/阻塞 | 有界下载、超时、取消测试 | 无 |

## 环境与本轮实测

| ID / 状态 | 影响的需求/票 | 证据 | 影响面 | 建议补救 | 需用户提供什么 |
|---|---|---|---|---|---|
| E-PM 已澄清 | SRC B-02 | 根无 packageManager，pnpm 11.15.1 是 devDependency；原票与上游 CI 用 npm | 安装一致性 | 已用 npm ci --ignore-scripts；不使用系统 pnpm，不人为添加 pnpm lock | 无 |
| E-LONGPATH 已缓解 | DEL B-01/02/36 | environment.txt: core.longpaths=true；真实安装/构建成功 | Windows 路径 | workflow 在 checkout 前设置 longpaths，后续跨平台继续验证 | 无 |
| E-NODE 部分确定 | SRC B-02/36 | 本机/新 CI 指定 Node 24.22.3；p3 workspace engine >=26.3.1 警告 | 根安装非零警告，p3 不在本票 | p3 若纳入交付，独立按其文档用满足 engine 的 Node 验证；未声称 p3 可运行 | 无 |
| E-DEPRECATED 待审查 | DEL 安装 | install.txt: prebuild-install/node-domexception deprecated | 维护成本 | 单独评估依赖链升级，不在 B-02 改锁文件 | 无 |
| E-NPMEXEC 已修复调用 | DEL B-02 | downstream-build.txt 临时解析 node@26.13.1；downstream-build-fixed.txt 无提示且 exit 0 | 工具可重复性/缓存 | 已改 npm exec --call，项目无新增依赖；临时 npm 缓存可能仍在 | 无 |
| V-CHECK **已归因，仍阻塞** | SRC/VERIFY B-02 | [收口记录](downstream/b02-closure.md)：根 check exit 1，56 个 TS2345 / 34 文件；逐文件 baseline diff exit 0，附 log/blame | 上游 v1.7.0 基线代码与本次在线水合模型快照不匹配，非下游补丁引入；根 tsc 后续步骤未执行 | 按本票要求不改上游源码、不放宽检查；保留模型快照摘要与哈希，后续单独评审 catalog/fixture 策略 | 无；不是绿灯豁免 |
| V-CI **待执行** | VERIFY B-02 | 仅本机 Windows 实测，workflow YAML/矩阵结构验证通过 | 不能宣称三平台绿 | 在允许 push 后由维护者触发 Actions，复核 Linux/macOS/Windows 及失败归档 | 后续需授权 push 或由用户自行推送；本轮明确不 push |
| V-BUNDLE 原文偏差 | DEL/SRC B-02 | artifacts.txt: 89 文件、10113430 字节 | 单文件目标与实际接缝冲突 | 保留上游多文件包，正式发行 B-34 明确包边界；不为单文件目标重写 bundler | 无，后续评审确认打包契约 |
| V-INSTALL **本机本地包路径已验证** | DEL/VERIFY B-02 | [收口记录](downstream/b02-closure.md)：8 个本地包 pack exit 0，干净 consumer 安装 exit 0（123 包），pi.cmd version/help/RPC exit 0；附 SHA256/lock/模块隔离记录 | 验证真实下游 tarball，未使用 registry 的同版本内部包；不是公开发布/自更新/跨平台验收 | tarball 与安装目录已清理；复现命令与日志已保留；B-34 负责正式发行 | 无 |
| V-RUNTIME **环境受限** | OBJ/VERIFY | [安装冒烟](downstream/b02-evidence/install/smoke-final.txt)：CLI/RPC exit 0；无凭证 print exit 1：No API key found；tmux 探测 exit 1 | 环境受限：无 provider 凭证；本机无 tmux，未验证真实 TUI 交互或推理；完整 Harness 不在本票 | 按 B-05/06 和后续票验证；不得将非交互启动等同 TUI/推理通过 | 无，不索要凭证 |
| V-REPRO 待发行期处理 | DEL B-34/35 | build 真实访问公共模型目录，provider data gitignored | 非字节级可复现 | 发布期明确目录 pin/hydrate 与离线构建策略；产物 SHA 已记录 | 无 |

## 当前停止线

B-02 已补齐 TS2345 归因与本机本地发行包安装/非交互启动证据，见 [b02-closure.md](downstream/b02-closure.md)。仍不标记完整 DONE：V-CHECK 为基线代码与当前水合快照的不匹配，尚未修复；V-CI 未执行；TUI/真实推理受环境限制。本次无源码补丁、不实施 B-03+。后续应单独评审根 check 的基线/模型快照策略，再验证三平台；已有证据不等于全部 38 票完成。

## 2026-12-02 增量（B-03 重建前）

更新：2026-12-02，B-02 收口后、B-03 重建前。来源：本层 owner 裁定（Workbench goal conclusion `r7:q2`）、[B-02 收口记录](downstream/b02-closure.md)、[B-04 报告](downstream/b04-report.md)及两份证据目录。只登记增量，不改写上文既有结论；B-03、B-05–B-38 未通过，B-02 不因本增量升级为全项通过。

### 38 票进度总览

| 票 | 状态 | 证据 |
|---|---|---|
| B-01 | 已验收 | [baseline.md](downstream/baseline.md)、[plan-b-baseline.md](plan-b-baseline.md)：官方全量历史、非浅克隆；`plan-b`、`baseline/v1.7.0`、`downstream/main` 均指 `fb0fe823539f6d04850f6e34748c01f01f212e1f`；保留 upstream |
| B-02 | 主体与发行包安装已实证；根 check 未通过，未全项通过 | [b02-closure.md](downstream/b02-closure.md)；[pack.txt](downstream/b02-evidence/install/pack.txt) 8 包 pack 全 0；[install.txt](downstream/b02-evidence/install/install.txt) 干净目录安装 123 包；[smoke-final.txt](downstream/b02-evidence/install/smoke-final.txt) `pi --version`=1.7.0、RPC `get_state` success；[sha256.json](downstream/b02-evidence/install/sha256.json) CLI tarball SHA-256 `fa8e0b719afc7b3752fe0de98b1f4f42d0dbc570cfa8df593e5eb9b3a9f302c0`；[summary.json](downstream/b02-evidence/check/summary.json) 根 check exit 1（56 TS2345 / 34 文件，逐文件 baseline diff 全 0）；b02-closure 归因为上游 v1.7.0 基线代码与当前水合模型快照不匹配，非下游补丁引入，未改上游源码、未放宽检查 |
| B-03 | 未交付 | Workbench 失败结果 `work_result:partner_run:joi_action:question:partner_run:action_c622a86d-7907-45c1-99f6-be2129fe1844:FAILED`（非仓库文件）：phase=EXECUTION、reasonCode=partner_instance_cap_exceeded、retryable=false、sideEffectState=NONE；`docs/downstream/patch-ledger.md`、`scripts/downstream/diff-guard.mjs` 均不存在；无九文件例外记录 |
| B-04 | 已验收（本机范围）；历史 H 快照对应关系与发布隔离级别待 owner 确认 | [b04-report.md](downstream/b04-report.md)、[l3-baseline.md](downstream/l3-baseline.md)：HarnessL3 0.1.10，固定 commit `a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23`，归档 SHA-256 `e789dda61e9515ddce488b3ba1b7631cda46da76d883ffabf255b4e8ef5e045c`；[tests.txt](downstream/b04-evidence/tests.txt) 4/4 通过；[source-head.txt](downstream/b04-evidence/source-head.txt) 固定 commit 与报告一致；[real-root-hashes.json](downstream/b04-evidence/real-root-hashes.json) 真实根前后一致 |
| B-05 | 未实施 | 无实施记录 |
| B-06 | 未实施 | 无实施记录 |
| B-07 | 未实施 | 无实施记录 |
| B-08 | 未实施 | 无实施记录 |
| B-09 | 未实施 | 无实施记录 |
| B-10 | 未实施 | 无实施记录 |
| B-11 | 未实施 | 无实施记录 |
| B-12 | 未实施 | 无实施记录 |
| B-13 | 未实施 | 无实施记录 |
| B-14 | 未实施 | 无实施记录 |
| B-15 | 未实施 | 无实施记录 |
| B-16 | 未实施 | 无实施记录 |
| B-17 | 未实施 | 无实施记录 |
| B-18 | 未实施 | 无实施记录 |
| B-19 | 未实施 | 无实施记录 |
| B-20 | 未实施 | 无实施记录 |
| B-21 | 未实施 | 无实施记录 |
| B-22 | 未实施 | 无实施记录 |
| B-23 | 未实施 | 无实施记录 |
| B-24 | 未实施 | 无实施记录 |
| B-25 | 未实施 | 无实施记录 |
| B-26 | 未实施 | 无实施记录 |
| B-27 | 未实施 | 无实施记录 |
| B-28 | 未实施 | 无实施记录 |
| B-29 | 未实施 | 无实施记录 |
| B-30 | 未实施 | 无实施记录 |
| B-31 | 未实施 | 无实施记录 |
| B-32 | 未实施 | 无实施记录 |
| B-33 | 未实施 | 无实施记录 |
| B-34 | 未实施 | 无实施记录 |
| B-35 | 未实施 | 无实施记录 |
| B-36 | 未实施 | 无实施记录 |
| B-37 | 未实施 | 无实施记录 |
| B-38 | 未实施 | 无实施记录 |

B-05–B-38 均无实施记录；票据定义与依赖见 [plan-b-tickets.md](plan-b-tickets.md)，索引见 [plan-b-tickets-digest.md](plan-b-tickets-digest.md)。

### 缺口登记

| 缺口 | 证据 | 影响 | 下一步/需用户动作 |
|---|---|---|---|
| G-01 B-03 未交付：无 ledger、guard 与九文件例外记录 | Workbench 失败结果：phase=EXECUTION、reasonCode=partner_instance_cap_exceeded、retryable=false、sideEffectState=NONE（非仓库文件）；`docs/downstream/patch-ledger.md`、`scripts/downstream/diff-guard.mjs` 不存在；[B-03 验收原文](plan-b-tickets.md) 第 361–370 行 | 下游改动无机器门禁；B-10、B-35 等依赖票不能按原计划开工 | 不原样重放；下一层以 work_supplement 换搭档重建。先落盘已批准 §4.3 九文件精确路径与开工 SHA-256 绑定，再产出机器可校验 ledger、fail-closed guard、正/负例退出码证据、CI 接入与根 `package.json` 最小 script，并更新本登记。需用户动作：无 |
| G-02 根 `npm run check` 仍退出 1；B-02 验收口径待核 | [b02-closure.md](downstream/b02-closure.md)；[summary.json](downstream/b02-evidence/check/summary.json) 56 个 TS2345 / 34 文件；[provenance.txt](downstream/b02-evidence/check/provenance.txt) 逐文件对 `baseline/v1.7.0` diff 全 0；b02-closure 归因为上游 v1.7.0 基线代码与当前水合模型快照不匹配，非下游补丁引入，未改上游源码、未放宽检查；[plan-b-tickets.md](plan-b-tickets.md) 第 357 行写有 check 全项通过 | B-02 不能标记全项通过；若该条是硬门禁，将阻塞 B-02 验收及后续票；根 tsc 后续 examples/browser-smoke 未执行 | 等待 B-02 验收口径只读核查结论；结论前一律按“待核”登记，不得写成已通过。若为硬门禁，由 owner 决定修复或登记上游基线例外；不擅自改上游源码、不放宽检查。需用户动作：无，待核查结论 |
| G-03 真实推理未验证 | [smoke-final.txt](downstream/b02-evidence/install/smoke-final.txt)：无凭证 `--print` 退出 1，`No API key found`；[b02-closure.md](downstream/b02-closure.md) | 不能宣称真实推理通过；B-02 运行验收不完整 | 属用户/环境门；提供 provider 凭证环境，或由 owner 登记为环境受限。不得把非交互启动等同推理通过。需用户动作：提供凭证环境或确认环境受限 |
| G-04 TUI 未验证 | [tui-environment.txt](downstream/b02-evidence/install/tui-environment.txt)：`command -v tmux` 退出 1；[b02-closure.md](downstream/b02-closure.md) | 未验证真实 TUI 交互；不能宣称 TUI 通过 | 安装 tmux 后按上游交互测试规程验证，或登记为环境受限。需用户动作：提供 tmux 环境或确认环境受限 |
| G-05 三平台 CI 未运行 | [.github/workflows/downstream-ci.yml](../.github/workflows/downstream-ci.yml) 已存在；仓库内无 Actions 运行证据；仅有 Windows 本机证据 | 无 Linux/macOS/Windows 跨平台结论；Windows 本机冒烟不能替代 | 在获得 push 授权或自托管 runner 后触发 Actions，复核三平台及失败日志归档。需用户动作：授权 push 或提供 runner |
| G-06 B-04 历史 H 快照与固定 commit 的对应关系待确认 | [b04-report.md](downstream/b04-report.md) “剩余缺口”第 1 条；[l3-baseline.md](downstream/l3-baseline.md)：原 H 报告选定 hash 不在当前材料中 | 无法证明本次 commit 就是历史 H 快照；不阻塞本机隔离验收 | 发布前由 owner 确认 D1：接受本次固定 commit 替代，或提供 H 快照以复核。需用户动作：确认或提供 H 快照 |
| G-07 B-04 发布隔离级别待确认 | [b04-report.md](downstream/b04-report.md) 决策表 B04-D4；报告明确当前为应用级路径/环境隔离，不是容器/OS 文件系统权限沙箱 | 发布隔离级别未定；不影响 B-04 本机验收 | 发布前由 owner 确认可接受的隔离级别；如要求 OS/容器隔离，另立工作项评估。需用户动作：确认发布隔离级别 |
| G-08 B-04 仅 Windows 本机验证 | [b04-report.md](downstream/b04-report.md) “剩余缺口”第 3 条；b04-evidence 全部为本机 Windows 运行 | 无跨平台、浏览器交互、完整业务链路结论；不能宣称 B-04 跨平台通过 | 在 B-36 或发布前补齐跨平台/浏览器验证；当前按“仅 Windows”登记。需用户动作：后续提供跨平台 runner |
| G-09 B-08 对 B-04 数据根 loose/packed 核验的隐含依赖未显式化 | [b04-report.md](downstream/b04-report.md) “B-08 接口与边界”：B-08 需在隔离环境重新 init 并自行核验，当前不对 loose/packed 作结论；原票据 B-08 前置仅写 B-04 | B-08 可能在数据根格式未定时返工；不影响 B-03、B-05、B-06 | B-08 开工前确认该隐含依赖与数据根格式，必要时更新票据/ledger；本层不代替 B-08 作格式结论。需用户动作：无 |
| G-10 原始票据 S1/S3/S4/S5 未写入 | 本文件“原票据评审与歧义”S1、S3、S4、S5；[plan-b-tickets-digest.md](plan-b-tickets-digest.md) 第 6 节 | B-36/B-37 依赖可能不闭环；B-14/B-16 命令契约不统一；B-27 缺 `session.subscribe` 源码锚点 | 实施对应票时补齐并写入 ledger/决策登记；不擅自改依赖或命令契约。需用户动作：无 |
| G-11 B-05–B-09 决策结论空缺 | 本文件 F-DEC05、F-DEC06、F-DEC07、F-DEC08、F-DEC09；仓库内无对应决策记录 | B-10、B-11、B-25、B-27 等依赖票缺少 go/no-go、webfetch 官方性、数据根格式、鉴权语义输入 | 按依赖顺序做 PoC/决策并归档；结论以运行证据为准，不以计划代替。需用户动作：B-08 若无可只读检查的真实数据根，需指定路径 |
| G-12 部分数量/并发/超时上限缺值 | 本文件 F-BUDGET、F-SUBAGENT、F-FETCH；[plan-b-tickets-digest.md](plan-b-tickets-digest.md) 第 6.3 节 | B-15 续跑、B-24 并发/递归、B-25 下载无法形成可验收的有限预算 | 实施对应票时给出有界值并写入 ledger/决策登记；不以无限默认值充数。需用户动作：无 |
| G-13 B-05–B-38 未实施 | 38 票总览表；仓库内无对应实施记录 | 全局目标未达成；当前仅 B-01、B-04 已验收，B-02 主体完成但带 check 缺口，B-03 未交付 | 按依赖顺序推进；B-03 验收通过后再开 B-05/B-06。需用户动作：无 |

### B-03 重建前置：§4.3 例外基线

- B-03 开工前必须先落盘已批准的 §4.3 九文件精确路径清单，并对每个文件计算开工 SHA-256；在任何源码改动前完成绑定。
- 当前仓库内没有 `docs/downstream/patch-ledger.md`、`scripts/downstream/diff-guard.mjs`，也没有在现有下游文档中检索到九文件清单（2026-12-02 只读 grep 无结果）。因此本增量只登记“九文件例外尚未被 guard 实证”，不把任何观测值写成已绑定基线。
- 已知例外绑定文件包含 `tools/l3/environment.mjs`、`tools/l3/environment.test.mjs`、`tools/l3/health.test.mjs`、`tools/l3/manage.mjs` 四个；完整九文件清单以已批准记录为准，B-03 重建工作项负责在 ledger/guard 中落盘并验证。其余五文件本次不猜测。
- 在这四个文件与其余例外路径完成开工绑定前，不得修改它们；B-03 也不得把“允许新增”误当成免登记。

### 本次写入边界与停止线

本次只改 `docs/plan-b-gap-register.md` 与新建 `docs/downstream/gap-register-2026-12-02.md`；未改源码、脚本、CI、`package.json`、票据/基线文档及 `tools/l3/` 四文件，未 commit/push/tag，未实施 B-03 或任何 ticket。当前停止线：B-03 未交付，B-02 根 check 未过，B-05–B-38 未实施；本增量不构成任何新验收通过。下一有界证据层：新工作项重建 B-03；并行只读评估 B-07；B-03 验收通过后再开 B-05/B-06。
