# Joi agent 首片实施报告

最新更新准备（2026-12-06，Work `work_fcb249d0-06d1-43fc-926b-577d359afada`）：**agent.1 → agent.2 受控工具及完整包树备份、真实离线fixture更新/认证停启/精确回滚演练完成；正式更新尚未执行，G8仍开放。** 入口`.artifacts/joi-agent2-controlled-update-20261206/update-and-start.ps1`；同目录`result.json`记录实际driver exit0、18项检查及30条子命令。未改产品或重建；3642个前驱源码字节匹配，复用原build/check和实包功能证据。详见末节“agent.1到agent.2受控更新准备”。

最新同包联调（2026-12-06，Work `work_17ed09b0-110d-4a10-a6db-ee9253168bbb`）：**agent.2 真实 Edge 表单保存 → 文件读回 → 同一运行中 `/llm` → 四次 loopback 请求通过，Joi 标识及首项 web 已观察，驱动与 agent 真实退出均为0。** 证据位于工作区 `.artifacts/joi-agent2-e2e-followup-20261206/result.json`。仅 Windows 默认浏览器启动采用进程内隔离转接，未经转接的默认处理器未验证；正式仍 agent.1。详见末节“网页模型网络到 /llm 联调”。

最新发行补验（2026-12-06，Work `work_a2c1a56f-1767-413f-beeb-29621fe5180a`）：**`1.7.0-agent.2` 已完成真实离线构建、打包、工作区隔离安装及版本/后台身份/网页资产 smoke，完整 check、双 guard 和 guard 回归均 exit 0。** 唯一包交接为 `.artifacts/joi-agent2-package-followup-20261206/handoff.json`；本 Work 未做浏览器/TUI/`/llm` 联调，也未升级正式 agent.1。详见末节“agent.2 构建与隔离实包补验”。

当前正式环境事实（2026-12-06 正式运行现场读回）：**用户13:28（+08:00）反馈已执行续行脚本、正式网页成功打开；13:42只读 OS 查询直接观察到精确正式服务 PID 115920，唯一监听127.0.0.1:62704，查询后进程创建时间与参数仍一致。** 当前安装 manifest 的 name/version/bin 一致。结合既有1543文件安装读回与产品通过证据，G5 维持解除，无需重装、重复启动或再索取用户材料。本次不运行产品入口、不连接端口、不读取正式配置/令牌；详见本文末节“正式启动后的进程与监听只读现场读回”及原缺口登记。

安装诊断当时状态（2026-12-06，历史保留）：**用户已执行全局安装，npm exit 0；真实 prefix 已换成 `@joi-pi/joi@1.7.0-agent.1`，1543 个安装文件全量静态校验通过。** 交接工具停在非 Joi scope 的监视事件 guard，不是 npm 安装失败。原操作仍为 installing/active.lock，未补写或解锁；正式根启动/网页尚未执行，**G5 未解除**。新诊断与不重装续行脚本在 `.artifacts/joi-switch-handoff-20261206/failure-20261206/`，详见本文末节和该目录 `findings.md`。原 CLI/ConPTY、check/双 guard、实包及 Edge 通过证据复用，不重跑。下文各旧阶段的“仍旧菜单/未切换”只表示当时状态，保留日期与范围。

日期：2026-12-06。当前诊断 Work：`work_2bf385ea-3b39-425c-ac7f-3db45e88a2f9`；此前准备 Work：`work_e6f9209e-a71e-4714-8db2-a238f90113e8`，测试 Work：`work_bc7fa439-fbb9-408a-93ca-92cbb738efb2`，发行验证 Work：`work_587ce327-3b87-4647-a940-5b5d8b913d59`。产品合同见 [joi-agent-contract.md](joi-agent-contract.md)，G1–G5 仍在 [joi-agent-gap-register.md](joi-agent-gap-register.md) 原文件维护。最新现场证据见本文末尾“正式启动后的进程与监听只读现场读回”；此前段落全部作为历史保留（包括旧失败和当时尚待决定根的表述），其中各自的“本轮”不指当前 Work。

## 来源、权限与交付状态（上一实施留存）

开工及结束均为绑定工作区 `I:\AI\Joi-pi`、分支 `plan-b`，观察到的 HEAD 为 `bda89cf3087c446e5be28e2169d940ad7b1a3b01`；固定上游基线 `fb0fe823539f6d04850f6e34748c01f01f212e1f` 未变。开工 index 没有暂存变更，唯一非忽略未跟踪文件为负责人已授权的缺口登记。本轮在该文件原地更新，没有覆盖其他会话变更。

同一实施者完成代码、测试、修复与打包尝试；没有委派。未提交、推送、发布或修改全局 npm shim/PATH。没有新的 commit OID；没有核查或写入 remote ref，不能声明远端同步。未运行 `npm test` 或全量 Vitest，未安装依赖或执行依赖生命周期脚本。测试只使用工作区 `.artifacts` 下的配置、项目、会话与临时文件，以及 faux provider；没有读取真实配置、`.API key.txt`、真实凭据或用户会话。

此前两项 research 结果只用作范围依据：`work_result:partner_run:action_6eb56f0b-951b-4f32-a463-6d65d9164eed:COMPLETED`、`work_result:partner_run:action_d308d421-3849-4889-9fdc-363b44382e45:COMPLETED`。以下运行结论来自本轮命令，不复用旧成功计数。

## 已实现的修改

| 文件 | 行为与取舍 |
|---|---|
| `packages/coding-agent/src/joi-cli.ts`、`src/joi/launcher.ts` | `setupCli → main` 薄装配；沿用原生参数处理与 stdin/stdout，不另写聊天循环。Joi 独立管理后台，支持 `web status/start/stop`；失败写 stderr，真实 agent 继续。 |
| `src/extensions/index.ts` | 仅 Joi 启动器选择不含默认 Harness 的进程级扩展集合；普通工具无 L3 前置绑定。旧 Pi 入口、Harness 实现与冻结测试保留。此选择针对 CLI 进程，不承诺同进程混用两种产品入口。 |
| `src/config.ts` | 增加后台及静态页面的包资产 helper，区分源码、unbundled 与 bundled Node 目录；产品实现不直接使用 `__dirname`。 |
| `src/joi/service.ts`、`server.ts`、`server-entry.ts` | 规范化根身份；启动器锁与服务持续租约；动态 loopback 端口；完整身份探测、复用、显式停止、拒绝未知服务与不兼容版本、崩溃/陈旧描述恢复。后台脱离终端存活。 |
| `src/joi/settings.ts` | 仅开放默认思考级别。校验白名单、version/rootId/revision，在 Pi 文件锁内检查冲突，SettingsManager 按字段保存，flush 后检查错误并新建 manager 读回。后台就绪前建立空 settings 文件，避免 Joi 首个原生写入在文件不存在时读到未加锁快照。 |
| `src/joi/web/index.html`、`app.js` | 脱敏身份与连接状态；bootstrap token 换 HttpOnly/SameSite 浏览器会话；思考级别选择及“下次启动生效”反馈。不同后台使用不同 cookie 名，避免同一主机不同端口相互覆盖。 |
| `scripts/build-coding-agent-bundle.mjs` | 为共享构建增加 Joi CLI/后台 entry，复制网页资源；保留旧入口与原构建检查。 |
| `scripts/downstream/agent-edition/` | Joi 实包 manifest、独立 stage/pack 脚本及隔离验证说明。声明身份 `@joi-pi/joi@1.7.0-agent.1`，bin `joi → dist/bundle/joi-cli.js`；三个外部依赖均沿当前 Pi 的精确版本，无新框架。 |
| `test/joi/`、`test/suite/joi-agent.test.ts` | 新增 17 项测试，含正式 CLI 驱动、faux 扩展、后台与配置事务；CLI 驱动支持 `JOI_TEST_PACKAGE_DIR`，供下一步对已安装实包重跑同一链路。 |
| `verify-patch-ledger.mjs`、`patch-ledger.md`、三份 `joi-agent-*` 文档 | 新产品合同与历史合同分别适用；只为 13 个精确源码/测试路径及 config wiring 增加分类，保留旧禁止/冻结检查。新增 PATCH-621–640，原 597 条库存字段/顺序保持。 |

没有修改原生 agent loop、会话格式、TUI/工具核心、固定基线、九项保护文件、PoC/PTy/v3/v4 字节或绑定，未清理 `.artifacts/b04/dist/source/` 或旧菜单数据。

## 实际运行验证

实际环境：Windows x64，Node `v24.22.3`、npm `11.19.1`、Vitest `4.1.12`、esbuild `0.28.2`。全部 CLI 驱动 cwd 为工作区内新建临时项目。真实 CLI 入口是 `packages/coding-agent/dist/joi-cli.js`，加载当前完整 Pi runtime；源码 checkout 的资产 helper 会选择 `src/joi/server-entry.ts` 和 `src/joi/web`。这是**正式入口的 unbundled/source 组合验证，不能替代隔离实包**。

| 命令与位置 | 实际结果 |
|---|---|
| 根：`npm --prefix packages/coding-agent run build:unbundled` | exit 0；TypeScript 产出及原生资产复制完成。不是 bundle/实包通过。 |
| coding-agent：`node ../../node_modules/vitest/dist/cli.js --configLoader native --pool threads --run test/joi/settings.test.ts test/joi/service.test.ts test/joi/cli.test.ts test/suite/joi-agent.test.ts` | 4 文件、17/17 通过。报告 `.artifacts/joi-agent-tests-final.json`、完整输出 `.artifacts/joi-agent-tests-final.log`。最后的启动前 settings 文件建立改动，另对 service/CLI 的 11 项重跑，见 bootstrap-final 日志。 |
| coding-agent：同一 Vitest 入口明确指定 `test/args.test.ts test/settings-manager.test.ts test/joi/settings.test.ts test/suite/joi-agent.test.ts` | 4 文件、155/155 通过；其中新增 settings/suite 为 6 项，原生受影响测试为 149 项。不是额外 155 个不同测试。 |
| 根：`node node_modules/typescript/bin/tsc --noEmit`；同入口加 `-p packages/coding-agent/examples/tsconfig.json` | 两项 exit 0，独立静态类型检查通过。完整 npm check 仍失败。 |
| 根：`npm run check:entry-graphs`；`npm run check:install-lock:coding-agent` | 均 exit 0：入口图预算正常，install-lock 当前有效。 |
| 根：`npm run check` | exit 1。最终 Biome 检查 2756 文件、无修复，pinned-deps 通过；runtime-deps 在 TypeScript sync API named pipe 访问拒绝后超时，后续串联阶段未执行。完整输出 `.artifacts/joi-agent-check-final.log`。 |
| 根：`npm run build:offline` | exit 1。固定 catalog SHA-256 核验及前序 workspace 编译完成，coding-agent unbundled 成功；esbuild 启动子进程 `spawn EPERM`，未产出 Joi bundle。完整输出 `.artifacts/joi-agent-build.log`；单独 bundler 同样失败，见 `.artifacts/joi-agent-bundle.log`。 |
| 根：`node scripts/downstream/agent-edition/pack.mjs` | exit 1，缺少本轮 `dist/bundle/joi-cli.js`，在 stage/pack 前拒绝。没有本轮 tgz、包 SHA 或隔离安装结果。配方身份不等于已观察到实包身份。 |
| 根：`npm run check:patch-ledger`；`node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0` | 均 exit 1，`spawnSync git EPERM`。最终日志 `.artifacts/joi-agent-ledger-guard-final.log`、`joi-agent-diff-guard-final.log`；没有 guard 通过证据。 |
| 根：`node --test --test-isolation=none scripts/downstream/verify-patch-ledger.test.mjs` | exit 1，隔离 baseline clone 的 Git 子进程被 EPERM 阻断；负向场景没有运行成功。日志 `.artifacts/joi-agent-guard-tests.log`。 |
| 根：`npm run check:ts-imports`、`npm run check:browser-smoke` | 前者 TypeScript named pipe 拒绝；后者 esbuild 环境失败。均 exit 1，不算通过。 |
| `agent-browser --session joi-agent-be00c005ebb4 --executable-path <Microsoft Edge> --profile <工作区隔离目录> open <本轮认证URL>` | exit 1，状态/socket 目录 `C:\Users\Bry\.agent-browser` 不可写。doctor 确认启动测试同样失败，没有启动 Edge、DOM 保存或布局验证证据；未使用桌面点击替代。此测试后台随后经明确身份的 stop 返回 `stopped:true`。 |

新测试具体证明：

- harness + faux 执行真实 native `write`、`read`，文件字节匹配，扩展收到真实 tool_call。
- 正式 CLI 实际执行文件工具；JSON 每行可解析，RPC `get_state` 仅输出原协议，后台日志在 stderr。`--no-extensions` 不关闭后台，显式扩展仍加载，扩展参数转发有效。
- 配置 API 保存 `high` → settings 文件读回 → 下一次新真实 agent 回报 `high`；受信任项目 `low`、CLI `medium` 各自优先。测试无推理网络或付费调用。
- 会话创建、continue、fork、`@file`、`--` 实测成功。非 TTY 测试不能证明 Windows TUI 取消/退出。
- 同根并发 CLI 复用相同认证地址，两者退出后后台可访问；服务并发启动、停止、陈旧描述重建、已确认测试进程崩溃后恢复、拒绝未知服务/不兼容版本通过。
- API 无鉴权、错误 Host/Origin/跨站请求拒绝；浏览器会话 cookie 权限、同源写要求、多配置根会话独立通过。无效字段/值/根/版本、并发冲突、模拟磁盘写入错误、锁定/损坏文件均不伪报保存成功。

最初的测试失败已经定位并修复：探测网络异常的跨上下文 Error、停止后的连接复用，以及真实 HTTP Host 测试方式。CLI 驱动改用工作区文件承载 stdin/stdout/stderr，以兼容本机子进程管道限制，仍从正式入口运行真实进程；没有跳过用例或替换为假 handler。

## 门禁补充核对与证据边界

在正式 guard 无法运行的情况下另做静态补充核对：工作树相对固定基线的库存为 617，ledger 为 617，原 597 条记录完整保持；旧保护/PoC/PTy/v3/v4/revisionsV4 policy 常量未变；9 项保护文件及 17 项当前冻结文件（合计 26）哈希匹配。结果 `.artifacts/joi-agent-static-audit.json`。这是静态补充，**不是 guard 通过、完整负向回归或独立 verifier 接受**。

所有已启动的新测试后台只由本轮持有并验证根/实例/token 的停止流程清理；崩溃测试只终止刚验证的本轮 PID。未强杀未知服务。残留失败测试目录仅作本轮诊断，不删除未知目录。

## 四项需求映射

| 需求 ID | 本片新增与当前证据 | 未完成部分 |
|---|---|---|
| `product-replacement-agent` | Joi 入口复用完整 Pi main；普通工具脱离默认 L3；真实 read/write、原生模式/会话/扩展与新增后台配置均已测试。 | 未证明 Pi 每项能力及平台的全面兼容，不据有限测试宣称全量超集已验收。 |
| `cli-joi-entry` | 自有 package manifest 的 joi bin、CLI assembly 与隔离临时 cwd 驱动已落地。 | 本轮实包未构建/安装；普通全局 `joi` 没有切换，仍不能宣称用户命令已替换。 |
| `resident-local-web` | 自动启动/复用、127.0.0.1、退出后存活、身份保护、停止/崩溃恢复有真实进程及 HTTP 证据。 | 隔离安装后资源与生命周期尚未验收；不是开机自启动或 Windows 系统服务。 |
| `web-information-and-config` | 脱敏页面与受限 API 已实现；SettingsManager → 新 agent 的配置闭环、错误/并发/鉴权已验证。 | Edge 页面点击与 JS/布局链路未验证；仅全局默认思考级别、下次启动生效，无全量配置或热更新。 |

## 单一环境问题与后续阶段

`ENV-1`：当前执行环境对 Node 子进程管道、TypeScript named pipe、Git 子进程以及 agent-browser 状态目录的权限限制。已记录实际失败，没有修改 ACL、沙箱、全局安装、guard 检查或旧绑定。环境恢复前，仍欠 bundle → tgz → 工作区内隔离安装 → 从实包/非源码 cwd 重跑同一 CLI 驱动 → Edge 页面实际保存 → 新 agent 读值，以及完整 npm check、双 guard 和 guard 负向回归。Windows 真终端取消/退出、跨平台也未验证。

正式默认共享 Pi 根还是独立 Joi 根、是否迁移真实配置以及全局 shim 切换是后续用户决定，本片不需要再次授权或历史签名。当前实验默认根只是配方约定；本轮从未用它访问用户真实目录。

源码切片可以继续审查和验证；上一实施阶段交付状态为 **implemented-verification-incomplete**，不是发布、全局安装或整体验收完成。

## 本轮增量验证（2026-12-06）

### 范围、复用与修改

工作区仍为 `I:/AI/Joi-pi`，`plan-b`，HEAD `bda89cf3087c446e5be28e2169d940ad7b1a3b01`。开工已有的 5 个 tracked 改动及全部未跟踪产品实现保留。负责人加入的 Harness 复核段作为授权文档保留。本次按验收搭档职责不直接改产品或测试代码，仅更新本报告和同一缺口登记；没有提交、推送、发布、全局安装或 PATH 改动。

直接读回旧 `joi-agent-tests-final.json` 的 17/17、`joi-agent-tests-bootstrap-final.json` 的 11/11；155/155、独立 tsc 等仍为上一实施记录，没有无故重跑。新增产品源码的修改时间均早于现存 unbundled JS，前序 offline build 日志已执行各 workspace 编译，故只续跑 bundler。开工源码/测试/发行脚本 SHA 与时间证据见 `.artifacts/joi-incremental-20261206/audit.json`；这不是声称旧测试由本次运行。

所有新增证据根为 `.artifacts/joi-incremental-20261206/`（下文简称 `E/`），UTF-8 完整日志与 `*.status.json` 保留。浏览器 profile、状态 HOME/USERPROFILE、临时项目和 npm cache/prefix/config 均在该根。测试只用既有 faux fixture，不读取真实 agent 配置、凭据或会话，不调用真实模型。实包运行时来自 consumer；唯一明确加载的源码 fixture 用于离线 provider/扩展注入，不是替代产品运行时。

### 实际命令与退出结果

| 实际命令/操作 | 结果与证据 |
|---|---|
| Node `spawnSync(node --version)`、`spawnSync(git rev-parse HEAD)`、esbuild `transform` 最小试验 | 均成功，Node v24.22.3/npm 11.19.1；当前通道未复现旧 EPERM，未更改权限或沙箱。 |
| `node scripts/build-coding-agent-bundle.mjs` | exit 0，97 文件、9.7 MiB；`E/bundle.log`。复用前序编译，不宣称本次完整重跑 `build:offline`。 |
| `node scripts/downstream/agent-edition/pack.mjs I:/AI/Joi-pi/.artifacts/joi-incremental-20261206/package` | exit 0，真实 tgz 1489 entries；`E/pack.log`。保留 Node DEP0190 警告（Windows npm.cmd shell 启动），没有据此更改配方或抑制警告。 |
| 隔离 consumer：`npm install <E/package/joi-pi-joi-1.7.0-agent.1.tgz> --offline --ignore-scripts --no-audit --no-fund --save-exact --prefix <E/consumer> --cache <E/npm-cache> --userconfig <E/npmrc> --globalconfig <E/npm-globalrc>` | exit 0，added 4 packages；只把既有 cache 中三个精确依赖的 npm registry 条目复制到工作区 cache，未执行生命周期脚本或联网安装。`E/cache-seed.json`、`install.log`、`install.status.json`。 |
| coding-agent：`JOI_TEST_PACKAGE_DIR=<E/consumer/node_modules/@joi-pi/joi>`，`node ../../node_modules/vitest/dist/cli.js --configLoader native --pool threads --run test/joi/cli.test.ts --reporter=default --reporter=json --outputFile.json=<E/package-cli.json>` | **exit 1，1/5 通过、4/5 失败**；`E/cli.log`、`package-cli.json`。详情下节，不能改写为通过。 |
| `npm run check` 首次 | exit 1：与 guard 负向测试并行时，Biome 扫到它临时创建的 `.artifacts/b03-test-DDNfRR/repo/apps/{p2,p3}/biome.json`，报 nested root configuration；`E/check.log`。这是验证调度冲突，不是旧 named pipe 拒绝。 |
| guard 测试结束并自行移除临时 clone 后，单独 `npm run check` | **exit 0**，2756 files、No fixes applied；runtime deps、TS imports、entry graphs、install-lock、两个 tsc、browser-smoke 全链完成；完整 `E/check-final.log`。未删除历史目录或改 Biome 配置绕过错误。 |
| `npm run check:patch-ledger`；`node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0` | **各 exit 0**；617/617、forbidden/unknown=0、9 protected/10 PoC/5 PTY hashes checked；`E/ledger.log`、`guard.log`。 |
| `node --test --test-isolation=none scripts/downstream/verify-patch-ledger.test.mjs` | **exit 0，1/1 test 通过**，含多个负向场景及 617 文件 fixture/main-tree 恢复校验；`E/guard-tests.log`。其中预期 exit 1 的负向 CASE 不是整条测试失败。 |
| 临时补充驱动 `node <E/package-smoke.mjs>` | exit 0，6 组断言通过，结果 `E/package-smoke.json`；实际驱动留为 `package-smoke.mjs.txt` 供复现，详见下节。它不覆盖或取代失败的原 Vitest 结论。 |
| 既有 agent-browser + Edge，工作区独立 profile/HOME，实际 open/select/click/wait/reload/鉴权拒绝/close | 各命令 exit 0；`E/browser-*.log`，详见网页链路。未安装浏览器或读取真实 cookies。 |

### 包身份与失败定位

实包：`E/package/joi-pi-joi-1.7.0-agent.1.tgz`，8,163,156 bytes，SHA-256 **`e7190ddb4ae01543d96a261d525df16bc562535e08e4faedd89357a6a1a59c11`**。安装位置：`I:/AI/Joi-pi/.artifacts/joi-incremental-20261206/consumer/node_modules/@joi-pi/joi`。从实际安装 manifest 读得 `@joi-pi/joi@1.7.0-agent.1`，`joi → dist/bundle/joi-cli.js`。包内无 `src/`；CLI/server、网页 HTML/JS、codemode/image workers、主题，以及 consumer 的 quickjs WASM 均有实际字节与哈希，见 `E/package-identity.json`。启动模块观察 `E/module-load.jsonl` 记录的 CLI/后台产品模块均来自安装包，而非 `packages/coding-agent/src` 或 checkout dist；HTTP HTML/JS 与安装包文件逐字节相符，见 `E/browser-asset-proof.json`。这是实包证据，不是仅 stage/manifest 存在。

**未修复的测试问题：** `test/joi/cli.test.ts:7,105,151,188` 调用源码的 `inspectWeb`，afterEach `:90` 调用源码 `stopWeb`；`src/joi/service.ts:47` 要求 descriptor.version 等于该源码进程 `VERSION=1.7.0`。已安装产品实际版本为 `1.7.0-agent.1`，故合法实包描述也被拒绝，清理继而失败。不能为通过测试降低产品身份校验。后续应让发行驱动通过被测包自己的 lifecycle 接口核验/停止实例，同时保持全部身份断言，并重跑原 5 项用例。本次验收角色不改代码；这不是需要用户改版本或提供凭据的问题。

补充驱动采用安装包自己的 `web status/stop`，明确校验发行 manifest 版本、协议、rootId、instanceId 和 token 响应，并保留原生行为断言：本地安装的 `consumer/node_modules/.bin/joi.cmd --version`；JSON 真实 write/read；RPC get_state 与 no-extensions/显式扩展；全局 high/项目 low/CLI medium；session 创建/continue/fork、@file、`--`；同根并发、CLI 全部退出后仍为同一存活后台。6 组均通过，`E/smoke-*.log` 与 `package-smoke.json`。这提供产品链路证据，但原命令仍为失败状态。

另一次诊断尝试 `NODE_DEBUG=esm` 因默认捕获缓冲区耗尽 ENOBUFS 失败（`E/installed-version.log`），没有归为产品失败或重试同一拒绝；后改用只观察模块加载的临时 Node hook，正常启动 exit 0，未改变解析结果。该失败保留在记录中。

### 实际网页 → 文件 → 新 agent

从非源码 cwd `E/browser-project` 启动已安装 CLI，独立配置根 `E/browser-config`。CLI 退出后，在 `127.0.0.1:62088` 探测到 `joi-web-v1`、版本 `1.7.0-agent.1`、实例 `e8bb8ee3-ba11-4c60-8540-b0f77ed71a35`；根标识与本轮规范根 SHA 一致。此端口/实例仅为本次已停止的测试记录，不是交付访问地址。

既有 agent-browser 使用会话/namespace `joi-incremental-20261206`、Edge `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`，显式 `{}` config，workspace HOME/USERPROFILE/AppData 与 profile。未走旧用户状态目录，未改 ACL；未使用桌面点击或模拟 DOM。

1. `open <认证URL>` → snapshot 显示包名、版本、实例、根标识、监听、启动时间及“后台已连接”；fragment 已移除。证据 `browser-open-own-1796494538528.log`、`browser-snapshot-1796494538697.log`。
2. `select @e4 high` → `click @e5` → `wait --text 已保存并读回确认。下次启动 agent 生效。`，各 exit 0。实际页面显示 high 已选及保存成功；`browser-select-1796494550752.log`、`browser-click-1796494550892.log`、`browser-snapshot-1796494551124.log`。
3. 直接读隔离 `settings.json` 得 `defaultThinkingLevel=high`；新启动已安装真实 agent（faux provider）输出 `level:high;flag:loaded`，真实文件工具写读 `native-cli-tool`。`browser-closure.json`、`browser-new-agent.log`。
4. 不带 fragment reload 仍连接，页面 eval 确认 `hashCleared=true`、`cookieNotVisible=true`、selected=high；清除此隔离会话 cookies 后 reload 显示认证要求，选择和保存禁用。`browser-eval-1796494589037.log`、`browser-snapshot-1796494589430.log`。这是实际 JS/DOM 和浏览器会话证据，不仅是 API 测试。工具 cookies 枚举返回空，不据此声称取得 cookie 属性清单。
5. `errors` 得空列表；`close` 成功。没有宣称截图/布局视觉审查。实际配置能力仍仅全局默认思考级别，下次启动生效，不是全量设置或热更新。

### 清理与当前需求结论

开工只在旧隔离 service 测试根发现两份描述，探测均 ECONNREFUSED，未接管或终止其 PID，见 `audit.json`。失败 Vitest 遗留的本次 4 个服务，经逐一验证协议、发行版本、根、实例、token 后由实包 `web stop` 停止，`E/cleanup-tests.json`。网页/补充 smoke 共用的本轮实例也由同样流程停止，随后连接拒绝，`E/smoke-stop.json`；Edge 会话已关闭。没有强杀未知进程。临时验证脚本已转存 `*.mjs.txt` 后移除可执行副本，运行日志、实包、consumer 和隔离数据保留。

| 需求 | 本次观察到的覆盖 | 未解除项 |
|---|---|---|
| `product-replacement-agent` | 实包正式 Pi 入口 + 真实文件工具、JSON/RPC、会话、扩展、配置与后台扩展；不只是外部管理台。 | 原指定驱动未全绿；全面 Pi 超集与真实 TTY 兼容没有穷尽验收。 |
| `cli-joi-entry` | 隔离安装真实 tgz，实际本地 `joi.cmd` bin 和发行入口运行。 | 普通全局 `joi` 未切换；正式配置根和迁移不在本次执行范围。 |
| `resident-local-web` | 已安装 CLI 自动启动后台、127.0.0.1、并发同根复用、CLI 退出后存活及认证停止有本次证据。 | 不代表开机服务或所有平台已验收。 |
| `web-information-and-config` | 已安装网页显示信息、实际会话鉴权、选择保存 high、文件读回、新真实 agent 生效闭环通过。 | 仅首片白名单设置，不是全量配置或热更新。 |

结论：旧 ENV-1 在本通道需要的执行环节已解除；实包与网页链路有新证据。**G4 仍保留原指定测试驱动失败及 Windows 真终端缺口，G5 保留正式根/全局切换；不能宣布整体重构或普通用户命令已交付通过。** 当前无需用户决策，先由实现者修正测试驱动的被测发行身份边界并重跑这 5 项，不重放整轮实现。

## 测试驱动修复与真实终端增量（2026-12-06）

本节为 Work `work_bc7fa439-fbb9-408a-93ca-92cbb738efb2` 的实际实施与测试，不是独立审查或验收签署。工作区、分支及既有修改保持；只改 `packages/coding-agent/test/joi/cli.test.ts`、本文和同一缺口登记。新增驱动/日志/隔离数据均在 `.artifacts/joi-cli-driver-20261206/`（本节简称 `D/`），未覆盖旧失败日志。没有修改产品源码、发行版本、依赖、ledger 或 guard；没有重建/重装实包、重复网页闭环、commit/push、全局安装、PATH/shim/ACL/安全策略变更。

### 修复边界

问题例：原测试启动 consumer 的 `1.7.0-agent.1`，却从源码调用要求 `1.7.0` 的 `inspectWeb/stopWeb`，导致检查与 afterEach 清理拒绝合法发行。解决方式不是放宽产品身份：

- 驱动从实际被测 manifest 取入口及版本；源码模式仍运行现有 unbundled Joi CLI。`WebDescriptor` 仅作 type import，不运行源码生命周期模块。
- `inspect` 调用被测入口自己的 `web status`，先要求成功；再检查描述的 `joi-web-v1`、manifest 版本、规范根 SHA-256、instanceId 与认证 URL，直接认证读取 HTTP identity 并逐字段匹配。无认证请求必须 401。未知/不兼容服务仍由原产品拒绝，测试不得绕过。
- afterEach 先核验，再经同入口 `web stop`；核对 stopped 与此前存活状态一致，随后 status 必须 unavailable，才删除自建测试目录。损坏/未知描述会让清理失败并留存，而非强杀或无条件删除。
- 原五项及全部原生行为断言保留；新增 `JOI_TEST_ARTIFACT_DIR` 只隔离夹具目录。规范根沿同样的 realpath/Windows 大小写规则计算，不复用带源码版本的运行时。

`D/preflight.json` 重新核对 consumer manifest 与 tgz SHA-256 `e7190ddb4ae01543d96a261d525df16bc562535e08e4faedd89357a6a1a59c11`；所检查的旧 browser/CLI 隔离根没有 service.json，未按旧 PID/端口接管或停止进程。实包仍为上一增量的同一 consumer；所有产品 CLI/server 模块由该安装包运行，显式 faux 扩展是测试夹具，不是源码产品替身。

### 原五项实际结果及工程门

从仓库根执行 `node .artifacts/joi-cli-driver-20261206/run.mjs package` / `source`；其记录的实际 Vitest cwd 为 `packages/coding-agent`，实包环境 `JOI_TEST_PACKAGE_DIR=I:/AI/Joi-pi/.artifacts/joi-incremental-20261206/consumer/node_modules/@joi-pi/joi`。命令：

```text
node ../../node_modules/vitest/dist/cli.js --configLoader native --pool threads --run test/joi/cli.test.ts --no-cache --reporter=default --reporter=json --outputFile.json=<D/package-cli.json 或 D/source-cli.json>
```

`--no-cache` 禁用测试缓存，其余环境通过 OS 白名单构造；HOME/npm 配置/temp/project/config 均在 D，未继承真实模型凭据。源码模式不设置 JOI_TEST_PACKAGE_DIR，不冒充实包。两个报告均 0 pending、0 todo、0 failed；这是原文件五项，不是补充 smoke 替代。

| 原用例 | 实包 | 源码模式 |
|---|---|---|
| JSON stdout、扩展参数、真实 write/read、保存 thinking、项目/CLI 优先级 | PASS | PASS |
| RPC get_state stdout 纯净、no-extensions 仍启后台、显式扩展 | PASS | PASS |
| 会话创建/continue/fork、@file、`--` | PASS | PASS |
| 并发启动复用同一后台、两个 CLI 退出后存活 | PASS | PASS |
| 后台描述损坏时诊断明确、真实 agent 仍完成工具 | PASS | PASS |

| 命令 | 本次结果与完整证据 |
|---|---|
| 上述实包原五项 | **exit 0，5/5**；`D/package.log`、`package-cli.json`、`package.status.json`。旧 `joi-incremental-20261206/cli.log` 的 exit 1/1-of-5 保留。 |
| 上述源码模式同文件 | **exit 0，5/5**；`D/source.log`、`source-cli.json`、`source.status.json`。不是全源码套件重跑。 |
| 根 `npm run check` | **exit 0**，完整九阶段含两个 tsc 和 browser-smoke；`D/check.log`。Biome 仅格式化本测试的多行 import；全文复读后再运行仍 **exit 0、No fixes applied**，`D/check-final.log`。无产品改动；npm 自身更新通知不涉及依赖变更。 |
| 根 `npm run check:patch-ledger` | **exit 0**，617/617、forbidden/unknown=0；`D/ledger.log`、`ledger.status.json`；报告更新后最终结果见 `D/ledger-final.log`、`ledger-final.status.json`。 |
| 根 `node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0` | **exit 0**，9 protected/10 PoC/5 PTY hashes checked；`D/guard.log`、`guard.status.json`；报告更新后最终结果见 `D/guard-final.log`、`guard-final.status.json`。 |

guard 本体未改，负向回归继续复用上一增量 `joi-incremental-20261206/guard-tests.log` 的 exit 0，不再次启动临时 clone；check 与 guard 串行。未执行 `npm test`、全量 Vitest 或真实/付费模型调用。一次只读 Vitest help 探测误在根使用 `../../node_modules`，返回 MODULE_NOT_FOUND；改到包根后正常取得 help。这是帮助命令 cwd 错误，不是测试失败或环境拒绝。

### Windows 真实 TTY：取消、恢复、退出与后台清理

已读 `.pi/skills/interactive-testing.md`。当前主机有既存获准 `poc/b06-tui-widgets/node_modules/node-pty@1.1.0`、`@xterm/headless@6.0.0` 和已有 ConPTY 模式；采用它而非安装 tmux/其它工具。实际命令 `node .artifacts/joi-cli-driver-20261206/tty.mjs`，**exit 0、12/12 断言通过、被测 CLI exitCode=0**，Windows 11 Pro `10.0.26200`、Node `v24.22.3`。

- 从 `D/tty-project` 运行 consumer 实包交互入口，显式 `D/tty-config`，独立 HOME/temp，`--offline --no-session`。`D/tty-faux.ts` 沿现有 faux API 模式新增限速响应和事件观察，不调用远端；依赖由实包扩展虚拟模块提供。没有修改原 CLI 五项使用的 faux fixture 或产品。
- fixture 观察到 stdinTTY=true、stdoutTTY=true、mode=tui、hasUI=true；不是把普通 pipe 当终端。ConPTY 原始 ANSI、解析屏幕及按键均保存。
- 输入第一条 faux prompt，看到 `TTY_STREAM_STARTED` 正在输出；发送默认 `app.interrupt` Escape，真实 assistant_end 为 `stopReason=aborted`，屏幕显示 `Operation aborted`，CLI 未退出。
- 同一终端再次提交 prompt，收到 `TTY_RECOVERED` 与 `stopReason=stop`。输入草稿后默认 `app.clear` Ctrl+C 清空编辑器且不退出；默认 `app.exit` Ctrl+D 以 0 退出，并执行 session_shutdown。
- 退出前后通过实包 status 和 token HTTP identity 验证相同协议/版本/rootId/instanceId；实例 `4740dd7c-0ec0-455d-ad11-0240b8e0c604` 在 TUI 退出后仍存活。之后同包 `web stop` 返回 stopped=true，status unavailable，端口连接 ECONNREFUSED。此实例已停止，不是交付服务地址。

证据：`D/tty-result.json`（断言、实际 argv/cwd、身份、事件、退出与清理）、`tty.ansi.txt`（bootstrap capability 已脱敏）、`tty-screens.json`、`tty-project/tty-events.jsonl`、`tty-status-*.log`、`tty-stop-6.log`。`tty.mjs` 与 `tty-faux.ts` 留存用于复现；目录已存在，勿原样覆盖历史运行，后续应换新证据子目录。

两种五项套件 afterEach 均成功，`package.status.json`/`source.status.json` 的 remainingRuns 均为空；各 4 个实际后台均认证停止，第五项降级用例未启动后台。TTY 自建后台也已认证停止；未终止未知服务，未保留本轮后台或终端进程。隔离数据与脱敏日志保留。

### 复用与未交付项

本层解除原测试身份耦合及 Windows TTY 缺口。实包 bundler/pack/离线安装、实际 Edge 配置闭环、guard 负向回归复用上一增量通过证据，不声称本层重跑。未验证 Linux/macOS、真实 provider/付费推理或所有 Pi 功能组合，不将其扩展为本轮额外验收门。

**G5 仍为正式交付缺口（测试增量当时状态）：**普通全局 `joi` 尚未切换；正式共享 Pi 根/独立 Joi 根与真实迁移未决定或执行。影响、用户需提供的根/安装决策和解除条件在同一 G1–G5 表保留。当前测试实现已完成，无需用户签名、真实凭据或扩权。隔离入口成功不等于全局替代已交付，也不构成外部 verifier 接受。

## 独立根合同与全局入口只读预检（2026-12-06）

### 授权、变更与复用

Work `work_e6f9209e-a71e-4714-8db2-a238f90113e8`，需求 revision 2。用户已选择独立 `~/.joi/agent`，不迁移原 Pi 凭据、扩展、会话，保留旧菜单及数据。方案选择不等于真实安装变更授权；本次只更新三份原文档与新证据目录 `.artifacts/joi-controlled-switch-20261206/`（下文 `P/`）。未修改产品/测试/发行、依赖、lockfile、ledger/guard、基线或既有产物，保留开工全部改动及旧失败日志；未 commit/push/publish。

复用上一测试 Work 的 CLI 各 5/5、ConPTY 12/12、完整 check/双 guard，及 `joi-incremental-20261206/` 的包、离线安装、Edge 保存→文件→新 agent 证据。不重建、不安装、不重复网页或全量测试；无产品代码变化，不运行 check/build。新脚本仅作只读预检，输出、npm 日志/cache/temp 全部限制在 P；没有运行旧菜单或新 agent，没有读取真实配置、auth、会话、profile 全文、cookies 或凭据，没有联网/模型调用、未知进程停止、ACL/策略或 PATH 变更。

### 实际入口、根与冲突

| 核查 | 实际结果 |
|---|---|
| npm prefix / root | Node 调用既有 npm 11.19.1 的 `prefix --global` / `root --global`，均 exit 0：`%USERPROFILE%\AppData\Roaming\npm` / 其 `node_modules`；是用户级 npm 归属，不是仓库 consumer。没有做外部写权限试探。 |
| PowerShell | Windows PowerShell 5.1.26100.7462 `-NoProfile`，`Get-Command joi -All` 首选 `joi.ps1`，再列 `joi.cmd`、无扩展 `joi`；都在上述 prefix，无 Alias/Function 条目。 |
| CMD | `cmd.exe /d /c where.exe joi` exit 0，仅同 prefix 的 `joi` / `joi.cmd`；PATHEXT 含 `.CMD`，没有另一套 PATH 命中。HKCU/HKLM Command Processor 的 AutoRun 值均不存在（未读取其内容）。 |
| PATH / Node | 继承 PATH 共 43 项，npm prefix 是 index 42（从 0 起），Node 位于 index 30/34 的 `C:\Program Files\nodejs`；prefix 下无 node.exe。前置存在其他 bin，但本次没有同名命中，不修改顺序。 |
| 普通终端边界 | 用户 CurrentUserCurrentHost PowerShell profile **存在**，其余三个标准 profile 不存在。本次不加载、不读取 profile 全文；已打开的终端、profile 动态 alias/function、其他 shell/终端环境未验证。因此只能说无 profile 基线未发现额外入口冲突，不能证明普通 PowerShell 无冲突。切换前在目标普通终端只运行 `Get-Command joi -All` / `where.exe joi` 核对，发现未知命中即停止。 |
| 当前身份 | `@joi-pi/joi@1.7.0-local.2`，三个 shim 全指向 `node_modules/@joi-pi/joi/dist/cli.mjs`；是原八菜单，不是新 agent。旧安装六文件与旧 tgz 逐字节摘要一致。 |
| 独立默认 | `joi-cli.ts → runJoi → applyAgentDirArg → canonicalRoot → main`；launcher.ts:15–17 默认 `join(homedir(), ".joi", "agent")`，与已确定合同一致。:14 provisional 注释过时，但本次不改源码。 |
| 覆盖风险 | `--` 前 `--agent-dir DIR` 最后一次有效，经原生解析设置 PI 环境变量；然后 PI 环境变量 > JOI 环境变量 > 独立默认。`--` 后保留消息语义。Process/User/Machine 三层的 `PI_CODING_AGENT_DIR`、`JOI_CODING_AGENT_DIR`、`PI_CODING_AGENT_SESSION_DIR`、`PI_PACKAGE_DIR`、`NODE_OPTIONS` 本次均未设置；只记录是否设置，不记录值。目标终端仍需重查；有值时先核定影响，必要时仅对本次新子进程移除覆盖或显式指定根，不修改持久环境、不删除原生能力。 |

`service.ts:21–25` 的 canonicalRoot 先 mkdir，`--version`、`web status` 也不例外。故本轮不调用真实根的“只读”CLI；根证据来自静态调用链与已有隔离测试。独立根不复制 Pi 数据；项目 `.pi/settings.json`、显式扩展/会话路径保持原生语义，不能把“不迁移”误写为禁用所有显式资源。

### 文件身份、最小备份及外部写边界

下表路径相对 `%USERPROFILE%\AppData\Roaming\npm`；完整 realpath、字节数、SHA-256 在 `P/preflight.json`。

| 当前文件 | bytes | SHA-256 |
|---|---:|---|
| `joi` | 417 | `95cb4440467095d2f1c3c210712d47b59fb03410f9138a8ca0a31d4991a46930` |
| `joi.cmd` | 339 | `1a38cc793550ce3e82eef059e5d786d2fbd4d9e8378461e603cbf4982ad4dd55` |
| `joi.ps1` | 861 | `263d93c066d2bb1927e72cebaf41b2b2d5a5575f34b3dbfbfd9bc66050526d43` |
| `node_modules/@joi-pi/joi/package.json` | 376 | `3ba912796b822a4dec26139d1fdc1f21629af8c080627cbcb5a666ce0636686c` |
| `node_modules/@joi-pi/joi/dist/cli.mjs` | 48478 | `a33335348e9333d8a2ca53f192f1348aea785e9521f2219a99e12cbe513e6db6` |

最小备份：上述三个 shim，加旧包六文件 `package.json`、`dist/cli.mjs`、`README.md`、`LICENSE`、`THIRD-PARTY-LICENSES.txt`、`UPSTREAM.json`。建议新建 `P/backup-<fresh-run>/`，保存包树和三个原字节 shim、当时哈希与命令解析；本次没有创建备份或复制安装代码。旧发行 `.artifacts/layer-34-joi/joi-pi-joi-1.7.0-local.2.tgz` 保留，19863 B，SHA-256 `c833d3a188212efdc4fbb6b976044f949f207a65805e3fb48d7dc880e083b01f`；旧源码 `scripts/downstream/local-edition/` 不动。旧菜单用户自选 `joi-pi-local-data` 不扫描、不复制、不迁移、不删除。

真实切换的最小主目标只有 **prefix 内三个 shim + `node_modules/@joi-pi/joi/` 子树**。已读现有 npm Arborist：global 固定 shallow，三个依赖及 jiti 的内部 `.bin` 位于该包的 `node_modules/`，不修改 prefix 顶层 jiti 命令、其他全局依赖或全局 `.package-lock.json`。`P/npm-targets.json` 记录代码身份和推导；本轮修正初始采集脚本的保守估计，不把本地 consumer 的 hoisted 布局当成全局布局。

npm 更新可能使用四个同父临时退役目标：`node_modules/@joi-pi/.joi-AAFQ1899`、`.joi-21IEtDHw`、`.joi.cmd-0pMbbfhx`、`.joi.ps1-nvbPvSqR`；当前均不存在。它们也在外部写边界内，须在执行时按相同 npm/绝对路径重新推导、核对；未知残留不清理、不覆盖。若 npm 升级、路径大小写/归属改变或实际计划越出这四个主目标及已核定临时路径，停止并重新界定，不能扩成整个 prefix 的写授权。

**当前不具备获准的真实切换通道**：工具能启动本机进程不等于获准写外部目录，且没有做外部写/ACL 检查。缺少针对以上精确全局目标与临时目标的独立执行授权/边界；后续若要正式首次启动，还须覆盖 `~/.joi/agent` 的必要创建与后台状态写入（凭据/会话内容不需交给执行者）。方案选择无需重选、不新增签名门槛；本轮不得通过 shell 绕过边界。

### 待独立授权后的切换/回滚步骤（本次均未执行）

1. **重读当前状态后再写。** 在拟使用的普通 PowerShell/CMD 核对解析、npm prefix、三个 shim/六文件身份、根变量和已核定临时目标。若已是同摘要新包则跳过安装，不重复操作；若任何哈希/版本/目标漂移、出现链接/未知命令、未知服务或打开句柄妨碍更新，停止核查，不 `--force`、不强杀。实际终端 profile 效果未补证前不能无条件切换。
2. **新建工作区操作目录并做可读回备份。** 例如 `$op = 'I:\AI\Joi-pi\.artifacts\joi-controlled-switch-20261206\switch-<新编号>'`，拒绝已存在目录。复制已核定旧包六文件和三个 shim 到 `$op\backup`，逐文件比对预检哈希，保存预状态及所有者/权限必要元数据。不要复制用户数据或整份全局 node_modules。切换后仍可用备份的 `node $op\backup\package\dist\cli.mjs <原菜单参数>` 访问旧菜单（仅用户明确选择时运行），不强迫迁移。
   ```powershell
   # 本 Work 未执行；先完成步骤 1 的当前身份和目标核定。
   $repo = 'I:\AI\Joi-pi'
   $prefix = Join-Path $env:USERPROFILE 'AppData\Roaming\npm'
   $pkg = Join-Path $prefix 'node_modules\@joi-pi\joi'
   $op = Join-Path "$repo\.artifacts\joi-controlled-switch-20261206" ('switch-' + [guid]::NewGuid().ToString('N'))
   if (Test-Path -LiteralPath $op) { throw 'Operation directory occupied' }
   New-Item -ItemType Directory -Path "$op\backup\shims" -ErrorAction Stop | Out-Null
   $preflight = Get-Content -Raw -LiteralPath "$repo\.artifacts\joi-controlled-switch-20261206\preflight.json" | ConvertFrom-Json
   foreach ($file in @($preflight.currentInstallation.oldFiles) + @($preflight.currentInstallation.shims)) {
       $path = $file.path.Replace('<USERPROFILE>', $env:USERPROFILE)
       if ((Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash.ToLowerInvariant() -ne $file.sha256) { throw 'Prestate changed' }
   }
   Copy-Item -LiteralPath $pkg -Destination "$op\backup\package" -Recurse -ErrorAction Stop
   foreach ($name in @('joi', 'joi.cmd', 'joi.ps1')) {
       Copy-Item -LiteralPath (Join-Path $prefix $name) -Destination (Join-Path "$op\backup\shims" $name) -ErrorAction Stop
   }
   # 读回 backup 六文件/三 shim 哈希并记录权限元数据；不符即停止，不进入安装。
   Copy-Item -LiteralPath "$repo\.artifacts\joi-incremental-20261206\npm-cache" -Destination "$op\npm-cache" -Recurse -ErrorAction Stop
   New-Item -ItemType Directory -Path "$op\temp", "$op\npm-logs" -ErrorAction Stop | Out-Null
   New-Item -ItemType File -Path "$op\empty-user.npmrc", "$op\empty-global.npmrc" -ErrorAction Stop | Out-Null
   ```

3. **只用已验 tgz，离线、禁脚本。** 新包为 `.artifacts/joi-incremental-20261206/package/joi-pi-joi-1.7.0-agent.1.tgz`，8163156 B，SHA-256 `e7190ddb4ae01543d96a261d525df16bc562535e08e4faedd89357a6a1a59c11`；归档 1489 条目和 consumer 关键资产一致。三个依赖精确为 photon-node 0.3.4、jiti 2.7.0、quickjs-wasi 3.6.2，无运行时传递依赖。P 脚本已用既有 npm cacache 的只读 get（不 verify/compact）读验工作区旧缓存的三个 tgz + 三个 metadata 条目。复制该工作区缓存到新 `$op\npm-cache`，创建空 user/global npmrc，TEMP/TMP/npm 日志也定在 `$op`，不写历史缓存。新包无 scripts；依赖虽有开发/打包脚本，也始终禁用生命周期。按当前证据不需联网、registry 发布或管理员权限；外部写能力仍未验证。授权后命令模板：

   ```powershell
   # 仅在步骤 1–3 及外部写授权全部满足后；本 Work 未执行。
   $repo = 'I:\AI\Joi-pi'
   $prefix = Join-Path $env:USERPROFILE 'AppData\Roaming\npm'
   $new = Join-Path $repo '.artifacts\joi-incremental-20261206\package\joi-pi-joi-1.7.0-agent.1.tgz'
   if ((Get-FileHash -LiteralPath $new -Algorithm SHA256).Hash.ToLowerInvariant() -ne 'e7190ddb4ae01543d96a261d525df16bc562535e08e4faedd89357a6a1a59c11') { throw 'Package changed' }
   # $op 是步骤 2 已新建并读回核验的唯一操作目录；写前再次核定全局目标。
   $previousTemp, $previousTmp = $env:TEMP, $env:TMP
   try {
       $env:TEMP = "$op\temp"; $env:TMP = "$op\temp"
       & 'C:\Program Files\nodejs\node.exe' 'C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js' install --global --prefix="$prefix" --offline --ignore-scripts --no-audit --no-fund --no-update-notifier --cache="$op\npm-cache" --logs-dir="$op\npm-logs" --userconfig="$op\empty-user.npmrc" --globalconfig="$op\empty-global.npmrc" "$new"
       if ($LASTEXITCODE -ne 0) { throw 'Install failed: inspect partial state before any retry' }
   } finally {
       $env:TEMP = $previousTemp; $env:TMP = $previousTmp
   }
   ```

4. **读回后再启动。** 先静态核对 manifest 为 `1.7.0-agent.1`、bin 为 `dist/bundle/joi-cli.js`，入口 SHA-256 `0d8c620a1fbbad61d725d3c070f9faf0c5cec6c9e3e432fee129f806af7a1562`，三个新 shim 正确，依赖在包内且精确版本，无越界文件变化。再在普通终端重新解析；如获准验证启动，可先 `joi --agent-dir "$op\smoke-config" --offline --version`，随后以同包、同隔离根认证 status/stop 清理（认证地址不得入公开日志）。这只是新全局入口的隔离根观测；不能替代已明确授权后的默认正式根首次启动。正式使用不带覆盖参数且检查根变量，确认后台/网页与已选独立根一致，不调用付费模型。仅安装成功还不能宣布 G5 解除。
5. **回滚前置条件。** 必须有备份读回证明、当前仍为本次新包/新 shim 的哈希清单、无其他执行者修改；对新建后台仅用匹配发行/协议/根/实例/token 的停止接口，无法验证就停止回滚，不强杀未知 PID。正式根文件即使本次创建也保留，不自动回滚/删除凭据或会话。若执行授权不包含回滚外部写入，应交还有边界的执行者。
6. **恢复精确旧字节。** 在条件 5 满足且已分别核定四个目标后，将本次新包树和三个 shim 移到 `$op\retained-new` 的空目标保留诊断；目标缺席时不重复移动，身份未知时停止。然后恢复备份（PowerShell 命令模板，`$pkg = Join-Path $prefix 'node_modules\@joi-pi\joi'`）：

   ```powershell
   # 前提：已按清单保留新安装，$pkg 与三个 shim 均缺席；不得用 -Force 覆盖。
   if (Test-Path -LiteralPath $pkg) { throw 'Rollback package target occupied' }
   Copy-Item -LiteralPath "$op\backup\package" -Destination $pkg -Recurse -ErrorAction Stop
   foreach ($name in @('joi', 'joi.cmd', 'joi.ps1')) {
       if (Test-Path -LiteralPath (Join-Path $prefix $name)) { throw 'Rollback target occupied' }
       Copy-Item -LiteralPath (Join-Path "$op\backup\shims" $name) -Destination (Join-Path $prefix $name) -ErrorAction Stop
   }
   ```

   备份恢复包含完整许可/UPSTREAM，不只 cli。包内新依赖随已保留的新树移出，不删其他全局包；npm 自有退役残留若存在，仅凭本次清单核定，未知残留留待人工处理。恢复后逐文件比对原六文件 + 三 shim 哈希、版本/解析及必要权限；如被授权，可运行已静态核定旧菜单的 `--version` 只读身份命令，不打开用户数据。旧 tgz 可作备份丢失时的已验发行来源，但需新的恢复计划；不要用全局卸载/重装或删整个 prefix 代替精确回滚。

### 本次有界验证与未验证项

- 根执行 `node .artifacts/joi-controlled-switch-20261206/preflight.mjs`：**exit 0**；其中 PowerShell 只读快照、npm prefix/root 各 exit 0，旧安装六文件与旧 tgz 相符、新 tgz/清单/consumer 关键资产相符、6 条缓存实际可读且完整性校验通过。证据 `P/preflight.json`、`shell-snapshot.json`、`npm-prefix.json`、`npm-root.json`、`new-package-files.json`。
- 根执行 `node .artifacts/joi-controlled-switch-20261206/npm-targets.mjs`：**exit 0**；现有 npm 11.19.1 全局布局静态推导及 4 个退役目标缺席核查。`P/npm-targets.json`。本次预检执行命令无失败；早先探索曾查找不存在的 `src/cli/agent-dir.ts`，随即按 launcher 实际 import 读取 `agent-dir-arg.ts`，未运行错误入口。
- 最终只读复核命令 `node .artifacts/joi-controlled-switch-20261206/readback.mjs`：实际退出状态、旧全局九文件/两份 tgz/consumer 关键资产/11 项产品与治理文件的哈希复核及三文档最终摘要见 `P/readback.json`。不运行产品、不修改外部状态；Git 状态沿既有改动保留。
- 不做 shim/回滚演练：本轮没有新 shim 实现或参数语义变化，现有本地 bin/实包/TTY 链路已有证据；真正新增风险是外部目标归属、备份与命令遮蔽，已静态取证。工作区临时 prefix 演练不能证明真实 profile、外部权限、句柄或 npm 事务安全，不人为增加成功指标。
- **未验证/未执行**：profile 加载或现存普通终端的 alias/function、实际全局写权限与文件句柄、真实全局安装/回滚、默认真实根初始化和正式启动；Linux/macOS、真实模型、所有 Pi 功能组合仍未验证。没有读取真实配置去补证。

**结论：根策略已确定、预检已做，真实入口尚未切换。未实际切换全局 joi；G5 保持未解除。** 下一阶段不需用户重新选择根或交凭据，只需针对已列外部目标及必要首次启动/回滚操作的独立授权与可用边界，并补普通终端冲突观测；本报告不是签署或验收接受。

## 可执行交接工具与隔离演练增量（2026-12-06）

Work `work_81ffbcd7-f6a7-4e8d-b957-66faed0e1765` 为新有界交付，不恢复或重放历史 Work。新增仅 `.artifacts/joi-switch-handoff-20261206/`（H/），另更新本文及原缺口登记；产品源码、依赖/lockfile、旧产物、基线、ledger/guard、旧菜单及用户数据保持。开工全部既有变更保留，无提交/推送/发布。未运行全量 check/build 或既有产品验收；复用已通过证据，不重建 tgz。

### 工具行为与精确边界

`H/controlled-switch.mjs` 提供默认只读 inspect、plan、只读 reconcile、显式 apply/rollback。prefix 必须显式绝对指定；独立 op 必须全新且在 H 内，不能从 HOME 猜写目标。只读不创建 op 或 agent 根。plan 逐项列旧/新发行、Node/npm 关键身份、旧九文件、备份、三个 shim/包子树、实际绝对路径推导的四个退役目标及停止条件；apply 写前再次核对 plan 和实时状态。已安装、未知占用、链接/硬链接、缓存/路径/哈希漂移或既存操作均拒绝盲目安装。

旧六文件/三 shim 受限备份后逐字节核验；操作以追加并 fsync 的日志区分 created、backup-verified、installing、installed-readback、rolling-back、rolled-back。npm 使用固定本机 Node/npm，显式 offline/ignore-scripts/no-audit/no-fund/no-update-notifier，空 user/global npmrc、复制缓存、白名单子进程环境、HOME/AppData/TEMP/log 均位于新 op。没有联网或生命周期执行，没有产品 CLI/服务启动。

安装后校验新包1489文件、三个精确依赖的完整归档内容/布局/版本、关键资产、内部 jiti shim 与三个顶层 shim 的字节。实际包内1540文件，另有三个顶层 shim；全量后状态与边界清单保存为 after.json。rollback 仅接受同一 installed-readback 记录、已验备份及当前精确后状态；先保留并核验新树诊断，再按已证明清单逐文件核 hash/unlink、非强制 rmdir，恢复旧九文件并读回。不 force、不卸载、不递归删除整个 prefix、不清理未知残留；不使用跨盘 rename。中断/失败状态只准 inspect/reconcile，不自动认领或重放。

报告上节的“四个同父临时目标”指各自原目标的同父路径：旧真实 prefix 下三个 shim 退役路径在 prefix 根，只有包退役路径在 `node_modules/@joi-pi/`。以 `npm-targets.json` 和工具实际 plan 为准，不把四者都放在包同父或扩大 prefix 授权。

### 实际命令与结果

最终运行目录 `H/run-2026-12-05T20-03-54-124Z/`（R/）；每个实际 argv、cwd、exit、stdout/stderr 在 R 的编号 JSON 中，npm 实参另见 `install-operation/npm-result.json`。

| 命令/检查 | 实际结果 |
|---|---|
| `node --check H/controlled-switch.mjs`；`node --check H/rehearse.mjs`（H 替换为上述相对目录） | 均 exit 0。 |
| 根 `node .artifacts/joi-switch-handoff-20261206/rehearse.mjs` | 最终 exit 0；自动选全新 R，19次直接工具调用、14项相关断言通过。不是任意成功计数门槛。 |
| fixture `plan → apply → inspect → rollback → inspect` | 各 exit 0；真实 npm `install --global --prefix=<fixture>` exit 0，added 3 packages / changed 1。使用原已验 tgz，离线禁脚本，没有 mock npm 或 hoisted consumer 推断。 |
| 哈希/计划路径/当前目标漂移、退役占用、已安装重放、损坏备份、安装后未知改动、重复回滚、安装中断状态、junction 负例 | 实际均 exit 1、日志保留；断言目标字节未被盲目覆盖。reconcile 对模拟 installing 状态 exit 0 且不改目标/记录。 |
| 精确回滚、无关文件边界、真实全局前后只读比较 | R/rollback-readback.json 证明 fixture 整树恢复；真实九文件、包清单及必要目标一致；两份历史 tgz/缓存及产品治理文件未改。 |

主要证据：`R/install-operation/{0002-backup-verified.json,backup/,npm-result.json,prefix-watch.json,after.json,0004-installed-readback.json,0006-rolled-back.json,retained-new/}`、`R/{install-before.json,install-after.json,rollback-readback.json,global-before.json,global-after.json,rehearsal-result.json}`。H 根 `rehearsal-result.json` 是包含全部尝试引用的交付索引；README 提供可直接复现的 fixture 命令和后续获准执行模板。

保留两次真实失败：`run-2026-12-05T19-59-24-850Z`、`run-2026-12-05T20-00-26-404Z` 中 npm exit 0，但递归监视报告 null 文件名，工具 exit 1，留在 installing，未自动回滚/重试同一 op。异步处理后仍有 null，故采用三个边界非递归监视与完整包树哈希，不把 null 等同已发现额外写目标，也不扩大授权。另一次中间通过 `run-2026-12-05T20-01-33-494Z` 的日志保留。最终观察事件与实际写后清单未发现 npm 写集比原计划更宽。

### 仍未执行及后续门

- **G5 未解除**：真实全局仍为旧菜单。普通目标终端须自行 `Get-Command joi -All` / `where.exe joi`；未知 alias/function/较早 shim 必须停止，无 profile 历史基线不是普通终端证明。
- 真实三个 shim、Joi 包子树、四个核定退役路径及回滚仍缺对应独立操作授权与宿主外部写边界；正式 `~/.joi/agent` 必要创建/后台写入及首次启动另须具备授权。工具参数、文档或方案确认均不能代替。无需重选根、迁移、凭据或新增签名。
- 本轮没有真实全局 apply/rollback、正式根 CLI、外部写/ACL/句柄试探；跨盘恢复未实测。中断负例为显式构造日志，不是杀断真实 npm。文件监视和清单不是 OS 系统调用沙箱，不能证明所有不可观察外部文件从未写入；真实九文件及必要目标不变已有只读证据。
- 全部新 cache/fixture、备份、失败状态、新树诊断及负例残留保留于 H；没有本轮后台或待停止进程，未强杀或自动清理未知对象。CoWork/AgentSDK 桌面集成不在该有界 CLI 交接范围，未改无关模块。

**本轮结论：交接工具与隔离安装/回滚准备已验证；不构成真实入口替换、G5 解除或独立验收接受。**

## 用户手工安装后只读诊断与不重装续行（2026-12-06）

Work `work_2bf385ea-3b39-425c-ac7f-3db45e88a2f9`；新证据仅写 `H/failure-20261206/`（F/）。用户新产生的 `authorized-97989da3bd384ec6afe646e0e57f9cb3/` 与同名 plan 保持只读，没有真实 apply/rollback/install/uninstall、解锁、journal 修补或清理。正式根与真实后台/浏览器未执行，不读真实配置、auth、会话或 profile；未联网、调用模型或提交。工作区既有产品及他人改动保留。

### 停点和实际安装

- `manual-install-and-start.ps1:21` 是 wrapper 在子工具非零后再次抛错。原 op 的 npm-result 明确 exitCode=0、signal/error=null、stderr 空，added 3 / changed 1；npm debug 日志仅记录 Joi CHANGE 及三个嵌套依赖 ADD，registry 行注明 cache hit/stale，不能把 GET 文本当联网证据。
- `controlled-switch.mjs:290` 的浅层边界比较当前仍通过；`:292` 必定拒绝 51 个保留事件中的 14 个非 Joi scope `change`。当前按相同顺序核对，首个必失败点为事件 guard，完整安装校验在其后。原 stderr 和原时点独立边界快照未落盘，不能排除当时 `:290` 曾先失败、随后边界恢复；不声称取回了丢失的进程栈。明确证据是 npm exit 0、原事件 guard 必失败、当前完整安装校验通过。
- `F/verify-install.mjs` 新增独立、只读全量核验，不改原 apply guard/白名单。固定新旧 tgz SHA、三个依赖 SHA-512/精确版本/无传递依赖、两套历史 shim-reference 和成功布局逐项交叉验证；当前包内 1540 文件加三个顶层 shim 共 1543，目录/文件清单及全部 SHA-256 一致。bin 为 `dist/bundle/joi-cli.js`；CLI/server、网页、worker、WASM、主题等随全量核对。八项 Node/npm 身份、旧六文件/三 shim 备份与 plan 一致，四个退役目标不存在，隐藏 lock 仍不存在。
- 首次读回 `F/readback-2026-12-06T04-53-13-897Z/` 保存完整清单与保留材料前后摘要。14 个 scope 当前 mtime/ctime 早于安装，13 个 atime 为安装期间 04:46:29Z，另一项稍后被访问；这是目录访问解释的支持证据，不是历史子树字节基线。

### 有界复现、保护和测试

`node --test F/verify-install.test.mjs` 最终 exit 0，8 子检查及父检查共 9/9。实际夹具 `F/tests-2026-12-06T04-59-40-988Z/`：完整发行只读核验；现有资产/依赖/顶层 shim 漂移、缺文件、未知文件/目录、junction 均拒绝；真实边界扩张仍可检测。另以工作区 scope 夹具匹配 npm `@npmcli/fs/lib/readdir-scoped.js` 的只读枚举，在设置较旧访问时间后观察到 scope change 而字节清单完全相同；metadata-only 用例同样证明事件不等于内容改变。前两次运行目录保留；初次仅 junction 异常文本的正则大小写不匹配，防护本身已拒绝，修正测试后通过。

无法由此反证真实非 Joi 包从未改动：原 plan 的边界只有目录名和隐藏 lock，没有这些包的字节基线。当前不扩扫它们、不补造基线、不忽略异常事件给原 op 写成功记录。只读核验是独立当前安装身份证据，不是 npm 事务追认或 OS 沙箱证明。已验 Joi 字节和自包含依赖支持单独启动该发行，不要求重装来“修复”监视记录。

系统 PowerShell `-NoProfile -NonInteractive -File F/web-start.test.ps1` exit 0、6 项：三份 PowerShell AST、已有隔离 consumer 的显式工作区根真实 web start/复用及认证身份、拦截浏览器分派、拒绝非 loopback/坏 JSON、同包认证停止本次实例。结果 `F/web-test-322fabf8e3d94d2f80648c63f5c3e445/result.json`；没有真实浏览器或正式根。产品源码没改，原完整 check/双 guard/产品测试复用；本轮只做脚本语法与关联检查，不重建 tgz 或重跑产品验收。

### 最小本机续行

用户可在自己的 PowerShell 执行一次：

```powershell
& 'I:\AI\Joi-pi\.artifacts\joi-switch-handoff-20261206\failure-20261206\resume-web.ps1'
```

该脚本固定 Node/工具身份，先对真实安装重新全量只读核验（含 plan/边界/链接/退役残留），任意漂移即停；随后直接用已安装发行执行 `web start --agent-dir C:\Users\Bry\.joi\agent`，解析可用性并认证核对协议/版本/rootId/instanceId，仅接受准确 loopback 地址后请求打开网页。令牌和 bootstrap URL 只在内存传递，不输出配置或私密响应。没有 reinstall/apply/rollback、解锁、补 after、自动重试、PATH/profile/策略修改。不再运行原 manual-install-and-start.ps1。

**本 Work 未运行真实 resume 脚本**；外部正式根写入仍须由可用本机通道完成，不再索取授权、普通终端解析或环境变量反馈。正式根启动、浏览器实际打开及页面验收仍留 G5；这不是独立验收接受。完整非敏感诊断、精确脚本/检查位置与局限见 `F/findings.md`。

## 正式启动后的进程与监听只读现场读回（2026-12-06）

Work `work_ce800282-abd7-48a6-a9c2-e13a3789c662`；证据目录 `.artifacts/joi-formal-runtime-readback-20261206/`（O/）。仅新增观察/离线校验脚本及脱敏 JSON，并更新本文与原缺口登记。产品源码、测试、依赖、发行包、缓存、guard、安装 op/journal/active.lock/备份均未修改；无 Git 提交。开工已有变更全部保留。

### 来源与观察结果

- 用户于2026-12-06 **13:28（+08:00）**确认“已执行，网页成功打开”（sourceRevision 24）。这是用户执行已交付 `resume-web.ps1` 后的本机反馈，不改写为本 Work 执行了正式启动或浏览器验收。
- 本次直接观察时间 **13:42:19.386–13:42:21.432（+08:00）**。已静态核对 `service.ts:157` 的 Node spawn 参数、`config.ts:469` 的发行服务路径及 `server-entry.ts:5` 的参数约定。CIM 将进程查询限于 Node；内存中只匹配精确正式安装 `C:/Users/Bry/AppData/Roaming/npm/node_modules/@joi-pi/joi/dist/bundle/joi-server.js` 和正式根 `C:/Users/Bry/.joi/agent`，大小写不敏感、斜杠归一化、允许参数引号，末尾还必须是实例 UUID。
- 仅找到 **PID 115920**，创建于 **13:27:31.241956（+08:00）**。CIM 的该 PID TCP Listen 快照仅有 **127.0.0.1:62704**，状态码2，归属115920；未观察到该 PID 的非 loopback 监听。随后再次按匹配 PID 查询，创建时间及精确参数仍一致。所有查询成功，未出现 Node 命令行不可读项；不保存无关进程命令行、真实匹配命令行或实例 UUID。
- 只读当前安装 manifest 并比较 name/version/bin，三项均匹配 `@joi-pi/joi@1.7.0-agent.1`、`joi → dist/bundle/joi-cli.js`。这是新字段比较，不是重做全量静态安装校验或证明进程内存字节。

### 本次命令与落盘核验

系统 PowerShell 均为 `C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe`，从工作区运行，无 profile、无交互；未改执行策略。

| 命令 | 实际结果 |
|---|---|
| `powershell.exe -NoProfile -NonInteractive -Command <Parser::ParseFile 对 O/observe.ps1 解析，不执行>` | exit 0，`AST_PARSE_OK; observer not executed`。最终版本的 AST 另由下列离线校验覆盖。 |
| `powershell.exe -NoProfile -NonInteractive -File I:/AI/Joi-pi/.artifacts/joi-formal-runtime-readback-20261206/observe.ps1` | **exit 0**，执行一次有界系统观察，写 `O/readback.json`；每条 CIM 查询超时10秒，无重试。状态 `OBSERVED_IPV4_LOOPBACK_LISTENER`。 |
| `powershell.exe -NoProfile -NonInteractive -File I:/AI/Joi-pi/.artifacts/joi-formal-runtime-readback-20261206/verify.ps1` | **exit 0，23/23**，写 `O/verification.json`；仅离线检查 AST、大小写/引号/斜杠正例及错误脚本/根前后缀/缺实例/多参数负例、白名单脱敏和快照一致性，不重复系统查询。 |

最终 `readback.json` 已全文读回；SHA-256 `ce3dc32089050c025525a06793508cc666f56b6be802ef4cd7795f25f38f2328`，记录于 `verification.json`。这只是本次材料完整性及程序化检查，不是独立 verifier 接受。

### 需求覆盖与边界

此前真实安装1543文件全量读回证明核定发行已落地；用户反馈证明其执行后网页成功打开；本次 OS 元数据补齐该正式根服务在较晚时刻仍在运行且仅监听127.0.0.1的直接证据，支持 `resident-local-web`。`cli-joi-entry`、替代式 agent 和信息/配置首片继续复用已通过的实包/源码 CLI、ConPTY、Edge 保存→文件→新 agent、check及双 guard，不重跑。`independent-joi-config-root` 的本次新增范围是精确正式根参数匹配，不读取根内数据或迁移 Pi 数据。

**G5 维持解除；本次强制范围无待补材料或用户操作。** OS 快照不是持续可用性保证、HTTP 认证或页面功能复验，未穷尽模型/平台/功能组合；这些不是新增阻塞。未运行任何 Joi/Pi/npm 入口（含 version/status）、resume、安装、start/stop、rollback；未连接端口或其他 HTTP/私网、打开浏览器、调用模型、读取正式配置/auth/会话/cookies/service.json、改 ACL/profile/PATH/环境/策略、修 journal/删锁或写工作区外路径。原历史“G5 未解除”及安装诊断限制保留为当时事实，不重放旧中断操作。

## agent.2 构建与隔离实包补验（2026-12-06）

Work `work_a2c1a56f-1767-413f-beeb-29621fe5180a`。新证据根 `.artifacts/joi-agent2-package-followup-20261206/`（以下 `F/`），唯一后继包交接是 `F/handoff.json`。不覆盖旧 `joi-llm-20261206` 的失败日志、agent.1 tgz/cache、旧 journal/锁/备份；本次没有产品源码、测试、发行脚本、依赖/lockfile 或 ledger 修改，没有 commit/push/publish、全局 npm/shim/PATH/profile/ACL 修改。

### 本次实际运行

Windows x64，Node `v24.22.3`、npm `11.19.1`。子进程环境仅继承 OS 执行必要变量，HOME/USERPROFILE/AppData/TEMP/npmrc/cache 均限定在 F；发行安装另使用全新 `F/release/` 中的隔离目录。先确认该发行目录及 smoke 根不存在，不复用或接管任何旧/未知后台。旧通道 EPERM 没有在本次 Node/Git/esbuild probe 或后续流程复现，未调整权限或安全策略。

| 实际命令（仓库根；完整 Node/npm 绝对 argv、cwd、时间、退出码见 `*.status.json` 与 `release/result.json`） | 结果及完整日志 |
|---|---|
| `npm run build:offline` | **exit 0**；固定离线 catalog SHA 核验、所有既有 workspace 编译、unbundled 资产复制和 bundle 完成，96 bundle 文件、9.7 MiB。`F/build.log`。不是复用旧 dist 冒充构建。 |
| `npm run check` | **exit 0**；Biome 检查2766文件、No fixes applied，pinned/runtime deps、ts-relative-imports、entry-graphs、install-lock、根/示例两个 tsc 和 browser-smoke 全部串行完成。`F/check.log` 为完整输出，没有截成 tail。 |
| `node scripts/downstream/agent-edition/verify-release.mjs I:/AI/Joi-pi/.artifacts/joi-agent2-package-followup-20261206/release` | **exit 0**；调用既有 pack、离线 `--ignore-scripts --save-exact` 安装、实包 smoke 和认证停止。`F/release.log`、`F/release/result.json`。 |
| 发行子步骤 `pack.mjs <F/release/package>` | **exit 0**；`F/release/pack.json`、stdout/stderr.tmp。保留 npm 更新通知；没有更新 npm 或依赖。 |
| 发行子步骤 `npm install <本次tgz> --prefix <F/release/consumer> --offline --ignore-scripts --save-exact --no-audit --no-fund --no-update-notifier` | **exit 0**；added 4 packages，三个外部依赖精确版本核验通过；cache 复制自 `.artifacts/joi-incremental-20261206/npm-cache`，未联网安装或执行生命周期脚本。`F/release/install.json` 及对应完整 stdout/stderr。 |
| 新包入口 `--agent-dir <F/release/smoke-config> --version`、`web status`、`web stop` | **各 exit 0**；版本为 `1.7.0-agent.2`，后台认证身份及 HTML/JS HTTP 字节核对通过；stop 返回 `stopped:true`。仅新 consumer 内运行，不访问正式配置。 |
| `npm run check:patch-ledger`；`node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0` | **各 exit 0**；636 changes/636 ledger、forbidden/unknown=0，9 protected/10 PoC/5 PTY hashes checked。`F/ledger.log`、`F/diff-guard.log`；文档更新后另补 `*-final` 回执。PATCH-641–659 已登记，本次未重复追加。 |
| `node --test --test-isolation=none scripts/downstream/verify-patch-ledger.test.mjs` | **exit 0，1/1**；完整正负场景、636 fixture/main-tree 哈希恢复且 Git status 一致。`F/guard-tests.log`。其内部预期 exit 1 的拒绝场景不是主测试失败。与 check 串行，避免 fixture 的嵌套 Biome 配置干扰。 |

### 包身份、绑定与后继入口

- 实包：`I:/AI/Joi-pi/.artifacts/joi-agent2-package-followup-20261206/release/package/joi-pi-joi-1.7.0-agent.2.tgz`，SHA-256 **`4f3227b159d538491bb7bdd6213ffe0c99f67804f7d2436aacf8f623d38d67dd`**。不是旧 `agent.1`。
- 真实 consumer 入口：`I:/AI/Joi-pi/.artifacts/joi-agent2-package-followup-20261206/release/consumer/node_modules/@joi-pi/joi/dist/bundle/joi-cli.js`；manifest 的 `bin.joi` 指向该文件。安装在非 workspace consumer cwd，未依赖源码产品模块替代实包。
- 1504 个打包文件均与安装文件 SHA-256 一致；依赖 photon-node `0.3.4`、jiti `2.7.0`、quickjs-wasi `3.6.2` 均精确核对。`F/release/package-readback.json` 记录包身份、哈希、文件数、脱敏服务 identity 及 HTTP 资产一致性。
- HEAD `bda89cf3087c446e5be28e2169d940ad7b1a3b01`，包含未提交产品切片。`F/source-before.json` 与各阶段 `source-after-*.json` 保存 Git-visible packages/scripts、构建配置、依赖锁和固定 catalog 的逐文件哈希；`F/build-output.json` 绑定本次 coding-agent dist 全部字节。最终绑定/清理读回见 `F/readback.json` 和唯一 `F/handoff.json`。
- 包内 `UPSTREAM.json` 记录本次 CLI SHA `55d1c8a29f8db8909b988e9395d9f7c9fcdc9803e774a4f4a44a85f418726ced`、server SHA `5602ecd260bf6298d1600255af9d11735e9071e7a6e04b343ad4fc4f4f402eed`，与本次构建输出及安装字节关联。包/源码身份绑定不等于新增模型请求行为验证。

### 清理、边界与未覆盖

既有发行脚本先认证版本/protocol/rootId/instanceId，再由本次包停止它创建的 smoke 后台；最后读回描述缺席与端口拒绝结果记录在 `F/readback.json`。不接管或停止未知/正式服务；bootstrap URL 已在执行日志脱敏，handoff 不含令牌。运行临时驱动保留为 `.mjs.txt` 供复现，产物/cache 均为未提交工作区证据。

本 Work 不进行真实浏览器、品牌视觉、首项 `/web` 打开、运行中 `/llm` 或 mock 推理请求联调；本次 browser-smoke 仅是工程构建检查。历史24/24、35/35、selector8/8和源码请求记录保留各自范围，不外推为本次包闭环。后继必须从 `handoff.json` 取同一包和新隔离根，补真实表单保存→文件读回→`/llm`→所选 endpoint/模型/假认证请求及真实退出。README 引用的“网页模型网络到 /llm 联调”节由后继补齐，本节不冒充该联调。

正式安装仍保留此前 agent.1 事实，本次未读取正式凭据、cookies、会话或配置，也未重新查询正式安装/后台。跨平台、真实模型/付费请求、Bun 和所有 Pi 功能组合未验证。旧 G1–G5 关闭结论不变，G6/G7 仍待本次包的实际使用闭环，不宣称独立验收接受。

另：所分配的 CoWork/AgentSDK 极速桌面集成要求与当前 Pi CLI 工作区不匹配；根/workspace manifests 和 packages/apps 的 src 搜索未找到 CoWork、Mana、SDKAdapter 或 Electron 集成入口。本 Work 未虚构 SDK/IPC 架构或修改无关模块，该桌面要求未实施。

## 网页模型网络到 /llm 联调

2026-12-06，Work `work_17ed09b0-110d-4a10-a6db-ee9253168bbb`。仅新增 `.artifacts/joi-agent2-e2e-followup-20261206/`（E/）中的隔离驱动、profile/HOME/agent根、假认证配置与证据，并更新本文及唯一缺口登记。产品代码、依赖/锁、发行配方、ledger 和前驱包字节未修改；未提交、推送、发布或操作正式后台/安装。旧 G1–G5、selector8/8、CLI 五项及取消矩阵复用，不重跑。

### 同包身份与实际命令

- 唯一包交接仍为 `.artifacts/joi-agent2-package-followup-20261206/handoff.json`。tgz 是该根 `release/package/joi-pi-joi-1.7.0-agent.2.tgz`，SHA-256 **`4f3227b159d538491bb7bdd6213ffe0c99f67804f7d2436aacf8f623d38d67dd`**。
- 实际入口是该根 `release/consumer/node_modules/@joi-pi/joi/dist/bundle/joi-cli.js`；CLI SHA **`55d1c8a29f8db8909b988e9395d9f7c9fcdc9803e774a4f4a44a85f418726ced`**。`preflight.mjs` 重算1504个包文件、3642个前驱源码文件和源码快照 SHA 均相符，确认前驱 smoke descriptor 缺席。本次没重建包或用源码入口替代。
- Windows x64 / Node v24.22.3；既有 node-pty ConPTY + xterm/headless 和 agent-browser 0.43.0 + 已安装 Edge。OS 必需环境白名单；不继承模型凭据，HOME/AppData/TEMP/配置/浏览器 profile 全在 E。最终项目 `project-4`，agent 根 `agent-4`；根规范化哈希 `b07735b4c9b220dc1f9ca9a241af0ab3cb0737091a5a62a0d5c899a3828ee4f9`。

| 实际执行（仓库根） | 结果与证据 |
|---|---|
| `node .artifacts/joi-agent2-e2e-followup-20261206/preflight.mjs` | exit 0；包/源码逐文件身份一致；Edge about:blank probe exit 0，未复现旧 Mojo/Crashpad 拒绝。`preflight.json`、`browser-probe.status.json`。 |
| `node .artifacts/joi-agent2-e2e-followup-20261206/run-final.mjs` | exit 0；外层通过 spawnSync 取得真实内层 driver exit 0，`e2e-final.status.json`。18/18 聚焦断言；agent 的 ConPTY onExit 独立采集 exitCode=0、时间08:13:47.905Z，`result.json`。不是固定 cleanExitObserved。 |
| consumer 交互命令 | 实际 argv/cwd 逐项在 `result.json`：`node <上述entry> --agent-dir <E/agent-4> --offline --no-mcp --no-extensions --no-context-files --no-skills --no-prompt-templates --no-themes --no-session -e <E/observer.mjs> --model boot-faux/initial`。只有启动模型是离线 faux；四次业务请求使用安装包的真实 OpenAI adapter 和本机 SSE 服务。 |
| Edge `open`、wait/snapshot、select/fill/click、reload/errors/close | 每次实际 argv、cwd、开始/结束、exit/signal/error 在对应 `browser-*.status.json`；表单步骤索引 `result.json.pageActions`。没有直接 PUT 保存替代。 |
| consumer `web status` / `web stop` | 本轮每次先比较 protocol/version/rootId/instanceId/token 及认证 identity，只停止自建隔离实例；`cli-*.status.json` 和 result.cleanup。 |

### 真实页面与请求证据

1. `screens.json` 的 startup 观察 Joi 两行 J 图形和 `v1.7.0-agent.2`，真实 stdin/stdout TTY；slash list 第一候选为 `→ web`，没有把启动提示里的 `/` 当候选。
2. 在同一 TUI 执行 `/web`。为防触碰真实用户 profile，**测试 preload 仅将该进程的 rundll32 调用转接为真实 agent-browser/Edge 的隔离 profile**；目标 URL 必须逐字匹配本根 descriptor，随后实际 open exit 0、页面“后台已连接”、版本/rootId/instanceId一致、fragment清除。`web-open.json`、`browser-web-open.status.json` 和 browser identity snapshot/readback 是真实浏览器证据，不只是分派记录或 HTTP200。产品默认处理器未经转接的成功仍未验证，不以这条链路冒充。
3. 真实表单新建 A/B OpenAI（同供应商同 `same/model`、不同网络身份与 endpoint）、C DeepSeek、D通用 `private-compatible`。OpenAI目录实际只有 responses 预设，表单显式改为本机 Completions 协议；DeepSeek使用目录预设，通用项手填。所有地址均 loopback、认证仅固定假值。填字段/选择协议/点击保存，四次新建及一次编辑均有成功 DOM 和文件 revision/哈希/脱敏投影读回，见 `file-readbacks.json`。网页重载后仍显示四个网络；密钥框保存后清空、编辑留空保留假值。
4. 同一运行中 agent 四次 `/llm`，屏幕同时列出供应商、稳定ID、地址和模型，按真实方向键确认；`project-4/events.jsonl` 的 model_select 与 `requests.json` 及 assistant_end 对齐：

| 选择 | 实际请求路径 | wire模型 | 假认证及响应 |
|---|---|---|---|
| B OpenAI 初始 | `/b/v1/chat/completions` | `same/model` | 匹配，`AGENT2_LOCAL_RESPONSE_1` |
| 网页编辑后B（同ID，列表移到末尾） | `/edited/v1/chat/completions` | `edited/model` | 匹配，`AGENT2_LOCAL_RESPONSE_2` |
| C DeepSeek | `/deepseek/v1/chat/completions` | `same/model` | 匹配，`AGENT2_LOCAL_RESPONSE_3` |
| D通用 | `/generic/v1/chat/completions` | `custom/model` | 匹配，`AGENT2_LOCAL_RESPONSE_4` |

以上只是本机兼容协议路由成功，**不是 OpenAI/DeepSeek 真实远端服务验证**。`screens.json` 保存各次模型选择和响应，`tty.ansi.txt` 为脱敏原始终端流。所有服务 token/引导地址从日志脱敏；原始私有 descriptor 不作为公开证据交付。

### 驱动修复、清理与剩余影响

- `attempt-1/` 保留失败：驱动错误地按 `/command` 解析实际显示的 `→ web`；生命周期解析误用了脱敏日志，导致清理校验失败。修正后单独完整认证本轮旧实例，再用同包停止；`attempt-1/cleanup.json` 确认拒绝连接。未放松身份断言。
- `attempt-2/` 保留失败：驱动假定存在 OpenAI Completions 目录预设，实包实际仅有 Responses 预设。按真实表单允许的协议覆盖修正驱动，不改产品或目录。
- `attempt-3/` 有完整链路、agent真实exit0及成功清理，但外层 Node 仍被 ConPTY native handles 保活，工具300秒超时。最终驱动在检查并清理后按计算出的成功/失败状态退出，外层重新采集真实进程状态；不把该次超时写成0。最终结果绑定全新 `agent-4`，不覆盖前三次历史。
- 最终 Ctrl+D 退出真实agent0，认证同一后台仍在，再经同包stop返回true；descriptor缺席、端口ECONNREFUSED、mock关闭、Edge close exit0。只处理本轮实例，未启停正式或未知后台；隔离数据/profile保留。
- G6的隔离同包链路解除；G7保留**未经转接的 Windows 默认处理器**窄缺口。它的实际影响是默认浏览器关联错误仍可能使 `/web` 打开失败；安全替代已用真实隔离 Edge 验证。当前不需用户材料或真实密钥，不改系统关联/ACL/沙箱去补证。
- 正式日常全局仍为agent.1（复用前驱和正式现场事实，本轮未重新读取正式配置/安装），agent.2仅在工作区可运行。正式更新/回滚是独立外部操作；可执行入口及已执行/未执行命令明确分列于 `E/README.md`，不运行旧apply、不修journal、不删锁。
- 本次无产品源码变更，复用前驱同代码 build/check/双guard/guard-tests；`node .artifacts/joi-agent2-e2e-followup-20261206/verify.mjs` 实际 exit0，18/18证据一致性断言及全部新JS驱动 `node --check` 通过，`verification.json` 保存每条命令/退出。只读CIM查询本证据根的Node/Edge进程（排除观察者自身）为空；日志无bootstrap能力值。不重复ledger。未覆盖Linux/macOS、真实付费模型、其他协议远端调用、正式更新回滚；均不扩成旧G1–G5重测门槛。
- 重新查询本工程 packages/apps 的精确词 `CoWork|Mana|AgentSDK|SDKAdapter` 无匹配。所指派桌面极速开关/Pi私有懒加载没有可复用的SDK/主进程/IPC架构，未实施；需要匹配的桌面工程，而不是在此CLI仓库虚构架构。本结论不是独立评审或验收接受。

## agent.1到agent.2受控更新准备

2026-12-06，Work `work_fcb249d0-06d1-43fc-926b-577d359afada`。新增仅`.artifacts/joi-agent2-controlled-update-20261206/`（U/）中的工具、隔离fixture和证据；另原地更新本文与唯一缺口登记G8。产品源码、依赖/lockfile、旧tgz/cache、旧journal/active.lock/备份、正式根、全局包和shim保持原样；无commit/push/publish。本节为实施结果，不是独立验收接受或正式更新回执。

### 工具、身份与精确范围

- `U/update-and-start.ps1:1`：默认Inspect只读，Apply要求显式固定prefix和全新operation；`-Fixture`入口在分派前拒绝真实prefix。正式目标仅`C:/Users/Bry/AppData/Roaming/npm`、正式独立根仅`C:/Users/Bry/.joi/agent`。子进程清空继承环境，仅保留OS必要项；所有新HOME/AppData/TEMP/cache/log/npmrc在工作区。未加载profile或读取provider环境值。
- `U/controlled-update.mjs:152`：新旧tgz SHA-256、Node v24.22.3/npm11.19.1关键实现、三个精确依赖SHA-512、顶层/内部shim参考字节固定；不以历史签名、旧事务成功或旧菜单六文件作为前置。agent.1包归档1489条加依赖/内部bin，共1540文件；新归档1504条，共1555文件。两者另有三个顶层shim。固定包SHA继续为agent.1 `e7190ddb4ae01543d96a261d525df16bc562535e08e4faedd89357a6a1a59c11`、agent.2 `4f3227b159d538491bb7bdd6213ffe0c99f67804f7d2436aacf8f623d38d67dd`。
- `U/controlled-update.mjs`的makePlan/apply/backupCheck：完整旧树及三个shim按目录/文件清单、字节数/SHA校验、备份再读回；只允许该包树、三个shim及本机npm retire-path按四个绝对目标重算的必要同父路径。拒绝未知文件/目录/链接/硬链接/占用、目标/计划漂移。npm global shallow依赖留在Joi包内，不动无关全局包或hidden lock。
- `U/lifecycle.mjs:7`：各发行自己的`web status/stop/start`，在内存持有引导capability并HTTP认证核对protocol/version/rootId/instanceId；不把URL/token/私有stderr写证据。先认证停旧，再离线禁脚本安装/全量读回，才认证启动新版。未知服务失败则记录真实exit并停下，不强杀、不启动替代进程。Joi根原数据保留，不迁移Pi凭据、扩展或会话。
- rollback仅接受本次completed且无active.lock、完整已验备份及当前精确后状态；认证停新版，复制/读回完整新版诊断树后逐项校验删除、空目录rmdir，再恢复/读回完整旧树和shim，认证启动旧发行。不force、不卸载整个prefix；不自动重试/回滚、不删数据。中断/未知状态仅只读Reconcile，不修旧记录。

### 实际命令和结果

最终fixture为`U/run-2026-12-06T08-49-33-249Z/`（R/）；完整外层实际退出采集在`U/verification-2026-12-06T08-49-32-220Z/`，逐项路径见`U/result.json.commands`。

| 命令（仓库根，U替换为上述目录） | 观察结果 |
|---|---|
| `node U/run-final.mjs` | **exit0**；外层spawnSync独立采集driver exit0、signal/error均null。根`result.json`为`PREPARED_REHEARSED_FORMAL_PENDING`。18项聚焦检查、30条直接子命令，预期拒绝exit1不算主驱动失败。 |
| `node --check`核心/生命周期/演练/超时观察/最终驱动5份JS；PowerShell AST解析入口 | **各exit0**；实际argv和退出码在根result及R编号JSON中。不把语法检查当正式运行。 |
| `powershell.exe -NoProfile -NonInteractive -File U/update-and-start.ps1 -Mode Apply -Fixture -Prefix <R/prefix> -Operation <R/operation> -AgentDir <R/agent>` | **exit0**；真实入口生成新plan、完整1543文件备份、npm实际exit0（changed4 packages）、完整1558文件读回、旧agent.1实例认证停止及新agent.2认证启动。R/operation/{backup/,npm-result.json,after.json,0004-old-stopped.json,0008-completed.json}。 |
| 同入口`-Mode Stop -Fixture ...`；核心显式`rollback --prefix <R/prefix> --op <R/operation> --agent-dir <R/agent>` | **各exit0**；Stop认证停止新版；回滚恢复完整旧树/三个shim、保留完整新版到retained-new，认证启动agent.1；R/rollback-readback.json证明fixture整树字节恢复，Joi哨兵数据保留。最终同发行认证停止，无本轮已知存活后台。 |
| 重叠根、计划哈希/写集漂移、活包漂移、未知退役占用、junction、fixture误指正式prefix、正式Apply漏显式prefix、重复apply/rollback、坏备份、未知后状态 | **实际exit1**，被拒绝目标字节未覆盖；保留编号命令、故意损坏摘要和现场。不调用误指真实目标的写入分支。 |
| 实际未知descriptor、模拟installing/active.lock/退役残留 | 未知服务由实际agent.1 CLI返回**exit1**；核心记录lifecycle-failed，旧树备份存在、active.lock保留、npm未运行，未知descriptor不变。模拟中断的Apply/Rollback拒绝，Reconcile **exit0只读**；不是杀断真实npm。 |
| 前后静态正式包/shim、历史六份journal/lock/log、固定包/cache、前驱源码哈希 | 正式全树/shim前后相同且与固定agent.1一致；旧材料/cache不变。**3642**个产品/脚本/构建配置文件匹配前驱通过build/check的快照，工具字节在最终测试前后相同。未调用真实joi --version、正式web接口或读取正式service descriptor/配置/凭据。 |

`U/run-2026-12-06T08-34-52-671Z/`保留第一次外层300秒超时；wrapper记录含spawnSync ETIMEDOUT，虽然其status0及completed记录存在，仍不计通过。`U/observe-interrupted-run.mjs`单独认证该fixture的agent.2并停止、记录descriptor缺席，无apply重放。后续将测试输出改为文件承载，并减少树遍历重复祖先检查；`08-41-53-397Z`15项、`08-44-52-429Z`18项通过记录保留，最终外层独立收集一次全新fixture实际exit0。首个超时根因未穷尽归因。全部失败/备份/模拟中断现场保留，未知对象不删除不强杀。

### 用户本机下一步与未执行阶段

唯一正式入口和命令见[U/README](../../.artifacts/joi-agent2-controlled-update-20261206/README.md:5)：用户在无并发Joi/npm任务的维护窗口，新建`$op = Join-Path $h ('update-' + [guid]::NewGuid().ToString('N'))`，执行`& "$h\update-and-start.ps1" -Mode Apply -Prefix 'C:\Users\Bry\AppData\Roaming\npm' -Operation $op`。**此正式命令本Work未执行**，也未进行正式回滚/停旧启新/日常新版体验；当前真实安装仍agent.1，G8为实质未交付项。用户不需提供密钥、签名或修内部标识。实际升级和新版Joi标识、首项/web、网页网络→/llm的正式回执留给后续HITL，不将本工具或fixture成功当目标收口。

失败保留op/plan/完整backup/active.lock和日志，只以同入口`-Mode Reconcile`只读观察；禁止自动重试/回滚或改历史现场。completed且当前未漂移时可显式`-Mode Stop`认证停止；显式`-Mode Rollback`仍要重验完整备份和当前状态，不覆盖未知改动。正式根数据始终保留。

未验证：真实外部权限/句柄、跨盘恢复、正式更新/回滚及正式后台生命周期、日常全局新版功能。模拟中断不代表真实杀断npm恢复验证。文件监视/哈希不是OS系统调用沙箱；正式无关包仅浅层名字观察，没有无关后代字节基线。默认系统浏览器未经转接、跨平台/远端模型的既有边界不扩大成本轮新增门槛。未改产品，复用完整build/check、原五项/ConPTY和同包Edge/请求闭环；新工具仅执行相关语法/聚焦演练。
