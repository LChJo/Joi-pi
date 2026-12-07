# B-13 恢复实施报告

## 恢复轮结论（2026-12-03）

本节是 supplement 的本轮实测结论，优先于下方历史正文。Windows / Node v24.22.3；仅补验收证据，不重放实施。功能测试、离线构建、完整检查与版本启动通过；**全树 guard 未通过，不标记票级 DONE**。

### 只读诊断与路径核对

先读取冻结票面 B-13（494–505 行），再核对 git status/diff、目录与完整文件内容。票面要求问询工具与语义测试，但未固定新增文件名，也未要求新增配置；以下是既有实现的确切落点（均相对于 `I:/AI/Joi-pi`）。

| 交付要求 | 实际位置 | 开工时状态 |
| --- | --- | --- |
| 问询实现，confirm/select/input 与结构化结果 | `packages/coding-agent/src/extensions/harness/downstream/ask-user.ts` | 存在，3446 bytes，已全文读取 |
| 注册工具、等待态接线 | `packages/coding-agent/src/extensions/harness/downstream/index.ts` | 存在，7329 bytes，已全文读取 |
| 四路径与真实工具分派测试 | `packages/coding-agent/test/harness-ask-user.test.ts` | 存在，6492 bytes，已全文读取 |
| 默认注册、开关与事件顺序回归 | `packages/coding-agent/test/harness-extension.test.ts` | 存在，3426 bytes，已全文读取 |
| 恢复报告（本 Work 指定） | `docs/downstream/b13-implementation-report.md` | 存在，已全文读取；原内容只有旧轮自述，不能作为本轮证据 |
| 配置 | 不需要新增；复用既有内置注册与构建/check 入口 | 无缺项 |

根目录 `.joi` 不存在，`.scratch` 为空。只读目录名扫描覆盖共享根（包括忽略的 `.artifacts`、旧 sandbox；跳过 `.git`、node_modules、dist 和符号链接），发现的 B-13 专属旁路产物仅 `.artifacts/b13-protected-before.json`；未发现报告、问询源码或测试仅位于运行子目录。扫描未读取凭据或缓存文件内容。此范围不证明外部目录不存在副本，但生产树交付并不依赖副本。

**定位结论：当前必需文件缺失数为 0，无法重现 `verification_artifact_missing`。** 历史失败记录只返回该 reasonCode，没有缺失路径清单；不能推断旧验证时刻到底缺了哪个文件，也不能认定是运行目录误落盘。本轮不复制、不重写已有源码/测试。补齐的是可复核的本轮命令日志及报告，历史 FAILED 身份不被升格。

### 票面逐条验收映射

以下 T 是下节完整 node --test 命令，日志为 `b13-recovery-evidence/tests.txt`；不是调用真实 LLM 的结果。

| 票面要求 | 实现位置 | 本轮验证 |
| --- | --- | --- |
| 注册 harness_ask_user，包装三种原生问询 | downstream/index.ts 注册；downstream/ask-user.ts 分派（完整前缀见上表） | T exit 0：三种正常答复；真实 loader 注册/禁用/启用 |
| 取消、超时、无 UI 不默认同意，进入等待/失败 | ask-user.ts 返回 waiting/reason/error；index.ts 经串行队列迁入 waiting | T exit 0：取消三类对话、超时与迟到 yes、父 abort、UI 异常；答复后 write 仍被未绑定闸门阻断 |
| print/json/rpc 明确降级 | ask-user.ts 限 hasUI 且 mode=tui | T exit 0：无 UI；print/rpc 真实 AgentSession 分派；JSON 沿 print 模式，不冒充独立 JSON 子进程测试 |
| 四路径断言，取消不授权 | harness-ask-user.test.ts | T exit 0：B-13 共 9/9，取消结果没有 answer |
| RPC 桥接或明确降级 | ask-user.ts 的 ui_unavailable 分支 | T exit 0：rpc 即使提供 UI 回调仍明确返回需要用户确认，不打开对话；未实现桥接 |
| 可构建与类型检查 | 既有根脚本，无配置修改 | build:offline、完整 check 均 exit 0；包含两项 tsc --noEmit |

### 本轮执行证据

工作目录均为共享根。所有 stdout/stderr 与退出码在 `docs/downstream/b13-recovery-evidence/`；各命令另有同名 JSON 记录。执行器为忽略目录中的 `.artifacts/b13-recovery.mjs`。

```sh
node --import ./packages/coding-agent/src/experimental/source-resolver.ts --test packages/coding-agent/test/harness-ask-user.test.ts packages/coding-agent/test/harness-extension.test.ts packages/coding-agent/src/extensions/harness/downstream/binding.test.mjs
node scripts/biome-check.mjs
npm run build:offline
npm run check
node packages/coding-agent/dist/cli.js --version
node packages/coding-agent/dist/bundle/cli.js --version
node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain
npm run check:patch-ledger -- --explain
```

| 命令/日志 basename | exit | 本轮观察 |
| --- | ---: | --- |
| 测试 / tests | 0 | 18/18，无失败/跳过；B-13 9 + 装配 4 + B-12 5。18 是包含 B-13 的总数，不是另有 18 项回归；独立回归为 9 项。B-12 含真实隔离 L3 服务与 JSONL/restart receipt reuse |
| 无写入格式检查 / precheck | 0 | 2724 files，No fixes applied；先确认无需修复再运行根 check |
| 离线构建 / build | 0 | 固定官方 catalog SHA-256 验证；11 workspace；Harness 内联 chunk-4Q6IMMHH.js；bundle 89 files / 9.7 MiB |
| 完整检查 / check | 0 | 2724 files，No fixes applied；依赖、导入、入口图、install-lock、根与 examples noEmit、browser smoke 全链执行 |
| unbundled 启动 / smoke | 0 | --version 输出 1.7.0 |
| bundle 启动 / bundle-smoke | 0 | --version 输出 1.7.0 |
| diff guard / guard | 1 | 未登记、问询测试 unknown、装配测试固定字节不匹配，详见下节 |
| ledger 入口 / ledger | 1 | 同类阻断；不能仅靠登记变绿 |

执行包装器在调用 npm 时产生 Node DEP0190（shell 参数拼接）弃用警告，参数为固定本地字面量，不含外部输入；这不是项目 check 诊断。项目完整 check 自身无警告、无修复。不引入运行时依赖。

### 保护核对与治理阻断

`before.json` 保存本轮开工 SHA-256/bytes；`after.json` 为检查后的逐文件复算。九冻结文件 **9/9 与 B-11/B-12 closure-report.md 固定值一致**；ledger、状态板与旧 `.artifacts/b13-protected-before.json` 也匹配。九冻结文件 + ledger + 状态板 **11/11 本轮未变**。两个 guard 入口及 guard 测试、package/lock、四份 B-13 源码/测试也逐文件前后相同；总计 20/20。旧快照不是对旧运行成功的证明，仅用于哈希交叉核对。

实测阻断必须留待独立治理/策略复核，不在本轮修改：

1. `packages/coding-agent/test/harness-extension.test.ts` 当前 SHA-256 `9bf25a1cbc8fcba8a9d2732c3457f1fb3ed577ef6ce896f37ee61fb48882eec0`、3426 bytes，与 B-10 v3 固定绑定不匹配。这是本轮开工前已有内容，未回退或刷新绑定。
2. `packages/coding-agent/test/harness-ask-user.test.ts` 被判 unknown；ledger 不能授权，需要独立 scope 决策。
3. 新问询源码、报告及本轮证据未登记；下游 index.ts 的 B-13 接线变动也应由治理轮核对既有登记。当前 guard 并未为其报哈希错误，不能据此免除人工核对。

### 本轮变更清单、风险与声明

仅更新 `docs/downstream/b13-implementation-report.md`；新增 `docs/downstream/b13-recovery-evidence/` 下 before.json、after.json，以及 tests、precheck、build、check、smoke、bundle-smoke、guard、ledger 各自的 `.txt`/`.json`（18 文件）。忽略目录新增执行器 `.artifacts/b13-recovery.mjs` 与旧报告备份 `.artifacts/b13-report-before.md`。dist 为真实生成产物，未复制生产源码、未新增依赖、未改 lock。

**跨平台待补**。未做人工 TUI、真实 LLM 或 RPC 子进程端到端；自动化 UI 回调与 faux provider 驱动真实 AgentSession，不冒充人工操作或真实供应商通过。追加这些验证需交互终端及合规 provider 凭据通道。未重做发行包安装；版本冒烟不等于安装验证。本轮不是独立复核或治理放行，M2 尚未闭环，历史缺失路径仍无法确定。

明确声明：未修改冻结文件、ledger、guard、状态板；未 commit/push；未读取或操作本地凭据文件；未开始 B-14 或以后。以下历史正文只为保留原报告上下文，其所有旧实测数字、产物哈希、旧修复过程仍为未验证自述，不作为本轮证据；其中“没有已知阻断”已由本节 guard 实测取代。

---

## 历史正文（旧轮自述，未验证；不得用于本轮验收）

日期：2026-12-03。平台：Windows（`process.platform=win32`），Node v24.22.3。原轮范围仅 B-13；历史自述如下。

## 1. 权威规格与前置

唯一实现规格：只读 `docs/plan-b-tickets.md` 的 B-13（494–505 行）。已检查真实源码接缝：

- `packages/coding-agent/src/extensions/index.ts` 已注册 `builtin:harness`。
- `packages/coding-agent/src/extensions/harness/index.ts` 为下游入口的薄导出。
- `packages/coding-agent/src/core/extensions/types.ts` 的 confirm/select/input 与 signal 参数可用。
- B-10 默认加载、开关、真实事件顺序契约本次全部重跑通过（4/4）。不存在前置缺失。
- B-12 的既有绑定与状态机原文件未改；其测试含真实隔离 L3 服务，5/5 通过。

## 2. 逐条映射

以下路径均相对于仓库根。简写：

- A：`packages/coding-agent/src/extensions/harness/downstream/ask-user.ts`
- I：`packages/coding-agent/src/extensions/harness/downstream/index.ts`
- T：`packages/coding-agent/test/harness-ask-user.test.ts`
- C：`packages/coding-agent/test/harness-extension.test.ts`

| 票面要求 | 实现位置与行为 | 验证 |
| --- | --- | --- |
| 注册 harness_ask_user，包装 confirm/select/input，结构化选择 | I 注册唯一工具；A 的 kind 分派调用原生 UI；返回 answered/answer 或 waiting/reason/error | T 正常三种问询断言；C 真实 loader 验证默认注册和关闭后不加载；命令 V1，exit 0 |
| 取消/无 UI/超时进入等待或失败，绝不默认同意 | A 无默认答案；confirm false（含拒绝/Esc）统一 cancelled_or_declined；超时默认 60000ms，可配置 1–300000ms；父 signal 与本地定时器可终止等待，向 UI 转发 abort；I 将未答复状态通过现有串行队列迁入 waiting | T 取消三种对话、timeout/晚到 yes、父 abort、UI 异常；V1，exit 0 |
| print/json/rpc 非交互降级 | A 仅 TUI 且 hasUI 时调用 UI；其他模式直接返回 waiting/ui_unavailable，包含“需要用户确认 / User confirmation required”错误信息 | T 无 UI 单测、print 与 rpc 模式下真实 AgentSession 工具调用；V1，exit 0。JSON 输出沿 print 执行模式，不新增一种 ExtensionMode |
| 四路径测试及取消不授权 | T 正常、取消、超时、无 UI 四路径；注册工具真实分派后再尝试 write，肯定与否定答复均无法绕过未绑定/未读技能闸门 | B-13 测试 9/9；V1 总计 18/18，exit 0 |
| RPC 桥接或明确降级 | 选择明确降级，不调用 extension_ui_request，也不等待远端默认答案 | T 在 rpc 模式且配置 UI 时仍明确返回错误；V1，exit 0 |
| 可构建、完整类型检查 | 不改任何构建/check 脚本，使用已批准的离线 catalog 构建 | V2、V3 最终均 exit 0 |

问询工具特意不受“缺 binding/read 禁执行”闸门阻挡，否则接入问询本身无法使用。它不创建 L3 task、不提升执行权限、不递归 prompt、不隐式续跑。工具标记 sequential，使同轮其他工具在问询结果确定之后才执行。返回的 answered 是用户答复，不是任意工具的授权凭证；输入文本（包括空字符串）由调用业务解释，不能当作同意。

## 3. 可复现命令与实测记录

所有命令从 `I:/AI/Joi-pi` 运行，未调用真实供应商 API。会话测试使用仓库现有 faux provider 驱动真实 AgentSession/扩展 runner/工具分派，UI 采用仓库测试回调；这不是人工终端操作或真实模型验证。

### V1：针对性测试

```sh
node --import ./packages/coding-agent/src/experimental/source-resolver.ts --test packages/coding-agent/test/harness-ask-user.test.ts packages/coding-agent/test/harness-extension.test.ts packages/coding-agent/src/extensions/harness/downstream/binding.test.mjs
```

最终 exit **0**：tests 18，pass 18，fail 0，cancelled 0，skipped 0。分项为 B-13 9、装配契约 4、B-12 5。B-12 的真实隔离 L3 start/JSONL/restart receipt reuse 用例通过。新建与修改的测试文件均已实际执行。

### V2：生产树离线构建

```sh
npm run build:offline
```

最终 exit **0**。关键输出：

```text
Pinned @earendil-works/pi-ai@1.7.0 catalog SHA-256 verified: 85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21
Generated model data is valid.
Harness inlined: packages\coding-agent\dist\bundle\chunks\chunk-4Q6IMMHH.js
Built packages\coding-agent\dist\bundle (89 files, 9.7 MiB)
```

完整工作区构建链执行成功，包含 coding-agent unbundled tsc、资源复制和 bundle external-import 验证。产物检查 exit **0**：

| 产物 | 字节数 | SHA-256 |
| --- | ---: | --- |
| `packages/coding-agent/dist/bundle/chunks/chunk-4Q6IMMHH.js` | 2637532 | `22c08640283946402fd640a15f82c8a1e605399fcffd131a3d18c882c93c029e` |
| `packages/coding-agent/dist/extensions/harness/downstream/ask-user.js` | 3339 | `7357b7f822c67c759846804cf5520b9fddd8d3c343de2df1634b3d124b1362a0` |

检查产物含工具名或 user-confirmation-required 实现文本。另执行 `node packages/coding-agent/dist/cli.js --version`，exit **0**，输出 `1.7.0`。这只是构建产物启动冒烟，不代表重新打包安装或人工 TUI 验收。

首次构建 exit **2**：新测试初放 src，引用 test/suite/harness.ts 导致 TS6059/rootDir 错误。已将其移至标准 test 目录，清除该次失败产生的测试编译残留，再完整构建成功；没有放宽 tsconfig、排除规则或检查。最终交付不含 src 下的测试或对应 dist 测试残留。

### V3：完整检查

```sh
npm run check
```

最终 exit **0**，完整输出摘要：

```text
Checked 2724 files in 34s. No fixes applied.
check:pinned-deps
check:runtime-deps
Public package runtime imports have declared dependencies.
check:ts-imports
check:entry-graphs
Entry point graphs are within budget.
check:install-lock:coding-agent
packages/coding-agent/install-lock is up to date.
check:browser-smoke
```

根脚本中的 `tsc --noEmit`、examples 的 `tsc --noEmit` 同样执行成功（无输出）。首次 check 格式化本次代码，后续新增测试格式化 1 文件；最终完整 check 无修改、无诊断，随后 V1 再跑 18/18。

## 4. 文件清单与保护范围

本轮交付 **5 个文件**：

1. 新增 `packages/coding-agent/src/extensions/harness/downstream/ask-user.ts`。
2. 修改 `packages/coding-agent/src/extensions/harness/downstream/index.ts`：注册问询、等待态接线、只对问询豁免执行闸门。
3. 新增 `packages/coding-agent/test/harness-ask-user.test.ts`。
4. 修改 `packages/coding-agent/test/harness-extension.test.ts`：工具库存由骨架期空集合更新为精确问询工具集合，保留加载开关与事件顺序断言。
5. 新增 `docs/downstream/b13-implementation-report.md`（本报告）。

没有新增依赖，没有 package/lock 配置变更。dist 是实际生成产物，不作为新增源码或 ledger 项列入；既有未提交修改保留。

在运行检查前为九冻结文件、ledger 和状态板做 SHA-256 快照，检查后对比 **11/11 一致**（九冻结文件 **9/9 一致**）。本会话未编辑任何 guard 脚本；未修改冻结文件、ledger、guard、状态板；未 commit/push。未处理任何本地凭据内容或文件。未开始 B-14 或后续票，未执行 ledger/guard 治理收口。

## 5. 边界、风险与资源

- **跨平台待补**：仅 Windows 实测，Linux/macOS 未运行。
- **未做人工 TUI/真实 LLM**：票面四路径已以自动化契约及真实工具分派验证；未声称实际键盘 Esc/倒计时显示、真实供应商或 RPC 子进程端到端操作通过。若追加人工体验验证，最小资源为交互终端及合规 provider 配置；自动化验收不需要这些资源。
- RPC 采用票面允许的明确降级，因此 RPC 客户端不能通过本工具答复，需在 TUI 处理；未宣称实现 RPC 对话桥。
- confirm 原生 boolean 不能区分拒绝与取消，两者统一不授权。超时/取消后的迟到 UI 结果不会修改已返回结果；计时器与父 abort 监听器在 finally 清理。
- 同意只提供答复，不完成 B-14 技能处理或 B-15 有限续跑。跨 session 生命周期的更完整恢复与治理属于后续票，未扩展本票范围。
- 当前没有已知 B-13 票面阻断；仍需独立复核与后续治理登记，不能据此宣称全项目或里程碑验收完成。
