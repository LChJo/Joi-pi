# B-12 实施报告

日期：2026-12-03。真实 Pi v1.7.0 薄 fork，基线 `fb0fe823539f6d04850f6e34748c01f01f212e1f`；Windows / Node v24.22.3。

## 结论和前置

已实现 B-12 的版本化绑定、串行状态机及真实 Pi input/lifecycle/tool_call 接入，并通过真实隔离 L3、JSONL 持久化和模型上下文排除断言。**这是实施层结果，不宣称票级 DONE、独立复核 ACCEPT 或整个项目完成。跨平台待补。**

权威规格：`docs/plan-b-tickets.md:481–492`。前置核对：B-10 `docs/downstream/b10-evidence/v3-exception/closure-report.md` 记载 DONE、双 guard 0/0、372/372；真实注册入口与 bundle 接缝存在，本轮既有契约 4/4 及构建内联检查通过。B-11 实现和报告存在，本轮实际使用其 `L3Client`，经固定真实 HarnessL3 副本 `.artifacts/b04/dist/source/bin/harnessl3.mjs` 成功调用服务；未替换或改写 B-11。

## 逐项要求 → 实现 → 验证

下文 `downstream/` 为 `packages/coding-agent/src/extensions/harness/downstream/`。

| 票面条目 | 实现位置与行为 | 命令、退出码及结果 |
|---|---|---|
| schemaVersion / piSessionId / branchLeafId / worktreeId / taskId / batchId / archiveHash / stateVersion / requestId | `binding.ts:Binding/parseBinding`；版本 1，文件边界校验；创建时记录当前分支锚点与 L3 resolved worktree/task，恢复后递增 stateVersion | B-12 测试退出 0；版本、字段、非法值断言；真实创建与重启复用 |
| 未绑定→目录→选择归档→正文→执行→待同步→结束，等待/失败/暂停 | `binding.ts:phases/transitions/BindingMachine`；十态；正常链按规格，异常态需先退回 unbound 再重新对账；结束仅允许回到 unbound | B-12 测试退出 0；100 个状态对覆盖合法/非法迁移；串行顺序 1/2/3，中间拒绝不毒化队列 |
| 扩展串行队列 | `index.ts:installHarness` 每个实例独立 machine；input、tool_call、生命周期均排队 | 队列测试及真实 hook 契约退出 0；无递归 prompt、无 continue:true |
| 解析 worktree，恢复/创建 task，复用有效绑定 | `index.ts` input 调 B-11 client，CLI 以 cwd 解析 worktree；首次 task start；同活动绑定直接复用；重启读当前分支 custom entry，request status completed 后 handoff 并比对 worktree | 真实 L3 集成退出 0；同会话二次输入不追加绑定，暂停后重新对账，重启后再对账，task list 始终只有 1 task |
| L3 回执真源，Pi 上下文真源 | 创建仅接受 L3 task-entry；Pi 不直接读写 L3 SQLite；重启不凭 Pi 状态自行升级为执行态 | 真服务 start/status/handoff；恢复只回 catalog；未决/坏绑定两轮输入均不创建新 intent/task |
| 生命周期钩子 | `index.ts` 注册 session_start、session_before_switch/fork/compact/tree、shutdown；前置钩子暂停队列内状态；下次 input 重新按当前分支检查，不擅自迁移父 task | 集成实际 emit session_before_switch 后重新输入，对账成功；共用 pause 机制的其他三个钩子已接入，完整 fork/compaction/tree 导航恢复场景归 B-19，未冒充已跑完整矩阵 |
| entry 写入 JSONL，不进 LLM | `pi.appendEntry("harness.binding", binding)`，不用 sendMessage 注入；起始 intent 为单独 `harness.request` custom entry | 磁盘 SessionManager.create/open，真实 JSONL 含 customType；buildSessionContext().messages 导出不含 harness.binding（创建及重启均断言）；退出 0 |
| 无绑定执行拒绝并提示修复 | `binding.ts:executionBlock` + `index.ts:tool_call`；无绑定或非 read/executing 一律 block；错误给出配置及 catalog/select/read 修复提示 | 每态有/无绑定闸门断言；真实 AgentSession + faux provider 请求 write，返回 Harness execution blocked，目标文件不存在；退出 0 |
| 契约、构建、类型检查 | 新测试 + 原 Harness 契约；根 build:offline/check 不变 | 分别 5/5、4/4、exit 0、exit 0 |

当前 batchId/archiveHash 在 catalog 阶段为 null，这是「尚未产生选择归档」而非伪造的空哈希；B-14 才负责选择和正文加载，B-15 负责完整权限/预算闸门。本票不注册这些未实现的工具，也不假装 catalog 已等于 read。绑定 entry 的 branchLeafId 是创建锚点，恢复查找使用 Pi 当前分支，不依赖全会话最后一条记录。

## 安装后配置与复现

不新增依赖、不改 root scripts/workspace/lock；沿用 B-10/B-11 的嵌套源码包模式。默认内置扩展仍由既有注册行装配，支持既有 `-builtin:harness` 关闭方式。

生产启动前提供三个环境变量（均为绝对路径）：

- `HARNESS_PI_NODE`：独立 Node 24.12–24.x 可执行文件。
- `HARNESS_PI_CLI`：固定、已安装构建的 L3 `bin/harnessl3.mjs`。
- `HARNESS_PI_DATA_ROOT`：明确选择的 L3 数据根，必须与 worktree 分离。

工作目录必须是已通过 L3 init 的 worktree；CLI 负责注册/服务发现/单写独占。默认进程只向 L3 传 OS 路径和 HOME/config/temp 根白名单及可选 HARNESS_SKILLS_ROOT，不传播 provider 环境凭据。生产默认配置不自动把数据指向测试副本，也不自动初始化用户仓库。未配置时仍允许模型说明问题，但阻断工具执行并提示修复。隔离集成用 `installHarness` 的显式 ClientOptions 接缝，不改进程全局环境。

从仓库根复跑：

```text
node --test packages/coding-agent/src/extensions/harness/downstream/binding.test.mjs
node --test packages/coding-agent/test/harness-extension.test.ts
npm run build:offline
npm run check
```

测试要求本机 Node 24.12–24.x、Git，以及 B-04 固定 L3 副本已安装构建。测试创建独立 Git worktree、独立 data root、HOME/USERPROFILE、APPDATA/LOCALAPPDATA、XDG config/cache/data 与 temp；只继承 OS 可执行路径必需项，服务在 finally 中停止，成功夹具删除。Pi 的模型步骤使用官方 faux provider，仅用于宿主事件/工具阻断契约；L3 服务与 CLI、JSONL session 均真实运行，未用 stub 代替。B-12 不需要真实 LLM/provider 或交互终端，不能据此宣称远端推理或 TUI 整体验收通过。

## 实际命令和产物

完整 stdout/stderr、命令及退出码保留在忽略目录 `.artifacts/b12/{red,tests,contract,build,check}.txt`。本地可用 `node .artifacts/b12-run.mjs tests|contract|build|check|compare` 重放；交付复现以以上标准命令为准。

| 命令 | 最终退出码 | 实测摘要 |
|---|---:|---|
| B-12 指定 node --test | 0 | 5 pass / 0 fail / 0 skip；8.2s，包含实际 L3 init/start/status/handoff/list/stop |
| 原 Harness 指定 node --test | 0 | 4 pass / 0 fail / 0 skip；注册、默认启用、关闭/重开、事件顺序 |
| npm run build:offline | 0 | 固定 catalog integrity 校验；所有 workspace 编译；Harness 内联；89 files / 9.7 MiB |
| npm run check | 0 | 2722 files / No fixes applied；全部 pinned/runtime deps、TS imports、entry graphs、install-lock、两个 noEmit 和 browser-smoke 阶段执行 |
| 本地保护文件比较 | 0 | PROTECTED_IDENTICAL 19；九冻结、ledger、状态板、三份 guard 实现/测试、B-11 四文件和 B-10 契约测试一致 |

固定 catalog SHA-256：`85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21`。

| 最终构建产物 | bytes | SHA-256 |
|---|---:|---|
| packages/coding-agent/dist/extensions/harness/downstream/index.js | 7020 | f6d2b6993254d9da61cc5ea66d4a0762f63bde7c06c8c93902020675401799eb |
| packages/coding-agent/dist/extensions/harness/downstream/binding.js | 2628 | 0a7b0e6a760b2d5425fcf02fe23ca3c1f046bffde471ee02e505b3ef18d69351 |
| packages/coding-agent/dist/bundle/chunks/chunk-RYO67A5Q.js | 2634682 | 453279831173e4a0984450aca00e7943fff9fffd51a14e7a937f1965aa3208b3 |

迭代事实：首次先写测试，运行退出 1（binding.ts 尚不存在）；实现后曾因夹具未独立 Git init 而被 L3 数据根隔离规则拒绝，已修正夹具；无效非 UUID request status 的多余探测返回 uncertain，已移除该非票面探测，不削弱真实重启对账断言。首次 check 报隐式 any，已加 Binding 类型。首次 build 因 src 内 TS 测试引入 test harness 超出 rootDir 退出 2；改用 B-11 同目录 .test.mjs 布局，清理本次失败 tsc 生成的 16 个 JS/declaration/map 文件，不改 tsconfig 或生产类型覆盖。最终全部测试/build/check 重新运行成功，check 无修复；日志中的前期失败不代表最终通过，也未隐藏为全程绿。

## 变更文件清单

交付共 **4 文件**：1 修改、3 新增。

1. 修改 `packages/coding-agent/src/extensions/harness/downstream/index.ts`。
2. 新增 `packages/coding-agent/src/extensions/harness/downstream/binding.ts`。
3. 新增 `packages/coding-agent/src/extensions/harness/downstream/binding.test.mjs`。
4. 新增 `docs/downstream/b12-implementation-report.md`。

忽略目录中的临时驱动、完整日志、构建输出不作为新增源码交付，也不要求治理将夹具或缓存登记为产品文件。

## 未决项、风险及边界声明

- **跨平台待补**：只有 Windows 证据，未运行 Linux/macOS 或跨平台 CI。
- 不执行本票 ledger/双 guard 收口，新增/修改路径尚需后续治理精确登记；未把 guard 未执行写成通过。独立复核、owner 签署待执行。
- 默认启用 Harness 将 fail-closed 阻断尚无 read 证据的所有工具。B-14/B-15 尚未实施，所以本票不是完整可执行技能闭环；恢复普通 Pi 使用既有显式关闭配置，不自动绕过闸门。
- 不确定 start 先落盘 intent，再调用 L3；若响应丢失，后续输入遇到 intent 停止，不分配第二 task。需要以保存的 requestId 查询真实 request status；自动收敛、完整持久调度和修复 UI 留给 B-18/B-19，不手改数据库、不盲目重试。
- 本票恢复仅 status completed + handoff/worktree 核验，保守恢复至 catalog，不恢复选择正文或执行授权。复杂 fork/switch/compaction/tree 隔离、历史 task 终态及冲突修复矩阵仍需 B-19，不宣称其已完成。
- 未重新 pack/安装发行包或交互 TUI 启动，本轮验证的是生产 bundle 构建和真实宿主/L3 接缝；整项目最终安装启动不能由本报告替代。
- **未修改九份冻结文件、patch ledger、任何 guard 脚本或状态板；未 commit/push；未改写 B-11；未开始 B-13 或后续票；未处理本地凭据文件。** 开工保护指纹在 `.artifacts/b12/before.json`，最终比较 19/19 一致。
