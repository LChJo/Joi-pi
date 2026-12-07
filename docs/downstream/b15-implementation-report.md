# B-15 实施报告：依赖阻断，未开工

日期：2026-12-03；工作根 `I:/AI/Joi-pi`。**B-15：BLOCKED（未实施），不标 DONE。跨平台待补。** 本报告只登记执行闸门及有限续跑的依赖缺口，不交付生产功能。

## 1. 开工条件未满足

票面 `docs/plan-b-tickets.md:521–532` 的直接前置是 B-12，状态板已有 B-12 DONE 登记（任务治理口径）。但本工作项明确将 B-14、B-15、B-16 视为同一 owner 的共享装配实施波次，且要求 B-13 最终独立验收 ACCEPT、收口证据及状态齐备后才开工。本票不单独绕开该门禁，也不将 B-14 擅自改写成冻结票面的直接依赖。

当前 B-13 最新独立结论仍为 **REVISE**；`plan-b-status.md` 仍为 IN_REVIEW；G1/G2/G3 已解除，但 C1 最新完整 `npm run check` exit 1 尚未补证。历史证据文件 `.artifacts/b13-review-2/biome.json` 仍在原处，Biome 拒绝五个未知配置键，后续八阶段未执行。依据：

- `.artifacts/b13-closure-review/review.md`、最新保存结果 `work_result:partner_run:action_51e6ad0c-c891-4f73-a202-8d6299dc98a4:COMPLETED`。
- `.artifacts/b13-closure/check.log`、`check.exit.txt`（1）、`check.json`（status=1）；`b13-closure-report.md`（IN_REVIEW）。
- `b14-implementation-report.md` 第 1 节记录本波次原始证据核对和 C1 确切文件指纹。

上述是已发生的前驱收口失败，不是本票测试失败；未重跑检查，不以历史 exit 0 替代本次缺失的成功证据。B-14 也尚未实施，本票不能声称已具备可关联的正文与执行许可。

## 2. 待完成验收（全部未实施、未验证）

| 验收内容 | 后续应验证的行为 |
|---|---|
| 执行前闸门 | 仅正常本地编码/知识维护，绑定有效、正文已读、具有明确权限才允许受控工具调用；无绑定、无正文、取消/未授权一律拒绝并提供修复提示。选择回执不等于执行许可 |
| 有限预算 | `turn_end` 与 `agent_before_settle` 均受有限且共享的续跑预算约束；预算耗尽停止，不扩大权限，不绕过用户确认；轨迹包含计数上限 |
| 非重入及乱序 | 新用户输入与续跑互斥；不可在 input hook 递归调用同一 prompt；异常顺序拒绝并有可核对轨迹 |
| 共用装配 | B-12 状态、B-13 问询、B-14 正文与 B-16 状态视图使用一致的有效业务状态；在真实 Pi 扩展事件链校验拦截及修复反馈 |

`decisions/B-05.md` 已给出历史 PoC 约束：预算守卫必须覆盖两个边界，后写可覆盖先写；input 的重入守卫须先于重入源；被 block 的调用不保证有 `tool_result`；建议每 run 续跑预算不超过 3（非最终产品配置）。这些约束及历史 9/9 PoC 不能冒充 B-15 的产品验收。本票未定义新的产品预算参数、未建立新工具或自主攻防流程。

待门禁解除后按 TDD 先失败测试后最小实现，依 B-05 实测约束验证。真实固定 L3 隔离夹具用于生产契约；模拟 provider 仅限票面许可。仅顺序运行本 Work 的用例，补齐拒绝未授权、预算耗尽、乱序和重入断言；`npm run test:harness` 相关用例及真实事件轨迹仍未取得本票新结果。

## 3. 交付、验证与回滚

- 本票新增文件仅 `docs/downstream/b15-implementation-report.md`。源码、测试、配置改动 0；无集成候选、生产 diff、预算或权限变更。三票共同指纹及受保护路径核验见 `.artifacts/m2-b14-b16-dependency-gate/protected-before.sha256`、`reports.sha256` 及同目录命令记录。
- 真实执行的只读核验：`sha256sum`、`wc -c`、`git check-ignore`（成功；共同证据见 B-14 第 3 节）。本票新功能测试执行 0，无 red/green 结果，不将前驱联合 18/18 或 B-05 PoC 计入本票通过数。未执行 `npm run test:harness`、build、完整 check、guard、安装启动。
- 共用 `downstream/index.ts` 既存 7329B/hash `4dee137f67eecb67d992c4400ed3cd7f81cc0b54e19d0d05337952cd178ef7c8`，开工实际一致，未改。两 v4 测试、九冻结文件、共享 ledger、状态板、缺口、guard、package/lock 保留。无新增授权，三报告待整合登记；前驱双 guard 409/409 exit 0/0 仅是既有证据，未测当前全树 guard，不宣称当前归零。
- 未处理本地凭据、真实用户数据及其他工作项产物，未移动历史证据、未 commit/push。回滚仅涉及本票报告，无源代码或数据迁移回滚。

## 4. 恢复条件

先由 B-13 治理负责人另获精确授权处置 C1 文件名冲突，保留历史原始字节和索引；生产树原样完整 check exit 0，独立增量复核 ACCEPT，收口证据与状态齐备。G1、G2、G3 已解决，无须重复授权或测试。之后按本 Work 约定顺序在 B-14 阶段基础上实施本票，若必需共用入口变更则仅形成忽略目录内精确候选，待另行审核授权，不直接修改既存绑定。全树构建/check/guard、实际安装启动待统一整合，不降低验收门槛。

当前仅交付依赖缺口，B-15 无生产增量、未开工。Windows 为项目实测基准，**跨平台待补**。
