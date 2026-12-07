# B-11 / B-12 独立复核

日期：2026-12-03。唯一规格：`docs/plan-b-tickets.md:468–492`。Windows / Node v24.22.3；真实 Pi 基线及本轮 HEAD 为 `fb0fe823539f6d04850f6e34748c01f01f212e1f`。

## 结论与适用范围

- **B-11：ACCEPT（本轮实施增量）**；票面阻断发现 0。
- **B-12：ACCEPT（本轮实施增量）**；票面阻断发现 0。
- **整体复核：ACCEPT，仅限上述两票实施内容。全树治理未闭合，不签署放行，不登记 DONE，不代表项目完成。**

双 guard 的失败只有未登记路径，按本任务规则单列为治理待登记，不算代码缺陷。本轮无 unknown、无禁改路径，故没有新增例外决策需求。跨平台待补，不是本轮阻断。两票票面运行验证均不需要真实 provider 或交互终端；没有将 faux provider 当真实远端推理。

## 1. B-11 逐项复算

已完整读取 client 源码、测试、README、package.json，以及实施报告；不是仅核对作者表格。

| 票面条目 | 判定 | 独立实测 / 源码依据 |
|---|---|---|
| 下游 client 包，只走 CLI JSON，不 import L3 core | PASS | 包名 `@harnessl3-pi/l3-client`；私有嵌套包，与 sibling downstream 相同模式；生产 client 只有 Node 内建 import，8 个公开操作均调用 execFile；构建退出 0 |
| start/select/read/close/handoff/status/model validate/sync verify | PASS | client 测试 4/4、exit 0；真服务分派全部 8 操作；sync proof 真成功与同 ID 重放，无效 proof 非零 |
| 保留 exitCode/requestId/partial/schemaVersion | PASS | 同 ID 重放仅 1 task；partial 真读 exitCode=4、status=partial，保留文件及 item errors；版本为 1；stdout/stderr 单独保存 |
| 超时只停止等待、先查 status | PASS | REQUEST_TIMEOUT/outcome=unknown；代理扣留已提交写响应，随后停服务再查 status=completed；receipt 相等；写投递 1、task 1；无 client 自动重试 |
| 独立 Node 24.12–24.x 子进程 | PASS | 实测 v24.22.3；显式绝对 nodeExecutable，独立 --version probe；缺 runtime 拒绝，挂起 CLI 为 uncertain；不以 Pi process.version 判定生产 runtime |
| catalog/modelRevision 错误 | PASS | 真服务分别输出 CATALOG_CHANGED / VERSION_CONFLICT，非零；client 不吞错误 envelope |
| client 单测 + 隔离真实 L3 集成 | PASS | C1：4 pass、0 fail、0 skip，30.84s，exit 0；前三机制使用固定真实 L3 CLI/服务，第四机制才使用 wire 夹具 |
| 固定副本 task-cli/request-recovery | PASS | C2：15 pass、0 fail、0 skip，120.69s，exit 0；含跨 worktree、丢响应、重放、deadline、重启恢复 |
| 实施证据一致 | PASS | 两份 client 构建产物的字节数和完整 SHA-256 2/2 与报告一致；4/4 与 15/15 本轮重现。B-11 时点 check 2721，当前新增 B-12 后为 2722，非计数冲突 |

B-04/B-08 前置：实际使用 `.artifacts/b04/dist/source` 固定安装构建副本；client 不直接访问数据库，不改变数据根决策。根源树基线由 Git HEAD 核对；副本来源绑定沿用既有 B-04 记录，本轮不重新下载或安装副本。

## 2. B-12 逐项复算

完整读取 `downstream/index.ts`、`binding.ts`、`binding.test.mjs`、嵌套包和薄装配入口；真实注册由既有 extensions/index.ts 接入。

| 票面条目 | 判定 | 独立实测 / 源码依据 |
|---|---|---|
| 版本化映射 schema 九字段 | PASS | Binding 含全部 9 字段；schemaVersion=1、stateVersion 正整数；边界 parse 校验；非法 version/stateVersion/taskId/batchId 的 4 类输入被拒绝 |
| 主状态链、等待/失败/暂停、非法迁移 | PASS | 实数 10 状态、100 状态对；表中允许 31、拒绝 69；票面主链的 6 条边全部存在，另有 waiting/failed/paused；C3 第一测试穷举每对并断言拒绝非法边 |
| 串行队列与重入 | PASS | 队列轨迹 1/2/3，中间拒绝不毒化队列；input/tool_call/生命周期均 enqueue；未见 input 递归 prompt 或 continue:true |
| 解析 worktree、创建/恢复 task、复用有效绑定 | PASS | 真 L3 start/status/handoff，由 CLI cwd 解析 worktree；两次活动输入只写 1 binding；pause 后 2、重启后 3 binding；task list 始终 1 task |
| 生命周期接缝 | PASS | session_start、before_switch/fork/compact/tree 四前置钩子、shutdown 共 6 个生命周期注册；共享 pause 队列；真实 before_switch 触发后重新对账。不是声称 B-19 完整导航矩阵已跑 |
| L3 receipt 真源，重启对账 | PASS | 重启先 requestStatus 要求 completed，再 handoff 并核 worktree；仅恢复至 catalog，stateVersion+1；未决 intent/坏 binding 两次输入仍只有原 1 custom entry，不产生新 task intent |
| JSONL entry 不进模型上下文 | PASS | 真 SessionManager.create/open；磁盘 JSONL 含 harness.binding；创建与重启后两处 buildSessionContext().messages 排除断言通过；不使用 sendMessage 注入 |
| 无绑定拒绝执行并提示修复 | PASS | 10 状态均测试无绑定阻断；真实 AgentSession + faux provider 请求 write 被 block，目标文件不存在，callCount=2，含修复提示 |
| 契约测试 | PASS | C3：5/5、exit 0；C4 既有 Harness 契约 4/4、exit 0；真实 L3/JSONL 与 faux 宿主模型步骤明确分离 |
| 未回退 B-11，报告证据一致 | PASS | B-12 开工保护 19/19 哈希一致，其中 B-11 四文件 4/4 和原契约文件 1/1；3 个 B-12 构建产物完整指纹 3/3 与报告相同 |

非阻断观察：迁移测试的合法边 oracle 直接引用 transitions，因此“100 对覆盖”不等于独立业务规格 oracle；本复核另外按票面核对主链和三异常态，未发现缺边。完整技能选择/正文读取、授权预算和复杂分支恢复分别属于后续票，不用这些缺口否定本票，也不声称已完成。当前默认 Harness 在 catalog 状态保守阻断所有工具，需后续选择/读取闭环或既有显式关闭方式；实施报告已如实披露。

## 3. 本人执行命令与结果

除 C2 外 cwd 为仓库根；C2 cwd 为固定副本。C2 由单行 `node -e` 调 spawnSync，环境直接使用已完整读取的 `tools/l3/environment.mjs` 的 layout/isolatedEnvironment，根为现有 `.artifacts/b11/formal`，不继承 provider 环境。其余测试自建隔离夹具。

| ID | 实际命令 | exit | 实测输出 |
|---|---|---:|---|
| C0 | node --version | 0 | v24.22.3 |
| C1 | node --test packages/coding-agent/src/extensions/harness/l3-client/client.test.mjs | 0 | 4/4，0 fail/skip |
| C2 | node --test tests/v1/task-cli.test.mjs tests/v1/request-recovery.test.mjs | 0 | 15/15，0 fail/skip |
| C3 | node --test packages/coding-agent/src/extensions/harness/downstream/binding.test.mjs | 0 | 5/5，0 fail/skip，10.24s |
| C4 | npm run test:harness | 0 | 4/4，0 fail/skip；脚本使用 source-resolver import |
| C5 | npm run build:offline | 0 | 11 workspace 构建；固定 catalog SHA-256 校验；Harness inlined；89 bundle files、9.7 MiB |
| C6 | npm run check | 0 | 2722 files；No fixes applied；pinned/runtime deps、TS imports、entry graphs、install-lock、两个 noEmit、browser-smoke 全链 |
| C7 | npm run check:patch-ledger | 1 | 380/372；8 条未登记 |
| C8 | node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 | 1 | 同 C7；不是不同的放宽实现 |
| C9 | node scripts/downstream/verify-patch-ledger.mjs --base baseline/v1.7.0 | 1 | spawnSync 独立记录 exit=1；380/372 |

C8 随 C9 再执行一次，独立记录 exit=1。C5/C6 使用 `&&` 串联且完整输出成功结束，故各 exit 均为 0。所有本轮输出在本次工具执行记录中，未覆盖作者已有日志。没有运行全量 npm test、真实远端推理、pack/install、TUI、额外场景或门禁负例。

其他实际只读操作：git_read 的 status、diff、staged diff、HEAD show/log；read/grep/find；单行 node -e 使用 readFileSync/createHash 比较保护文件、产物、历史文档与状态表计数，及 spawnSync 记录 guard 退出码。没有新增脚本。两次测量辅助命令曾因 shell 反引号及多余花括号语法错误退出 1，修正后重跑成功，不计入验收通过；一次 git log 不支持的参数和两个不存在的参考文档路径读取失败，也未被当成证据。

## 4. 变更范围、保护文件与 HEAD

Git status 为既有脏树：3 个 tracked M（根 package.json、扩展注册、bundle 脚本）及 docs/harness/poc/scripts/downstream/tools/CI 等 untracked 目录。git diff 显示这三处是既有离线构建、guard/test:harness、注册与 bundle 接缝，不能把全树累计差异归给本轮两票。staged diff 为空。

两票交付共 9 路径：B-11 新增 5；B-12 新增 3、修改既有 downstream/index.ts 1。8 个新增路径均在 guard 缺登记清单；index.ts 原来已登记，所以不出现缺登记错误。当前 guard 是相对官方基线的 A 分类，并非相对 B-10 的改动分类；不能据此声称 B-12 没修改 index.ts。检查源码未见 stub 替代生产 client/服务，faux 仅用于 Pi 宿主契约。

逐文件重新计算 SHA-256，以下九项同时与 `b03-exception.md`、guard 固定绑定及 B-10 原冻结记录相同，**9/9 PASS**。这些文件不在官方 Git 基线中，比较的是批准的既存交付字节，而非虚构 git show 的文件内容。

| 路径 | bytes | 本人复算 SHA-256 |
|---|---:|---|
| docs/plan-b-baseline.md | 5093 | 6ed897cf51188afc490d3222fcc8169bfbc5e0861abd1ac90b3fb5e7200511bd |
| docs/plan-b-build-log.md | 8068 | 7c7e476d32f651cac19fa98195dd408f26a1eafaac56cb1659fd43e8a6e28a91 |
| docs/plan-b-gap-register.md | 20632 | d4c0e2004451e124763ae62f9580a1e04b14466d85c2b26e00366729ab7a3fe3 |
| docs/plan-b-tickets.md | 77762 | 6cf1cd0409eb76981bf4a8a2258f7ca312a4a77a64060de51b6fb009ebea0a1f |
| docs/plan-b-tickets-digest.md | 67774 | feaf1afd4ab45f86e7f5f3940dfb4b2301319cdba65a16c626ce8887cf63eaa2 |
| tools/l3/environment.mjs | 2064 | 112a99642bddca75dc865f5f11f93a0a79d8bad075e7110ca2422ce59db727e9 |
| tools/l3/environment.test.mjs | 1908 | d6cc40a781949168452469bb45afd44d08aafb9f9e0b04b270f03ccd96177d9e |
| tools/l3/health.test.mjs | 4507 | ee71ce97b33a1c4a3d1c3cc0e67485235d78d22a838c054088ea6d6d2ccc05f9 |
| tools/l3/manage.mjs | 4887 | 76f65eed129409fa5822af8121b0d3e4245061e24f46bfd2ba068c210770373a |

另与 B-12 before.json 比较 19/19 一致。ledger 187724 bytes / `8a3c97a698c0a1f05b7e8b4519fcfd684719e84fd3a88bea5c3b8b545c88386e`；状态板 5892 bytes / `fe082a506fa8b73610e763ff9786ab42f82343f4c93e0c8985d1788efb40564b`；三份 guard 实现/测试及原契约文件均匹配其开工指纹。HEAD 前后相同，index 无 staged diff。本人没有 commit/push，没有网络命令；本地只读核对不证明其他会话或远端从未 push。

## 5. guard 归因清单（报告落盘前）

两个入口 exit=1；CHANGES=380、LEDGER=372；addition=367、small=4、exception=9、forbidden=0、unknown=0。共 **8 条 Unregistered change**，无其他 FAIL。归因是双向库存缺登记，不是票面实现失败。下面每一行均重新读取文件字节并计算 SHA-256。

| 相对路径 | bytes | SHA-256 | 所属票 / 处置 |
|---|---:|---|---|
| docs/downstream/b11-implementation-report.md | 10882 | 04f0cd3899fb030aab027e97051f778d006c9243fa4ec5764c93b07f24ae1eb6 | B-11，待登记 |
| packages/coding-agent/src/extensions/harness/l3-client/package.json | 204 | 99313bebf9a12c84b0f3c797180fa701a3506f8f077c65ae8b763df51f329a6d | B-11，待登记 |
| packages/coding-agent/src/extensions/harness/l3-client/index.ts | 5849 | c6d9032e7aedb0e784895f953eea0e55a50caef820856a89b37c4f256996fe4d | B-11，待登记 |
| packages/coding-agent/src/extensions/harness/l3-client/client.test.mjs | 10326 | aed71c6189dec5c24cd81a76cf9adddf90ed947a28d06f425595956edd08ce73 | B-11，待登记 |
| packages/coding-agent/src/extensions/harness/l3-client/README.md | 4207 | 289ebd872077d863e6e34611b20fb59a79d79b59497f6aca074a9706b24196b3 | B-11，待登记 |
| docs/downstream/b12-implementation-report.md | 10667 | fe2bd8657f1d10efc609ab2005d76a709f64bb43b90e014b38c6dbdc04854034 | B-12，待登记 |
| packages/coding-agent/src/extensions/harness/downstream/binding.ts | 2928 | c73af0c96dd5525c598bf98a2d25a7584c2cef621619ca4cff75d33841323d3f | B-12，待登记 |
| packages/coding-agent/src/extensions/harness/downstream/binding.test.mjs | 7466 | 9ea47e7294b6485bf8394317edfb1994938d46cfd0ec08ddabad0ab2f475d09c | B-12，待登记 |

另一个需治理刷新指纹的既有路径：`packages/coding-agent/src/extensions/harness/downstream/index.ts`，6196 bytes，`cd04d7b1133769c7f96dae28c4f373cc4bcb774e954ad50044b91f864c704aea`，属 B-12。现 guard 不比较普通 ledger 路径内容哈希，故它不报 FAIL；不把 guard 无报错误读为登记指纹已刷新。

最小治理处置：后续授权治理 Work 精确登记上述 8 路径、刷新 index.ts 既有条目，并登记本复核报告，再复跑双 guard/build/check。本报告落盘本身增加第 9 条待登记路径；本人不代登记，不修改 guard，不新增例外。不可能只修改本报告就让库存闭合，自身哈希也不作有限自引用。

## 6. 实施报告产物断言复算

| 产物（packages/coding-agent/dist/ 下） | bytes | SHA-256 | 判定 |
|---|---:|---|---|
| extensions/harness/l3-client/index.js | 5170 | c2f967417e34a485d6b033eca3b8b201fb745b4fbf53010107348344c093db85 | PASS |
| extensions/harness/l3-client/index.d.ts | 2060 | fa0111c25051571d3080d4ac1f777cef0e0434cc883d1f05e3b53f8bf849b667 | PASS |
| extensions/harness/downstream/index.js | 7020 | f6d2b6993254d9da61cc5ea66d4a0762f63bde7c06c8c93902020675401799eb | PASS |
| extensions/harness/downstream/binding.js | 2628 | 0a7b0e6a760b2d5425fcf02fe23ca3c1f046bffde471ee02e505b3ef18d69351 | PASS |
| bundle/chunks/chunk-RYO67A5Q.js | 2634682 | 453279831173e4a0984450aca00e7943fff9fffd51a14e7a937f1965aa3208b3 | PASS |

固定 catalog 实测校验值 `85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21`，与两报告相同。本轮是独立重跑，不以作者历史失败尝试作当前结果；没有核签每次旧失败的全过程。

## 7. 历史判词守恒与边界声明

只读扫描 docs 中历史判词及通过数：PARTIAL、DEFERRED、UNVERIFIED-ENV、NOT-CLOSED、未放行、通过数及数值通过表达式，共 30 文档 / 243 匹配行（报告创建前，机器扫描口径）。另从 B-10 原独立复核逐路径表复算历史 docs 指纹 229 项，227 项不变；2 项差异为早已在 B-10 收口记录中披露更新的 ledger、状态板；二者与 B-12 开工指纹仍相同。该计数不宣称已逐页读取全部远端历史结果体。

已读取当前状态板、缺口快照、B-10 closure 原文，并检索旧复核限制。继续报告既有状态差异：B-02/B-07/B-08 的 DONE 与历史“不代表 DONE”不同；B-06 旧 no-go 与后续有约束 go 不同。本次不追认、不改签。当前状态板仍写 B-11–B-38 未开工，是尚未治理同步的旧时点文字；本报告不擅改状态板，也不据此否定实际新增代码。B-10 历史 REVISE、当前限定 ACCEPT 和行政 DONE 各保留原身份，不将旧轮 2720/2721 的 check 数字替换为当前 2722。

**本人未升格任何历史判词，未宣布任何票开工或 owner 放行。** 本轮仅新建 `docs/downstream/reviews/B-11-B-12-review.md`；未修改源码、测试、票面、ledger、guard、状态板、冻结文件或历史报告。没有台账追加，所以追加前缀证明不适用；未改写任何历史行。按明确授权的构建/测试产生了忽略的 dist、catalog 数据、隔离运行夹具，不能声称磁盘零写入；完整 check 自带 --write，但输出 No fixes applied。未读取或处理本地凭据，未联网、未 commit/push。安装、真实推理、跨平台、完整业务闭环仍是整项目后续验收缺口，不由本次局部 ACCEPT 关闭。

## 8. 落盘后实测补记

报告落盘后再次用 spawnSync 分别执行 C9、C8：**exit 1 / 1，CHANGES 381 / LEDGER 372**；addition=368、small=4、exception=9、forbidden=0、unknown=0。恰为第 5 节 8 条加本报告 1 条未登记，无其他 FAIL；不以落盘前 380/372 冒充最终库存。再次计算 B-12 保护集合 **19/19 MATCH**；git status 与开工同类，staged diff 仍为空。新增报告以外未发现本轮源码或治理保护文件变动；HEAD 核对仍为同一官方基线。本补记不改变两票限定 ACCEPT 或治理未闭合结论。
