# Joi agent 重构缺口登记

更新：2026-12-06；目标 `input_4f9c03fe-03e7-4aa7-b572-414b3c3d8ac3`；需求合同 revision 4。

## 当前判断（合同 revision 4，agent.2 正式现场只读核验）

**正式包已更新为 agent.2，当前后台及 loopback HTTP 已直接核实；G8 仍开放，原因不再是“尚未执行/仍为 agent.1”，而是正式受控事务未 completed、两个 active.lock 仍在。** G6 既有同包真实 Edge 表单 → 文件 → 运行中 `/llm` → loopback 请求18/18继续复用；G7未经转接的默认浏览器观察限制仍保留。旧G1–G5历史判断不改，不将当前可用服务等同于事务成功收尾。

### G8 最新正式现场只读核验（sourceRevision 31，2026-12-06 21:39–21:42 +08:00）

证据：[正式交付核验 findings](../../.artifacts/joi-agent2-formal-delivery-verify-20261206/findings.md)。本 Work `work_fbbd7932-f5d0-40da-8305-f9e9ca65d6c0` 仅观察现场，用户回执不直接当作验证事实；只写该 findings 与本登记。

- **两个 operation 都是正式尝试，不是一正式一演练。** plan/created 的 prefix 均为 `C:\Users\Bry\AppData\Roaming\npm`。实际执行安装的 `update-eae0b34c67da4af48d28d83339350199` 有 npm exit0、installed-readback；最后为 `0008-lifecycle-failed.json`（新版 web status exit1），无 completed、有 active.lock。`update-fadf219124c7492da87f854ec908876d` 在旧服务 stop exit1 后终止，也有锁，无 after；未深查另一次备份。
- **正式包/入口及备份已核实到指定范围。** 正式 manifest 的agent.2/name/bin复用Leader已确立读回。eae…的 after.json SHA与journal绑定一致，复用1555包文件、69目录+三个shim的全量静态读回；当前11个关键文件同时匹配after与handoff绑定的1504项发行清单，三个shim指向 `dist/bundle/joi-cli.js` 并匹配固定参考。backup-verified.before与plan一致；backup/0的manifest为agent.1，manifest/旧CLI/server及backup/1–3抽查匹配。没有重跑全量产品或演练。
- **当前正式后台存活。** PID104892创建于21:32:31.354253（+08:00），CIM命令行末尾正式server路径、独立根及回执实例UUID按Windows大小写规则匹配；该PID唯一Listen为127.0.0.1:59753，查询后身份稳定。一次未认证GET `/` 返回200、HTML5684字节及安全响应头，不证明已登录或网页配置交互。运行中protocol/version仍只来自回执/人工恢复报告，未读取descriptor或认证身份接口。
- **独立根/边界。** 仅确认 `C:\Users\Bry\.joi\agent` 目录存在，不读内容。plan限Joi包树、三个shim及四个npm退役路径；after/before与当前浅层名单一致，hidden lock及四退役路径缺席。57条watch中14条为既存无关scope目录change，未见额外事件；不是无关包内容写入的证明，也没有其历史完整字节基线，不能宣称旧Pi数据或无关包历史字节全部未变。
- **事务未完成的证据不能抹去。** eae…的recovery-report明确记录人工移动旧descriptor、另行启动新版，journal和锁不改、operation不标记completed。这与当前服务可用相容，不能据此追认completed或认定工具成功态Stop/Rollback已适用。本轮没有读保留的descriptor、token、凭据、会话或bootstrap URL，没有执行产品/npm入口、Apply/Reconcile/Rollback/Stop或任何启停。

**G8保持开放的最小后继：**保留两个operation/锁/备份/after及人工恢复报告，针对“已安装、已人工恢复、journal仍失败”审查有界异常收尾方案及回滚入口适用性，再在后继范围内取得真实收尾回执；不重装、不重试Apply、不自动回滚、不以修journal/删锁追认成功。本轮不执行恢复，不新增本人签署、真实凭据或扩权要求。正式浏览器/模型调用未复跑、跨平台与真实远端模型未测等保留为advisory，不新增验收门槛。以下“仍agent.1/尚未执行/暂缓”均为各自当时记录，不再作为当前状态。

### 前次执行安排：结束暂缓，用户本机执行正式更新（sourceRevision 30，2026-12-06 20:00 +08:00）

用户经 v29 问答卡明确选择“结束暂缓，我在本机执行”（resume_locally）。这是一次性执行方式选择：正式 Apply 由用户本人在本机维护窗口按 `.artifacts/joi-agent2-controlled-update-20261206/README.md` 的唯一入口执行，不授予本执行通道工作区外写权限，也不是执行回执。本轮已复核全部 19 项 Work 均为 COMPLETED，无运行、排队或待恢复任务；已读回更新入口说明并向用户交付完整操作步骤（Apply、报错只 Reconcile、可选 Stop/Rollback）。G8 保持开放：待用户执行后取得正式包/入口读回与新版日常运行回执再关闭。报错时保留 `$op`、`$op-plan.json` 与终端输出，不重试 Apply、不删锁、不修 journal。

### 前次暂缓处理（sourceRevision 28–29，2026-12-06；现由上述续行决定控制）

用户明确回复“尚未执行，暂缓正式升级”。本次仅记录该操作处置，不撤回产品目标或改变验收标准；先前一次性执行意图不用于覆盖本次暂缓。已核对保存 Work 均为 COMPLETED，没有 RUNNING、排队或待恢复任务；不新建重复工作，不执行正式 Apply、后台停启或回滚，不要求用户立即操作或再次回答相同问题。既有成果及更新工具保留，G8 仍为未完成的正式交付缺口，暂缓不等于关闭。待用户主动提出继续，再在原边界内核对正式阶段所需条件及实际回执。

sourceRevision 29 答复要求在现有权限与约束内采用推荐方案；这不改变正式 npm prefix 和 `~/.joi/agent` 不在当前写入边界内的事实，也不是升级执行回执。本轮已复核全部 18 项 Work 均为 COMPLETED，读取更新工具的保存 brief、权威结果、同包联调结果及现有 README；无需恢复或重派任务。推荐保留已验证成果和正式现场，不重复测试、安装或询问同一问题。G8 仍未完成；没有可安全自动推进的新证据层，按实质阻塞交付现有成果，待用户主动续行且取得正式阶段实际回执后再更新，不把本次答复记作升级成功或持续外部写权限。

### G8 前次正式现场只读观察（2026-12-06 19:23，+08:00；历史）

Work `work_1ac13de1-8137-4aa0-95c7-75f7bd4d0668` 已通过可用 shell，以系统绝对 PowerShell `-NoProfile -NonInteractive` 调用既有 `update-and-start.ps1 -Mode Inspect -Prefix 'C:\Users\Bry\AppData\Roaming\npm'` **一次，实际 exit 0，stderr 为空**。正式安装仍是**完整 agent.1**：1540 个包文件、69 个目录及三个顶层 shim（合计1543文件）与固定档案/依赖/参考 shim 的精确清单及 SHA-256 全部一致，四个 npm 退役目标均缺席；不是部分安装或已交付 agent.2。只读 preview 的 operation 和计划文件均未创建。

新证据：[readback.json](../../.artifacts/joi-agent2-formal-gap-reconcile-20261206/readback.json)、[findings.md](../../.artifacts/joi-agent2-formal-gap-reconcile-20261206/findings.md)，含真实命令/时间/退出、原始 stdout/stderr 链接及10/10现场一致性检查。浅层核对五个已知安装交接根及新工具四个 run 的一层子项，9份候选首记录全部指向工作区 fixture（含首次超时、模拟 partial、unknown-service），**未观察到本工具的新正式 operation，因此未执行 Reconcile**；不宣称全机或历史事务均成功。旧 controlled-switch 的 authorized operation、journal/锁/备份保持原样，不套用新工具。工具、参考 shim、handoff 和两份 tgz 的所选哈希及已知根浅层名单前后不变；agent.2 固定 SHA 仍为 `4f3227b159d538491bb7bdd6213ffe0c99f67804f7d2436aacf8f623d38d67dd`。

**阶段为完整旧版、正式更新暂缓，G8 继续未完成。** 此次命令没有执行失败；真正下一阶段仍是用户主动续行后，在本机维护窗口按既有 README 对固定 prefix + 全新 operation 执行正式 Apply，随后取得正式文件读回与新版日常运行回执。本 Work 不具有工作区外写权限，shell 可用不扩大边界；不要求用户立即操作、重复授权或提供材料。未访问正式独立根内容，未运行正式产品入口、连接后台、启停进程、安装/回滚或浏览器/模型；未重跑产品实现、同包功能闭环或18项更新演练。正式 agent.2 及其日常 TUI/网页/`/llm`、外部写权限/句柄、真实中断与跨盘恢复等仍未验证；完整限制见 findings。sourceRevision 28–29 的暂缓处置与既有验收结论不变。

### 前次恢复处理（sourceRevision 27，2026-12-06；现由上述暂缓决定控制）

用户已表示暂时不在电脑前，并明确授权 Joi 运行已交付更新脚本，或继续其他可执行工作。这是本次操作意图，不新增持续权限，也不替代运行时边界；不再将“尚未收到用户执行授权”列为 G8 阻碍。本轮已核对全部保存 Work：均为 COMPLETED，没有需恢复、重派或继续等待的任务；更新工具及同包功能的通过证据继续复用。

当前绑定工作区的写入边界不包含正式 npm prefix 和 `~/.joi/agent`。已读回 `update-and-start.ps1`：正式 Apply 固定修改这两个工作区外目标，因此本轮未运行 Apply、正式后台停启或回滚，未创建新正式 operation；这不是脚本失败或新一次安装回执。G8 仍是正式交付的实质缺口，解除条件仍为获准执行通道中的实际升级、包/入口读回及新版运行证据。现有开发、实包、真实隔离网页和更新演练已完成，没有需要靠重复检查推进的独立分支；不要求重复授权、真实凭据、签署或扩大/移动工程绑定。用户回到本机后可使用既有 README 中的入口；在此之前保留现场，不重放旧事务。

### Harness 收口复核（resultRevision 17）

负责人本次直接只读核对 `C:/Users/Bry/AppData/Roaming/npm/node_modules/@joi-pi/joi/package.json` 和 `C:/Users/Bry/AppData/Roaming/npm/joi.cmd`：实际安装为 `@joi-pi/joi@1.7.0-agent.1`，shim 指向该包的 `dist/bundle/joi-cli.js`。这是当前磁盘身份观察，不是运行或安装回执。sourceRevision 1 的日常 `joi` 目标与 sourceRevision 25 的新增功能必须一起交付；隔离 agent.2 成功不能代替正式入口更新。旧 UNKNOWN 事务不是活跃执行，不重放旧 apply、不修 journal 或删锁。

Work `work_fcb249d0-06d1-43fc-926b-577d359afada` 已在绑定工作区准备并隔离演练 agent.1 → agent.2 受控更新入口：`.artifacts/joi-agent2-controlled-update-20261206/update-and-start.ps1`，结果为同目录 `result.json`（`PREPARED_REHEARSED_FORMAL_PENDING`）。外层采集的实际 driver exit 0，30 条直接子命令、18 项聚焦检查；完整旧1540文件+三个shim备份、新1555文件+三个shim读回，真实离线npm更新、各发行认证停启、显式Stop及完整精确回滚通过。未知服务实际exit1并保持备份/锁、未运行npm；模拟中断只读reconcile。正式全包/shim静态前后相同，仍agent.1，未访问正式服务或凭据。最初300秒超时及认证清理证据保留，不计成功。产品3642文件哈希匹配前驱通过检查的快照，复用build/check及同包功能链路，不重跑旧五项/ConPTY。工具和本机下一步见该目录README；**正式更新、正式后台停启及日常新版回执均尚未执行，G8继续开放**。用户后续显式选择固定prefix和新operation执行；不新增本人签署或凭据要求。

Work `work_17ed09b0-110d-4a10-a6db-ee9253168bbb` 新增证据根 `.artifacts/joi-agent2-e2e-followup-20261206/`（E/）。`E/result.json` 绑定前驱 tgz SHA、consumer 入口、隔离根、页面操作及四次请求；18/18 聚焦断言、驱动真实 exit 0、ConPTY `onExit` 的 agent exitCode=0。1504 个包文件与3642个前驱源码文件重新核哈希相符。真实浏览器操作而非 HTTP API 保存；OpenAI 双网络、DeepSeek 和通用网络均经表单保存，编辑后同一 TUI 立即刷新请求。此前三次驱动失败/超时保留于 `attempt-1/`–`attempt-3/`，未改成通过。

隔离边界：仅测试进程的 `rundll32` 启动被转接为已安装 Edge 的工作区 profile，传入 `/web` 的实际认证目标并真实加载页面；没有 mock 页面、DOM、保存 API 或模型选择。故证明页面打开和后续表单链路，**不证明未改动的系统默认处理器成功**。所有本轮自建后台均经认证停止，最终描述缺席、端口拒绝，浏览器 close exit 0、mock 已关闭。旧 G1–G5 不重跑，前驱同代码构建/check/双 guard 复用。

Work `work_a2c1a56f-1767-413f-beeb-29621fe5180a` 的唯一包交接为 `.artifacts/joi-agent2-package-followup-20261206/handoff.json`。当前本地 Pi 通道完成 `npm run build:offline`、完整 `npm run check`、既有 `verify-release.mjs`、双 guard 和 guard 负向回归，均 exit 0。新 tgz SHA-256 为 `4f3227b159d538491bb7bdd6213ffe0c99f67804f7d2436aacf8f623d38d67dd`，1504 个包文件逐字节核对通过，三个精确依赖、真实入口版本、后台认证身份及 HTTP HTML/JS 字节一致；本轮自建隔离后台已认证停止。后继只能使用该交接中的包与 consumer，不用旧 agent.1 代替。完整命令、源码/输出快照和清理读回均在该证据根；本轮未改产品代码、发行配方、依赖或 ledger。

只读结果 `work_result:partner_run:action_ad53f580-294d-48ba-87c9-732af38ab9ae:COMPLETED` 确认 `/llm` 注册、配置刷新、原生模型更新及网络请求路由已有实现。选择器8/8 JSON、源码CLI各子进程exit 0、TTY事件和loopback mock请求记录可复用，但未完整绑定当前代码字节与真实TTY退出回执。网络通过HTTP API保存，不是浏览器表单。保留品牌35/35及后台24/24模块证据，不外推为完整交付。

r15 只读复核时：`agent.2` 仅有配方，构建因子进程拒绝失败，pack/install 在缺 bundle 的前置检查终止，bundle 目录为空。以上旧失败记录保持原样，不因本次通过被覆盖。前驱发行 Work 已成功补包，当时未重验真实浏览器旧失败；本次隔离 Edge 成功见上文，但默认处理器仍未覆盖。不重放历史 UNKNOWN 安装，不操作正式 agent.1 或用户后台。

| 编号 | 需求 | 证据与影响 | 推荐处理及解除条件 | 用户需要提供什么 |
|---|---|---|---|---|
| G8 | `cli-joi-entry`、`joi-startup-branding`、`web-first-slash-command`、`multi-provider-web-llm`、`independent-joi-config-root` | **保持开放。** sourceRevision31 后的[正式交付核验](../../.artifacts/joi-agent2-formal-delivery-verify-20261206/findings.md)确认 agent.2 和三个 shim。`update-eae0b34c67da4af48d28d83339350199` 安装读回后在新版 `web status` 退出 1，恢复报告记录了残留旧版描述文件。前一笔在旧版 `web stop` 退出 1，未进入安装，备份 1543 文件本次全部匹配。两笔均为 `lifecycle-failed`，无 `completed`，各留一把操作目录锁。22:04 同一 PID 104892 唯一监听 127.0.0.1:59753，一次未认证 GET 返回 200。 | [异常事务收尾方案](../../.artifacts/joi-agent2-transaction-closure-20261206/closure-plan.md)已核对三份 Reconcile 只读结果。两锁不阻断普通 `joi`，成功态 Stop/Rollback 均不适用。推荐保留异常记录，按已验证范围交付现状。需要受控回退时，先隔离演练证据绑定的结算及回退，再取得正式读回。 | 用户可在维护窗口选择交付范围或明确授权后续操作。本轮仅诊断，无需重交材料。日常新版体验和维护回执分别记录，G7 及其他历史限制见原条目。 |
| G6 | `multi-provider-web-llm` | **本次隔离同包闭环解除。** `E/result.json`、`file-readbacks.json`、`screens.json`、`requests.json` 及 browser 状态文件关联真实表单四个网络、五次保存/读回、同一运行中 `/llm` 四次选择与 SSE 响应；endpoint、模型与假认证全部匹配。不是远端供应商能力验证。 | 实现保持不变，已证实新增链路；真实付费模型、其他协议和跨平台不新增为本 Work 门槛。正式安装更新另行执行，不迁移 Pi 数据。 | 当前无需材料、真实凭据或付费调用。 |
| G7 | `cli-joi-entry`、`joi-startup-branding`、`web-first-slash-command`、`multi-provider-web-llm` | **实包/工程门、品牌、首项 web、真实页面及 G6 链路已证实；默认处理器仍未覆盖。** `E/screens.json:1` 显示 Joi J 标识、agent.2 和第一候选 web；`web-open.json`、browser-web-open 状态及真实 DOM 身份匹配当前隔离根。浏览器启动采用进程内转接，不冒充原生 rundll32/默认 profile 成功。 | 保留此窄缺口及影响：默认浏览器关联异常仍可能使未经转接的 `/web` 失败。已有安全替代是本次真实隔离 Edge。不得为补证改默认关联、ACL 或使用真实 profile。实施报告的联调节与 `E/README.md` 已补实际入口及独立更新/回滚说明；不重复 ledger。 | 当前不需用户材料或修环境。若另行要求默认处理器证明，需可隔离且获准的默认浏览器通道，或正式更新后本人观察 `/web`；不是本轮自动外部升级授权。 |

上述增量的完整命令、driver 退出、失败历史和未覆盖项见实施报告“网页模型网络到 /llm 联调”。CoWork/Mana/AgentSDK/SDKAdapter 桌面架构在本工作区 packages/apps 中未找到，桌面极速开关及私有 Pi 懒加载未实施；不虚构 IPC 或改无关模块。该指派冲突不被 G6 的 CLI 链路通过掩盖。

以下为同包联调前的有界后继约束，现仍适用于任何续跑：后继AFK Work仅在 `I:/AI/Joi-pi` 内写入、构建、隔离安装与运行；浏览器和终端均用隔离profile/HOME/配置根及假认证mock，先核对残留身份，只清理自己创建且已认证的隔离进程。不可修改ACL、安全权限、正式 `~/.joi/agent`、全局npm/shim、PATH/profile、旧journal/锁/备份，不读真实凭据或会话，不提交/推送/发布。已有通过检查在相同代码状态下复用；工程检查是项目方法，不新增用户验收门槛。构建成功是实包联调的真实前置，避免对未生成的包提前验收。

## 旧 G1–G5 交付判断（保留）

2026-12-06 13:28（+08:00），用户在本机执行正式续行脚本后确认：**“已执行，网页成功打开”**（本目标可信输入 sourceRevision 24）。结合已通过的真实全局安装全量静态读回，**G5 的正式独立根后台启动及网页打开缺口解除；本轮替代式 agent、常驻网页及首片可视化配置交付完成。** 这是用户本机反馈，不是负责人重新执行脚本或直接观察正式网页；不重装、重复启动、读取真实凭据或追加付费模型验证。脚本先固定身份并全量核验安装，再以正式 `~/.joi/agent` 启动、认证核对 loopback 实例并请求打开网页；已读回脚本内容，未改脚本、原安装现场或日志。

### 剩余范围与证据限制

- 本轮 G1–G5 没有仍需用户处理的阻塞项。原 Pi 工具、会话、扩展、CLI/JSON/RPC 及后台生命周期的通过证据复用，不声称所有 Pi 功能组合、Linux/macOS 或真实远端模型已穷尽验收。
- 网页配置已验证的范围是默认思考级别，下一次 agent 启动生效；不是全量设置编辑或运行中热更新。
- 全局安装曾因监视事件保护停留在 installing；原 journal、active.lock、备份及失败日志继续保留。非 Joi 包缺历史字节基线仍是诊断限制，不据此宣称历史事务完整成功或要求重装。旧安装脚本和同一 op 不应再次执行。
- 以下各次“G5 未解除”“未切换”“正式网页未运行”均保留为当时记录，以本节和 G5 当前行为准。当前常驻服务不由本轮重复启动或停止；未提交、推送或发布。

### 正式启动后的 OS 现场读回（2026-12-06）

Work `work_ce800282-abd7-48a6-a9c2-e13a3789c662` 于 **13:42:19–13:42:21（+08:00）** 完成一次无 profile 的只读系统观察，exit 0。新增证据 `.artifacts/joi-formal-runtime-readback-20261206/readback.json`，未运行任何 Joi/Pi/npm 入口或连接端口。

- `Win32_Process` 先在系统端限于 Node，再在内存按大小写不敏感、斜杠归一化的精确末尾参数匹配正式安装 `dist/bundle/joi-server.js`、`C:/Users/Bry/.joi/agent` 和实例 UUID；仅匹配 **PID 115920**，创建时间 **13:27:31.241956（+08:00）**。未持久输出任何原始命令行或实例 UUID。
- `MSFT_NetTCPConnection` 仅查该 PID 的 Listen：**127.0.0.1:62704，OwningProcess=115920**；共一条监听，未观察到该 PID 的非 loopback 监听。随后只读复核 PID、创建时间及参数仍一致，降低查询间 PID 复用歧义；不是持续监控或 HTTP 身份认证。
- 当前安装 manifest 的 name/version/bin 与 `@joi-pi/joi@1.7.0-agent.1` / `dist/bundle/joi-cli.js` 一致；只比较这三个字段，不重做1543文件校验。原完整安装读回、用户13:28成功打开网页的反馈、既有实包/CLI/ConPTY/Edge/check/双 guard 分别保留其来源，不相互冒充。
- 同目录 `verify.ps1` 离线校验语法、参数匹配正负例、JSON白名单与脱敏字段及一致性：**exit 0，23/23**；`verification.json` 记录读回 SHA-256。没有重复系统查询。最终 JSON 已全文读回。

本次补齐正式服务当前进程与本机监听的直接 OS 证据，**G5 维持解除，无新增强制阻塞或待用户材料**。未读取正式配置/auth/会话/cookies/service.json，未访问 HTTP、浏览器或模型，未启动/停止服务、安装/回滚、修 journal、删锁或改工作区外文件。长期持续运行不是这次快照能证明的事实；没有 HTTP 复测、跨平台或模型穷尽验证不构成本轮新增门槛。原安装日志未完成与非 Joi 历史字节基线限制照旧保留。

### 正式启动前的诊断记录（历史）

最新安装诊断 Work `work_2bf385ea-3b39-425c-ac7f-3db45e88a2f9`（2026-12-06）：**用户手工 npm 安装已执行成功，真实 prefix 现为 `@joi-pi/joi@1.7.0-agent.1`，1543 个安装文件/完整目录及全部字节静态核对通过；不是仍旧菜单。G5 未解除，仅剩正式根启动/网页实际验收。** 原工具因 14 个非 Joi scope change 通知拒绝，未保存 after/journal 完成记录；这些材料及 active.lock 原样保留。隔离只读目录枚举已复现 change 但无文件字节变化；无关包缺安装前字节基线，不能反推完全无改动。详见 `.artifacts/joi-switch-handoff-20261206/failure-20261206/findings.md`；新的 `resume-web.ps1` 先重验固定安装再显式 web start，不重装、不修原 journal。本 Work 未运行正式脚本；已作 AST 与隔离启动/认证清理验证。历史各节“未切换/旧菜单”仅为各自当时记录，不再作为当前状态。

以下为前次有界环境观察记录。Work `work_9ac4be67-7901-4c49-92af-44f7f2821fb0`：**可访问来源未发现覆盖；该项观察已完成，G5 仍未解除。** 2026-12-06 12:02:35（+08:00）使用系统绝对路径 `powershell.exe -NoProfile -NonInteractive -File .../observe.ps1`，直接以 `[Environment]::GetEnvironmentVariable` 检查固定五项 `PI_CODING_AGENT_DIR`、`JOI_CODING_AGENT_DIR`、`PI_CODING_AGENT_SESSION_DIR`、`PI_PACKAGE_DIR`、`NODE_OPTIONS` 的 Process/User/Machine；15/15 读取成功，全部 present=false、nonempty=false，exit 0，无不可访问项。脱敏原始记录、实际命令结构和时间见 `.artifacts/joi-environment-observation-20261206/observation.json`；已全文读回，仅保留变量名、来源、布尔与状态，无变量值或秘密。Process 仅为执行通道继承环境，不是用户已开 PowerShell 的内存；User/Machine 是当前持久设置，也不能证明所有旧终端内存。此边界不构成继续穷尽其他终端的新门槛。

入口观察直接复用用户已有 PowerShell 的反馈（不是本轮执行）：`Get-Command joi -All` 优先为 `C:/Users/Bry/AppData/Roaming/npm/joi.ps1`，其余为同目录 `joi.cmd`、`joi`，未显示同名 alias/function；`where.exe joi` 为同目录 `joi`、`joi.cmd`。不再向用户索取已回答的入口观察或本次可自行完成的环境检查。本轮未加载 profile、读取凭据、调用 Node/Joi/Pi/后台、初始化正式根、修改系统设置或工作区外文件；未联网、安装/回滚、重跑产品验证或提交。既有旧菜单身份、产品与隔离演练证据复用。真正剩余事项是精确全局切换/回滚和正式根首次启动的操作授权与工作区外写入通道，见 G5 当前行。

上次日常终端静态调查 Work `work_230919d1-edb8-400f-bf73-49f6b880b2e2`（历史记录）：**两个实际 PowerShell startup 脚本的静态引用与副作用已补查；G5 未解除。** 新证据 `.artifacts/joi-terminal-startup-20261206/findings.md`、`static-structure.json`、`verification.json`。用户 profile 顶层含条件凭据缓存加载、条件调用缓存写入函数，并在第 167 行 dot-source 直接引用的 aliases 脚本；未加载/执行目标脚本，未读取或解密缓存。两文件未见显式 joi 定义/分派、PATH/PATHEXT 或相关根变量覆盖；不据此证明用户已开终端的 alias/function、继承环境或其他宿主初始化。三 shim 与 manifest 的四文件只读哈希均与既有证据一致，仍为旧菜单 `1.7.0-local.2`，不是全包/真实解析验证。NoProfile 静态提取 exit 0；最终脱敏/身份/交付读回 exit 0、16/16，初版探测的语法标识误报 exit 1 记录保留于该轮 commands.json。当时待补的原目标终端入口反馈及环境观察已分别由用户与本轮补齐；精确安装/回滚、正式根首次启动的操作授权和可用外部写边界仍未补齐。不新增签名、凭据、重选根或新的调查/演练层。产品通过证据全部复用。

上次交接 Work `work_81ffbcd7-f6a7-4e8d-b957-66faed0e1765`：**受控交接工具与工作区 fixture 的真实 npm 离线禁脚本安装、全量静态读回、旧九文件精确回滚已完成；真实全局 joi 未切换，G5 未解除。** 工具、复现命令和结果索引位于 `.artifacts/joi-switch-handoff-20261206/{controlled-switch.mjs,README.md,rehearsal-result.json}`；最终运行 `run-2026-12-05T20-03-54-124Z` exit 0。下述预检及所有历史失败/通过记录保留，不恢复历史 Work。

上次准备 Work `work_e6f9209e-a71e-4714-8db2-a238f90113e8`：**正式独立根 `~/.joi/agent`、不迁移原 Pi 凭据/扩展/会话及保留旧菜单/数据的策略已确定；全局入口只读预检完成，未实际切换全局 joi。G5 未解除。** 当前证据 `.artifacts/joi-controlled-switch-20261206/preflight.json`、`npm-targets.json`；详细步骤见 [实施报告](joi-agent-implementation-report.md) 末尾“独立根合同与全局入口只读预检”。

前序 Work `work_bc7fa439-fbb9-408a-93ca-92cbb738efb2` 的原五项实包/源码各 5/5、ConPTY 12/12、完整 check/双 guard，以及 `work_587ce327-3b87-4647-a940-5b5d8b913d59` 的 tgz/隔离安装、Edge 保存 → 文件 → 新 agent、guard 负例继续复用，不重放；旧失败日志保留。旧 ENV-1 已在所需环节解除。以下历史段落中的待选根表述保留为当时记录，以本节和 G5 当前行作准。没有新增签名/凭据要求，不宣称整体完成或独立验收接受。合同见 [产品合同](joi-agent-contract.md)。

## 可执行交接与隔离演练增量（2026-12-06）

- 新增仅 `.artifacts/joi-switch-handoff-20261206/`；另更新本文/原实施报告。未改产品源码、依赖、lockfile、既有 tgz/cache、基线或 ledger/guard，未提交。复用产品 CLI 各5/5、ConPTY 12/12、Edge/check/双 guard，不重建/重跑已通过项。
- 工具默认只读 inspect/plan，显式 prefix+全新独立 op+计划后才 apply；显式同一 op 才 rollback。精确限定三 shim、Joi 包子树及四个按绝对路径重算的退役目标。旧九文件备份读回，固定 Node/npm、offline/ignore-scripts、空 npmrc、复制缓存和全部子进程 HOME/TEMP/log 均在工作区。安装后全清单/哈希读回，失败/中断只准只读 reconcile，不盲目重放/自动回滚。
- 最终真实 npm `install --global --prefix=<fixture>` exit 0，三个精确依赖确实嵌套包内；无全局 hidden lock 或无关文件改变。按当前后状态及已验备份回滚 exit 0，旧六文件/三 shim 字节与 fixture 整树一致；保留新树诊断，无 force/整个 prefix 卸载。`rehearse.mjs` 最终 exit 0，19次直接调用、14项相关断言；统计不是新门槛。
- 哈希/路径漂移、未知占用、备份损坏、安装后未知改动、已安装重放、重复回滚、installing 状态及 junction 负例实际 exit 1，保留日志/目标；模拟中断的 reconcile exit 0 且只读。中断负例不声称杀断真实 npm。两次递归监视 null 事件导致的工具 exit 1 现场保留，后改三边界非递归监视+全量包树哈希；旧 op 没有自动重试/回滚。最终未观察到写集扩大。
- 证据：最终 run 的 `install-operation/{0002-backup-verified.json,npm-result.json,prefix-watch.json,after.json,0006-rolled-back.json,retained-new/}`、`rollback-readback.json`、`global-before.json`/`global-after.json`、`rehearsal-result.json`。真实全局九文件及必要目标前后相同，仍旧菜单；全部失败/测试残留保留，未启动服务、无待清理本轮进程。监视与快照不是 OS 级沙箱或真实外部写权限证明。
- **G5 仍待**：普通目标终端解析、真实全局安装/回滚、正式根首次启动。需要针对三 shim/包子树/四个精确退役目标及必要首次启动写入的独立操作授权和可用宿主写边界；无需重选根、凭据、迁移或新增签名。README 的模板不授予权限。真实外部 ACL/句柄、跨盘恢复未测。

## 独立根与入口预检增量（2026-12-06）

- launcher 实际默认与正式独立根一致；保留 `--agent-dir`（`--` 前最后一次有效）> PI 环境变量 > JOI 环境变量 > 默认的原生覆盖。Process/User/Machine 三层相关根/会话/包路径和 NODE_OPTIONS 均未设置（只记录布尔，不记录值）；其他终端仍需重查。项目 `.pi/settings.json` 不改，不复制原 Pi 数据。provisional 源码注释未在本次文档范围改动。
- 实际全局 npm prefix 仍为 `%USERPROFILE%\AppData\Roaming\npm`；三个 shim 指向 `@joi-pi/joi@1.7.0-local.2/dist/cli.mjs`。旧六文件与旧 tgz 哈希相符；新 tgz 的 SHA-256 仍为 `e7190ddb4ae01543d96a261d525df16bc562535e08e4faedd89357a6a1a59c11`，新包清单 1489 条、consumer 关键资产及六条依赖缓存读验通过。
- 无 profile PowerShell 首选 joi.ps1，CMD `/d` 仅命中同 prefix；未发现额外 PATH 入口冲突。用户 PowerShell profile 存在，但未读取/加载，普通已开终端的 alias/function 未验证，不能笼统宣称所有终端无冲突。
- 已执行 `node .artifacts/joi-controlled-switch-20261206/preflight.mjs` 与 `npm-targets.mjs`，均 exit 0。没有运行产品入口；canonicalRoot 会 mkdir，即使版本/status 也可能初始化真实根。没有重建/安装、全量 check/build/测试、shim 演练或真实回滚，理由及后续可执行步骤见实施报告。
- 精确外部主目标为 prefix 下三个 shim 和 `node_modules/@joi-pi/joi/`；npm 11.19.1 将三个依赖嵌套在包内，四个同父退役临时路径当前缺席，详见 npm-targets.json。备份建议仅旧六文件/三个 shim 到新工作区备份，未实际创建；旧菜单源码、tgz、用户数据、Pi/Joi 真实根、PATH/profile、无关全局包均不动。真实安装、首次正式根启动及回滚缺外部写边界和独立操作授权，本轮没有越界试写。

## 测试实现增量（2026-12-06）

已沿 resultRevision 4 的有界安排完成实现，不要求历史签名。`test/joi/cli.test.ts` 仅通过被测入口自己的 web status/stop 进行生命周期操作，保留协议、实际 manifest 版本、规范根/rootId、instanceId、token HTTP 身份及原五项行为断言；不兼容/未知服务仍拒绝。本次没有产品源码、依赖、发行版本、ledger/guard 改动，也没有重建/安装实包或重复网页验证。

原命令在 coding-agent 包根、原 consumer 环境执行，exit 0/5-of-5；源码模式同文件 exit 0/5-of-5。`npm run check`、`npm run check:patch-ledger` 和 `node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0` 本次均 exit 0。完整日志、JSON 与退出状态在 `.artifacts/joi-cli-driver-20261206/`；负向 guard 未改，复用上一通过日志。

既有 Windows ConPTY 实测 stdin/stdout 均为 TTY：Escape 中止 faux 流式响应（assistant stopReason=aborted），同一 TUI 可继续响应；Ctrl+C 清草稿，Ctrl+D 退出 0。退出后同一认证后台存活，再由实包认证停止并连接拒绝。`tty-result.json` 12/12、`tty-screens.json` 与脱敏 `tty.ansi.txt` 记录真实终端，不是 pipe/网页替代。两套 CLI 夹具目录清理为空，TTY 后台已停止；没有接管或强杀未知进程。

## Harness 后续复核（2026-12-06，resultRevision 4；修复前记录保留）

负责人完整读回最新权威结果、本文及实施报告，并直接核对当前 `test/joi/cli.test.ts` 与已安装 consumer 的 `package.json`：测试仍从源码导入 `inspectWeb/stopWeb`，实包确为 `@joi-pi/joi@1.7.0-agent.1`。因此不能收口。下一有界层仅修测试驱动的源码/发行生命周期边界，保留身份校验与原五项行为断言，在同一隔离包重跑并执行改动直接影响的工程检查；不重建包或重复已通过的网页验证。另尝试现有获准真实终端通道的取消/退出观测，不用非 TTY 冒充，也不安装新工具或扩大权限。G5 仍是实质交付缺口，但不阻止以上 AFK 工作；正式根及全局切换的用户选择留待独立验证结束后处理。

旧 UNKNOWN 记录不代表活跃执行或成功交付；其有关实包/网页状态已由最新独立观察补证，不重放旧操作，不要求历史签名。当前证据未证明全部 Pi 能力，也不新增任意穷尽式验收门槛。

## Harness 复核增量（2026-12-06，以下为增量验证前观察，保留原记录）

负责人已直接读取本文件、实施报告、入口源码、发行 manifest，以及 `.artifacts/joi-agent-tests-final.json` 和 `joi-agent-tests-bootstrap-final.json`：前者记载 17/17，后者记载最后改动后 service/CLI 11/11 通过。这确认已有源码测试记录，不等于本轮重新运行或完整产品已验收。当前检查 `packages/coding-agent/dist/bundle/` 为空，`.artifacts/joi-agent-package/` 不存在，实包缺口仍实际存在；原实施已终结，不是活跃执行。

下一层保留现有代码及通过记录，由既有本地 Pi 执行通道检查当前文件、测试状态和残留后台身份后，仅补打包、隔离安装运行、页面操作及失败工程门。先验证执行通道，不重放原实施，不修改 ACL、沙箱或权限。浏览器品牌和 agent-browser 是验证方法，不是用户需求；可使用已有获准且配置隔离的浏览器通道。实包若仍受阻，独立的源码页面验证继续；每项失败按操作、目标和原因归并，避免循环重跑。

G5 的正式配置根、普通 `joi` 入口替换仍是原目标的实质未交付项，不因隔离切片通过而消失；待独立验证完成后再收集必要决策。目前不需用户提供签名、真实凭据或扩大权限。

证据：

- 工程核查：`work_result:partner_run:action_6eb56f0b-951b-4f32-a463-6d65d9164eed:COMPLETED`。
- Pi/omp/GSD 核查：`work_result:partner_run:action_d308d421-3849-4889-9fdc-363b44382e45:COMPLETED`。
- 本轮实现：`packages/coding-agent/src/joi-cli.ts`、`src/joi/`、`test/joi/`、`test/suite/joi-agent.test.ts`、`scripts/downstream/agent-edition/`；新增运行证据 `.artifacts/joi-agent-tests-final.json`、`joi-agent-tests-bootstrap-final.json`。历史源码核查没有被当作本轮测试证据。

## 材料缺口

| 编号 | 需求 | 证据与影响 | 推荐处理及解除条件 | 用户需要提供什么 |
|---|---|---|---|---|
| G1 | `product-replacement-agent`、`cli-joi-entry` | **本层首片链路解除，非全面超集证明。** 原五项实包与源码均 5/5，覆盖真实工具、JSON/RPC、会话、扩展、配置优先级、并发复用与失败降级；真实 TTY 取消/恢复/退出已补。不只是旧补充 smoke。 | `.artifacts/joi-cli-driver-20261206/{package-cli.json,source-cli.json,tty-result.json}`；原 smoke 及源码 17/17、11/11 仍为历史复用记录。仅列明的 Windows 首片行为通过，不将其扩展为所有平台/功能组合已验收。正式日常替代交付转 G5。 | 当前不需要；本层无真实凭据要求。 |
| G2 | `resident-local-web` | **本机隔离发行链路解除。** 上一增量的自动启动/网页证据复用；当前原五项重新验证并发复用及 CLI 退出后存活，并新增真实 TUI 退出后相同认证实例仍存活及停止。 | 上一增量 `package-smoke.json`、`browser-identity.json`、`smoke-stop.json`；本次 `.artifacts/joi-cli-driver-20261206/{package-cli.json,package.status.json,source.status.json,tty-result.json}`。本次各套件 4 个后台及 1 个 TTY 后台均认证停止，remainingRuns 为空；没有停止未知 PID。不是开机自启动或跨平台证明。 | 当前不需要。 |
| G3 | `web-information-and-config` | **首片实际网页闭环解除。** Edge 真实加载实包信息页、bootstrap fragment 移除、选择 high 并点击保存、成功反馈、文件读回、新真实 agent 回报 high 且执行文件工具；清除隔离 cookies 后拒绝访问、禁用保存。 | `browser-snapshot-1796494551124.log`、`browser-closure.json`、`browser-new-agent.log`、`browser-eval-1796494589037.log`、`browser-snapshot-1796494589430.log`。独立 workspace profile/HOME，无真实 cookies；页面 errors 为空，会话已关闭。仅默认思考级别，下次启动生效；不宣称全量设置、热更新或截图视觉检查。 | 当前不需要；不再要求用户修复浏览器环境。 |
| G4 | 全部四项需求 | **本层解除。** 驱动边界已修复，原五项实包/源码各 exit 0、5/5；ConPTY 取消/恢复/退出/存活与认证清理 exit 0、12/12；完整 check、双 guard 本次 exit 0。旧身份耦合失败不再阻塞。 | `.artifacts/joi-cli-driver-20261206/` 的 `package.log`、`package-cli.json`、`source-cli.json`、`check.log`、`ledger.log`、`guard.log`、`tty-result.json`。同一 tgz SHA-256 `e7190ddb4ae01543d96a261d525df16bc562535e08e4faedd89357a6a1a59c11` 已复核；bundler/安装/网页/guard 负例复用上一增量。旧 `joi-incremental-20261206/cli.log` 等失败留档，不改写成通过。源码产品/guard 不变，不重跑无关全量测试。 | 无需用户提供签名、凭据、扩权或终端环境修复；正式切换仅见 G5。 |
| G5 | `independent-joi-config-root`、`cli-joi-entry`、`product-replacement-agent`、`web-information-and-config` | **本轮解除。** 真实全局安装 `@joi-pi/joi@1.7.0-agent.1` 的1543文件全量静态读回已通过；用户于2026-12-06 13:28（+08:00）反馈已执行续行脚本、正式网页成功打开（sourceRevision 24）。正式独立根为 `~/.joi/agent`；不迁移 Pi 数据。日常入口的解析/安装身份与实包 agent 链路复用既有证据，不把本次手工 `web start` 说成负责人重新运行了交互 `joi`。 | 安装与隔离启动证据见 `.artifacts/joi-switch-handoff-20261206/failure-20261206/findings.md` 及 readback/测试子目录；`resume-web.ps1`、`web-start.ps1` 已读回，固定发行核验后才启动显式正式根并认证 loopback 实例。实际正式网页打开来自用户本机反馈。新增 `.artifacts/joi-formal-runtime-readback-20261206/readback.json` 直接记录13:42的正式服务 PID 115920 与其唯一监听127.0.0.1:62704，进程创建时间及参数复核一致；仅为 OS 元数据，不是 HTTP 复验。原产品/CLI/ConPTY/Edge/check/双 guard 通过记录继续复用；不重放操作。原 journal/active.lock 和失败材料保留；非 Joi 历史字节基线缺失不被改写成通过。 | 无需新增输入、授权或重复执行。日常从命令行输入 `joi`；不要再次运行旧安装脚本、重装、修改原 journal 或删除 active.lock。真实远端模型与跨平台未测不是本轮新增门槛；网页首片配置范围及证据限制见当前判断。 |

## 本次执行交接（2026-12-06）

已新增 `.artifacts/joi-switch-handoff-20261206/manual-install-and-start.ps1`，只包装现有切换工具的 inspect/apply/readback 和显式正式根 `web start`，供用户本机 PowerShell 执行；不会自动回滚或改 PATH/profile。负责人以 PowerShell AST 解析器检查语法，exit 0，输出 `Syntax OK; script not executed`。这仅证明脚本可解析，不是安装或启动证据；负责人未执行该脚本，G5 仍未解除。执行者报错即停，回传操作目录及脱敏结果，不提供网页 bootstrap URL、令牌或配置。

## 本层边界

- 单一实现者负责产品入口、后台、配置与关联打包/测试，避免同一绑定工作区的重叠写入。
- 复用现有 Pi agent loop 与 CLI/TUI；不做简化聊天循环，不创建镜像推理会话。
- 保留旧菜单源码与数据、固定基线及历史保护记录；不得用旧测试计数替代本轮证据。
- 所有新测试使用隔离配置和 faux provider，不使用真实模型凭据或付费请求。
- 仅记录本轮直接相关的实现与验证，不提交、推送、发布或全局安装。

## 更新方式

实现者在同一文件更新每项的当前状态、实际文件及命令证据、剩余影响、下一步和必要用户输入。完成某个测试仅解除其覆盖的缺口；未证明的项目继续保留，不复制另建缺口表。
