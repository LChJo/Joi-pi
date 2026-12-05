# B-11 实施报告

日期：2026-12-03。范围：`docs/plan-b-tickets.md:468–479` 的 B-11；真实 Pi v1.7.0 薄 fork，Windows，Node v24.22.3。

## 结论

已交付真实 CLI JSON client，并通过 client 单测/隔离真实 L3 集成测试、票面指定的两份 L3 原生测试、根离线构建及完整 check。这里只报告实施层结果：**尚待独立复核和治理收口，不标记票级 DONE，不代表整个项目完成或 owner 签署。跨平台待补。**

B-04/B-08 前置可用：`docs/downstream/b04-report.md`、`docs/downstream/l3-baseline.md`、`docs/downstream/decisions/B-08.md`；固定真实 HarnessL3 0.1.10，commit `a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23`，已安装/构建副本 `.artifacts/b04/dist/source` 实际执行成功。本轮复用该副本，没有对外部源或真实用户数据根执行命令。B-08 D1 的 marker/备份策略不变；client 不读数据库或推断活动根。

## 逐项映射与验证

下文 `client/` 表示 `packages/coding-agent/src/extensions/harness/l3-client/`。

| 票面要求 | 实现位置 | 验证与结果 |
|---|---|---|
| 新增 `@harnessl3-pi/l3-client`；仅 CLI JSON 接缝 | `client/package.json`、`client/index.ts` | 与 B-10 sibling `harness/downstream/package.json` 同为私有嵌套源码包；不新增 workspace/依赖，不 import L3 core；根 build/check 均退出 0 |
| task start/select/read/close/handoff、request status、model validate、sync verify | `L3Client` 八个方法 | `client/client.test.mjs` 第一/三机制实际调用所有方法；sync verify 既有真实有效 proof 成功及重放，也有无效 schema 的非零退出回执 |
| 保留 exitCode/requestId/partial/schemaVersion | `CliResult`、`Envelope`、`parseEnvelope` | 同 ID replay 回执一致、任务计数 1；read 部分成功实际 `ok:true,status:partial,exitCode:4`，文件和 item errors 均保留；非零错误仍解析 JSON，不当进程异常吞掉 |
| 超时只停止等待，可能已经提交；先 status 再决定重试 | `call`、`requestStatus`、`client/README.md` | 真服务前置代理仅扣住已提交 task start 的响应；CLI 返回 `REQUEST_TIMEOUT/outcome:unknown`；恢复 descriptor、停服务再查 status，`completed` receipt 与已提交结果相等；写投递数 1、任务数 1；未知 ID 返回 unknown |
| 独立 Node 24.12–24.x 子进程，与 Pi 运行时解耦 | 显式 `nodeExecutable` 配置、独立 `--version` probe、`execFile` | 实测独立子进程 Node v24.22.3；非法路径/timeout、缺失 runtime/CLI、挂起进程均有断言；实现不使用 Pi 的 process.version 判定 L3 runtime |
| stdout/stderr 分离 | `CliResult.stdout/stderr`；stdin JSON，shell=false | 单测分别断言非法 JSON stdout 和 stderr 诊断；不合并流、不自动打印；硬进程 deadline 也返回原 requestId 和 uncertain |
| 无效 catalog/modelRevision 变化报错 | 透传 binding，由权威 CLI 校验 | 真服务 select 返回 `CATALOG_CHANGED` / `VERSION_CONFLICT`，非零退出；client 没有伪造或忽略这些错误 |
| client 单测 + 隔离 L3 集成 | `client/client.test.mjs` | 4 个顶层测试全通过，包含三组真服务行为和单元边界子断言；0 fail/skip |
| 副本 task-cli、request-recovery 测试 | 未改固定副本测试 | 15 pass / 0 fail / 0 skip，退出 0；包含 CLI deadline、请求重放、提交后丢响应恢复、跨 worktree 隔离等原生断言 |
| 构建和完整类型/工程检查 | 根既有 `build:offline` / `check` | 两者退出 0；check 原链全部执行，2721 files，最终 No fixes applied |

## 设计取舍与边界

- 问题：CLI 超时不等于事务取消。例：服务已写入，客户端未收到回执。如果盲目分配新 ID 重试，会产生第二个 task。方案：每次结果保留原 ID，禁止 client 自动重试；调用方必须先查该 ID，completed 使用 receipt，unknown/pending 继续等待/对账。跨重启持久调度归 B-18，本票不越界实现。
- 与 sibling 一致采用嵌套包，不增加 root workspace/lock 变更。生产 TS 在根 include 和 coding-agent unbundled build 内；B-12 才接入状态机，本票不新增 hook、不宣称当前 bundle 已使用 client。README 给出源码/构建后导入方式。
- 版本 1 envelope 在 stdout 信任边界校验 requestId、schemaVersion、replayed 和成功/错误体；业务 data 保持 opaque，保留 L3 partial/status/item errors。操作输入沿用公开 JSON schema，由真实 CLI 做权威校验，避免维护第二份业务校验器。
- stdout/stderr 各限 32 MiB；CLI deadline 加 2 秒作为本地子进程等待上限。超限、进程退出无合法 envelope、版本不兼容或 ID 不符均归 uncertain，不据此断言服务未执行。
- 每次调用独立 execFile，无 shell，无共享 request 队列或模块缓存。服务发现、认证、独占仍由 L3 原 controller 处理。并发任务语义/串行编排由后续状态机负责；本票没有新增自动重放或后台请求。
- 配置必须显式提供绝对 runtime/CLI/worktree/data root 与受控 env。生产封装不复制宿主凭据环境；本轮测试使用 B-04 allowlist 和隔离路径。运行时无 LLM provider 要求，不需要付费调用或交互终端。

## 变更文件清单

本轮新增交付 **5 文件**，无修改既有交付文件：

1. `packages/coding-agent/src/extensions/harness/l3-client/package.json`
2. `packages/coding-agent/src/extensions/harness/l3-client/index.ts`
3. `packages/coding-agent/src/extensions/harness/l3-client/client.test.mjs`
4. `packages/coding-agent/src/extensions/harness/l3-client/README.md`
5. `docs/downstream/b11-implementation-report.md`

未新增外部依赖、未改 package-lock、根 package.json 或 install-lock。忽略目录中的命令驱动脚本、日志和测试夹具不是新增交付源码，不应打包发布。

## 命令、退出码与证据

从仓库根运行 client、build、check；L3 原生两文件在 `.artifacts/b04/dist/source` 运行。原始完整 stdout/stderr 分别保存在 `.artifacts/b11/{client,formal,build,check}.txt`，仅作为本地诊断记录；必要验收事实同时保留在本报告，避免只依赖忽略目录。

| 实际命令 | 退出码 | 结果 |
|---|---:|---|
| `node --test packages/coding-agent/src/extensions/harness/l3-client/client.test.mjs` | 0 | 最终 4 pass / 0 fail / 0 skip，27.3s |
| `node --test tests/v1/task-cli.test.mjs tests/v1/request-recovery.test.mjs`（固定副本 cwd） | 0 | 15 pass / 0 fail / 0 skip，60.6s |
| `npm run build:offline` | 0 | 完整生产树离线构建；最终 bundle 89 files / 9.7 MiB；外部导入校验成功 |
| `npm run check` | 0 | 完整工程链，2721 files / No fixes applied；两个 noEmit、全部 guard-like 工程检查和 browser smoke 检查均执行 |
| `node .artifacts/b11-run.mjs compare`（本地证据助手） | 0 | PROTECTED_IDENTICAL 14；九冻结 + ledger + 状态板 + 三份 guard 实现/测试，前后字节 SHA-256 一致 |

测试使用 `tools/l3/environment.mjs` 的 `layout/initialize/isolatedEnvironment`；client fixture 根在 `.artifacts/b11/client-*`，L3 原生测试外层隔离根在 `.artifacts/b11/formal`。HOME/USERPROFILE、APPDATA/LOCALAPPDATA、XDG config/cache/data、TEMP/TMP/TMPDIR、npm user/global config/cache、Git global config 均隔离，环境只继承 OS 运行必需项。原生 fixture 自行在该 TEMP 下创建测试根、启动和停止服务。生产 build/check 保留工具链执行环境，但 HOME/npm/config/temp 重定向至同一隔离区域。可重放本地命令驱动：`node .artifacts/b11-run.mjs client|formal|build|check|compare`；异机按 README 和 B-04 准备固定副本后运行上述标准命令，不要求复制运行数据或秘密。

### 最终 client 断言输出

```text
pass 4 / fail 0 / skipped 0
one task after same-ID replay; partial and nonzero CLI envelope retained; all eight operations dispatched
catalogRevision: CATALOG_CHANGED
modelRevision: VERSION_CONFLICT
REQUEST_TIMEOUT outcome=unknown; restart then status=completed; write deliveries=1; task count=1
```

### 构建产物摘要

固定官方 catalog integrity 本轮实际验证：
`85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21`。

| 产物 | 字节数 | SHA-256 |
|---|---:|---|
| `packages/coding-agent/dist/extensions/harness/l3-client/index.js` | 5170 | `c2f967417e34a485d6b033eca3b8b201fb745b4fbf53010107348344c093db85` |
| `packages/coding-agent/dist/extensions/harness/l3-client/index.d.ts` | 2060 | `fa0111c25051571d3080d4ac1f777cef0e0434cc883d1f05e3b53f8bf849b667` |

### 完整 check 链关键输出

```text
EXIT_CODE=0
node scripts/biome-check.mjs --write
Checked 2721 files in 21s. No fixes applied.
check:pinned-deps
check:runtime-deps
Public package runtime imports have declared dependencies.
check:ts-imports
check:entry-graphs
Entry point graphs are within budget.
check:install-lock:coding-agent
packages/coding-agent/install-lock is up to date.
tsc --noEmit
tsc --noEmit -p packages/coding-agent/examples/tsconfig.json
check:browser-smoke
```

实现过程中两次 client 测试曾退出 1：第一次错误地把全失败 read 当 partial、把 progress 查询算入写次数；第二次误判 partial 的退出码为 0，且清理时恢复了重启前 descriptor。已依据真实契约改正测试断言和夹具恢复顺序，最终全通过；生产逻辑没有降级测试或改 L3 源。第一次完整 check 自动格式化本轮 `index.ts`，其后重新测试、完整 check（无修复）并重新 build，以上产物取自最后构建。

## 未决项、回滚与声明

- 跨平台待补：仅 Windows，未声称 Linux/macOS 或全 CI 通过。
- 按本 Work 边界，未执行 ledger 登记或双 patch guard 收口；新增五路径待治理 Work 精确登记并独立复跑。不将未执行的 guard 当通过，不更新状态板。独立复核/owner 签署仍待执行。
- 本轮没有新发行包的安装/启动重验；实际启动的是隔离真实 L3 服务并通过 client 调用。Pi 新发行安装与全业务闭环不属于本票，不用这里的局部通过替代整项目验收。
- 回滚只需移除这五个新增文件；当前未接入 Harness hook，移除不会改变数据格式。后续依赖接入后必须先停用调用方并进入等待态，不能删除用户历史或做数据库降级。
- **未修改九冻结文件、patch ledger、任何 guard 脚本或状态板；未 commit/push。未开始 B-12 或后续票，未处理本地凭据文件。** 九冻结文件及另五个治理保护文件已在代码落盘后、执行验证前捕获哈希，并在最终构建后比较 14/14 一致；前后原始绑定见忽略目录 `.artifacts/b11/protected-before.json`。本报告不是 guard 授权或票级签署证据。
