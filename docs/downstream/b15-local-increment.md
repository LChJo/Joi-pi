# B-15 本地增量：默认拒绝执行闸门与有限预算

日期：2026-12-03。真实 Pi v1.7.0 薄 fork，基线 `fb0fe823539f6d04850f6e34748c01f01f212e1f`；Windows / Node v24.22.3。

**结论：IN_REVIEW。** 本票独立私有逻辑已按 TDD 落地并通过本地真实测试；未宣称票级 DONE、完整 M2 或独立复核 ACCEPT。正式装配、完整 `test:harness` 与 M2 联测待后续批准/前置。**跨平台待补。** 旧阻塞报告 `docs/downstream/b15-implementation-report.md` 字节原样保留（5199 B，SHA-256 `0797305187b9db6f274bd969c5f023213490f21c0f7182b388ddde8b9dbdce2a`），本文件是新增交付，不改写历史判词。

## 1. 前置与范围

冻结票面 `docs/plan-b-tickets.md:521–532` 的直接前置仅 B-12；状态板 `plan-b-status.md:18` 登记 B-12 DONE。据此本 Work 推进独立私有逻辑。B-14 正文注入与 B-13 最终收口仍未完成：本增量不实现 B-14 工具、不伪造正文 receipt、不宣称完整技能闭环。B-05 决策（`docs/downstream/decisions/B-05.md` §5）的装配约束被遵循：预算覆盖 `turn_end` 与 `agent_before_settle` 两个边界、后写覆盖先写、input 短路在前、被 block 调用不依赖 `tool_result`、每 run 授权上限建议 ≤3。

允许新增面仅 `packages/coding-agent/src/extensions/harness/b15-gate/`（私有嵌套源码包，与 sibling b21/b25/b33 同模式）、`scripts/downstream/b15-verify.mjs` 与本报告。共享入口 `downstream/index.ts`、九冻结文件、v1–v4 绑定测试、guard、ledger、package/lock、其他泳道源码与历史报告均未修改（§5 实测 45/45 一致）。

## 2. 实现（真实接缝，非桩状态机）

模块复用真实 B-12 `BindingMachine`/`Binding`/`executionBlock`（`../downstream/binding.ts`）与真实 B-13 `AskUserResult`（`../downstream/ask-user.ts`），事件类型取自 `core/extensions/types.ts`。

| 文件 | 职责 |
|---|---|
| `authorization.ts` | `ExecutionGrant`/`Authorization`（absent/granted/cancelled 标签联合）；`grantFromAnswer` 仅从 `answered` 且 `answer === true` 的 confirm 派生授权并绑定当前 binding 的 taskId/worktreeId/requestId；`parseGrant` 校验持久化信任边界；`grantCovers` 逐字段比对；`executionReason` 复用 B-12 `executionBlock` 后追加冻结选择归档（batchId/archiveHash 非空）与授权覆盖检查，返回修复提示或 undefined |
| `budget.ts` | `ContinuationBudget`：默认 3、仅接受 0..3 整数（B-05 实测干净停止上限），非法配置抛错；两边界共享计数；耗尽或异常态将 `continue:true` 覆盖为 false；`resetRun` 按 run 清零 |
| `reentry.ts` | `ReentryGuard`：吞掉 extension 对当前窗口（preflight+run）内已 admit prompt 的重复提交；interactive/rpc 输入永不拦截；settle 清窗，残留窗口不会阻塞真实用户（B-05 §5.3 的产品化改进） |
| `index.ts` | `ExecutionGate` 组合上述三者：`authorize/cancel/reset/toolCall/boundary/input/settled`；`registerExecutionGate(pi, machine, limit?)` 注册 input/tool_call/turn_end/agent_before_settle/agent_settled 五个 handler，返回 gate 句柄。注册与 import 均无副作用 |

默认拒绝策略：除 `harness_ask_user`（任何状态可问、永不授权）外，工具调用需同时满足有效绑定、read/executing 阶段、非空冻结选择归档、覆盖当前绑定的显式授权。取消（`cancel` 或 aborted settle）撤回授权并强制停止续跑；异常 outcome（aborted/error）、无可运行上下文、待处理用户输入、waiting/failed/paused 阶段均强制 `continue:false`。用户输入优先：边界存在 pendingMessages 时续跑让位。覆盖 continue 时保留边界 entries 作审计轨迹（B-05 §5.7）。

**未接入声明：** 共享入口未调用 `registerExecutionGate`。因 B-14 未实现，真实 binding 的 batchId/archiveHash 为 null，本闸门在现树对受控执行一律 fail-closed 拒绝——这是预期安全态，不是缺陷。B-14 落地后须以真实 L3 receipt 填充归档字段并经状态机进入 read，B-13 答案经 `gate.authorize` 转为授权，方可放行。

## 3. TDD 与验证（真实执行）

先写测试、实现缺失时运行得 red（exit 1，4 个测试文件全部失败），再写最小实现得 green。原始日志在忽略目录 `.artifacts/b15-local/`。

| 命令 | 退出码 | 结果 | 证据 |
|---|---:|---|---|
| `node --test packages/coding-agent/src/extensions/harness/b15-gate/*.test.mjs`（实现前） | 1 | red：4 文件失败 | `tests-red.txt` |
| `node scripts/downstream/b15-verify.mjs verify 1` | 0 | tests 21/21、biome、tsc 均 0 | `tests-1.*`、`biome-1.*`、`tsc-1.*` |
| `node scripts/downstream/b15-verify.mjs verify 2`（含 README 的最终态） | 0 | tests 21 pass / 0 fail / 0 skip；biome Checked 4 files, No fixes applied；tsc 无错误 | `tests-2.*`、`biome-2.*`、`tsc-2.*` |
| `node scripts/downstream/b15-verify.mjs finish` | 0 | 受保护 45/45 一致；候选 `git apply --check` exit 0 | `integrity.json`、`candidate-apply-check.*`、`fingerprints.json` |

目标类型检查沿用生产 tsconfig 与 workspace 映射，仅选中新入口（`.artifacts/b15-candidate/tsconfig-b15-2.json`）；Biome 以 `--error-on-warnings` 检查模块目录。测试仅用合成 binding/answer/boundary 状态与 OS 临时目录下的普通标记文件；无宿主、L3 服务、provider、网络或真实命令调用。

### 验收对照

| 任务验收项 | 覆盖测试（文件） |
|---|---|
| 拒绝未授权 | authorization「denies absent, cancelled and foreign authorization」；index「controlled tools stay blocked without authorization」「blocked controlled write never reaches its marker file」 |
| 预算耗尽停止 | budget「grants are counted across both boundaries and the exhausted budget overrides」「zero budget stops the first continuation」；index「full run grants at most the budget … then stops」（3 授权 + 2 覆盖，两边界共享） |
| 取消 | authorization「cancelled」；budget「cancelled authorization … stop continuation」；index「aborted settle withdraws authorization」、marker 文件取消后不存在 |
| 乱序/重入 | authorization「out-of-order phase」；reentry 三例；index「extension reentry … swallowed」、early-phase 工具被 block |
| 未知状态 fail-closed | authorization「parseGrant … rejects malformed grants」「missing archive evidence」（null/空串归档）；budget 非法配置抛错、aborted/error/canContinue=false 强制 false |
| 用户输入优先 | budget「pending user input always stop continuation」；index「user input yields continuation」；reentry interactive/rpc 永不拦截 |

## 4. 复现

```text
cd I:\AI\Joi-pi
node --test packages/coding-agent/src/extensions/harness/b15-gate/authorization.test.mjs packages/coding-agent/src/extensions/harness/b15-gate/budget.test.mjs packages/coding-agent/src/extensions/harness/b15-gate/reentry.test.mjs packages/coding-agent/src/extensions/harness/b15-gate/index.test.mjs
node scripts/downstream/b15-verify.mjs verify <新的数字 attempt>
```

`start`/`finish` 各仅可运行一次（证据目录与候选目录以 `wx` 独占创建）；本轮已执行，复跑 verify 即可重取测试/lint/类型证据。需 Node 24.12–24.x；不需要真实凭据、L3 副本或交互终端。

## 5. 变更清单与完整性

新增 12 个受版本控制文件（本 Work 未修改任何既存文件）：

- `packages/coding-agent/src/extensions/harness/b15-gate/`：`package.json`、`README.md`、`authorization.ts`、`authorization.test.mjs`、`budget.ts`、`budget.test.mjs`、`reentry.ts`、`reentry.test.mjs`、`index.ts`、`index.test.mjs`（10）。
- `scripts/downstream/b15-verify.mjs`（1）。
- `docs/downstream/b15-local-increment.md`（本文件，1）。

关键指纹（`fingerprints.json`）：`index.ts` 3530 B `17eb557e53bfb363ddef410da9b515c28c849f29ef55bd22c56345967c53ac6f`；`authorization.ts` 3187 B `27745b240ad5e94eb9080a713525b3a0353bf05f63a380e778ecd697e7612cf3`；`budget.ts` 1801 B `a903645df2042c3729441f1823cfcbe47fbe27ccdf994c3464ebe76c1aef65af`；`reentry.ts` 821 B `1d87f712f8579812c7131b39751a7a78b25a30394ae8de87cfe9cf9e65961fa2`；`b15-verify.mjs` 7572 B `31f3ea96d1b40fddc9c13aa3d169df83bcb3423a9d61d27fbd9c6aa4e4d91736`。

受保护路径开工/收工指纹 **45/45 一致，changed 0**（`integrity.json`）：含九冻结文件、共享 `downstream/index.ts`（7329 B `4dee137f67eecb67d992c4400ed3cd7f81cc0b54e19d0d05337952cd178ef7c8`）、`binding.ts`/`ask-user.ts`、两份 v4 测试、guard 三件、ledger、状态板、缺口登记、package/lock、build 脚本、biome/tsconfig、B-05/B-07 决策、b13 收口报告、v1–v4 例外文档及 b14/b15/b16/b21/b23/b25/b33 历史报告。`git status --short` 前后一致（下游目录整体仍为未跟踪，本 Work 新增文件位于其中）；既存 `M package.json` 等为前驱泳道改动，本 Work 未触碰。

## 6. 装配候选（未应用）

`.artifacts/b15-candidate/index.patch`（1805 B，SHA-256 `066a84f5802f33b2b86119e49d09d4dc688e923c63da8150bb3a29582d2caca1`）是对共享入口的精确三行预案：import `registerExecutionGate`、machine 创建后注册 gate、ask_user execute 中 `gate.authorize(result)`。`git apply --check` exit 0，**未应用**；`candidate.json` 记录 base/candidate/patch 指纹与 `applied:false`。该候选仅为骨架：lifecycle reset、abort 取消的显式装配与 B-14 归档填充仍待正式装配票批准；候选本身不弱化 B-12 既有 tool_call 闸门（两者并存，更严者生效）。

## 7. 未决项与边界

- **正式验收待后续：** 完整 `npm run check`、`build:offline`、双 guard、ledger 登记、完整 `test:harness`、M2 联测与安装启动留待统一整合轮。现树完整 check 仍被既有 B-13 C1 历史证据文件名冲突（`.artifacts/b13-review-2/biome.json`）阻断，属前驱收口事项，本 Work 未重跑、未处置、不以历史 exit 0 冒充本轮成功。
- **B-14 接口缺失：** 本增量不实现正文注入；现树受控执行 fail-closed。不以合成状态冒充 B-14 完成。
- **跨平台待补：** 仅 Windows 实测；Linux/macOS 与三平台 CI 证据延后，不据此放宽 build/check/guard/安装启动门槛。
- 本模块不授予新执行权限、不注册工具、不自行执行文件/命令/网络动作、不自动批准用户授权请求；未读取/打印/哈希/移动本地凭据或真实用户数据；未联网、未 commit/push/发布、未终止服务或清理其他目录。
- 回滚：删除新增模块目录、脚本与本报告即可；无持久数据、无共享入口改动、无依赖变更。
