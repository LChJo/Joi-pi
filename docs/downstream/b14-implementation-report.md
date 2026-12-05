# B-14 实施报告：依赖阻断，未开工

日期：2026-12-03；工作根 `I:/AI/Joi-pi`。范围：M2 B-14/B-15/B-16 同一装配工作项。本报告是开工门禁缺口登记，不是实施完成或验收报告。**B-14：BLOCKED（未实施），不标 DONE。跨平台待补。**

## 1. 前驱判定

票面 `docs/plan-b-tickets.md:507–519` 要求 B-12、B-13。本工作项另明确要求 B-13 最终独立验收 ACCEPT 且收口状态及证据齐备，才允许三票生产实现。

| 前置条件 | 当前核对结果 | 证据 |
|---|---|---|
| B-12 binding | 已有 DONE 登记（任务治理口径） | `plan-b-status.md`、`b12-implementation-report.md` |
| B-13 G1 v4 授权 | 已解除 | `b13-closure-report.md`、`b03-harness-test-exception-v4.md`、最新独立复核 |
| B-13 G2 结构性登记 | 已接受 | 旧 385 条可重建；不将其称为整文件字节级纯追加 |
| B-13 G3 联合测试 | 已有 18/18、exit 0 的补跑证据 | `.artifacts/b13-rerun/`；固定真实 L3 commit `a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23` |
| B-13 最新完整 check | **未通过，exit 1（历史实际执行）** | `.artifacts/b13-closure/check.log`、`check.exit.txt`、`check.json` |
| B-13 最终独立验收 | **REVISE，非 ACCEPT** | `.artifacts/b13-closure-review/review.md`；保存结果 `work_result:partner_run:action_51e6ad0c-c891-4f73-a202-8d6299dc98a4:COMPLETED` |
| B-13 收口状态 | **IN_REVIEW** | `plan-b-status.md`、`gap-register-2026-12-03.md`、`b13-closure-report.md` |

已读取最新保存结果正文。外层结果 verification PASSED 表示该独立复核报告通过结果验证，不表示 B-13 获得 ACCEPT。未发现新的正式放行证据。

### 唯一已确定的 B-13 剩余阻断 C1

2026-12-03 09:33:26.455Z 至 09:33:28.431Z 的 `npm run check` 记录 status=1、signal=null。Biome 把 `.artifacts/b13-review-2/biome.json` 当配置读取，拒绝 `command`、`args`、`startedAt`、`exit`、`signal` 五个字段；后续八阶段未执行。此次只读核对确认该历史证据仍在原路径，144 bytes，SHA-256 `f9e78f872e15530ad298906dbb5b19aee848c4965a4a8debe3bf488e046d430e`。其内部 exit=0 是历史局部命令记录，不能覆盖最新完整 check exit=1。本次未复跑 check，因此不声称获得新的失败或成功执行结果。

这不是已证实的 B-13 功能错误，也不需要再次批准 G1/G2 或重放 G3。REQ-CON-A0-OFFLINE-BUILD 和 REQ-CON-WIN-BASELINE 不容许以历史通过记录替代当前收口缺少的完整检查。

## 2. B-14 验收缺口（全部未实施、未执行新测试）

| 票面验收 | 待取得的实际证据 |
|---|---|
| 主链路 catalog→select→read→注入 | 沿 B-11 client 和 B-12 binding 使用固定真实 L3 隔离服务；选择回执与读取正文区分，正文及附件 hash 与模型上下文关联 |
| 无正文禁止进入受控执行 | 缺正文、错误 hash、陈旧 revision 的拒绝断言；不得把 receipt 当执行许可 |
| catalog 变更、空根、冲突 | 真实 L3 隔离用例；无有效目录或冲突时安全停止，不写真实数据根 |
| 歧义及问询取消 | 沿 B-13 确认语义，拒绝取消及未授权，不把模型选择或默认选项当用户同意 |
| 显式兜底和重复注入 | `/harness-skill <id>` 与原生 skill 的显式映射；每轮重判、有效版本复用、stage 切换保留旧 batch、归档正文恢复及不重复注入断言 |

B-05 的事件 PoC（`decisions/B-05.md`）和 B-06 的 UI PoC（`decisions/B-06.md`）是后续约束，不是 B-14 生产功能通过证据。未启动测试夹具、未调用真实或模拟 provider、未创建失败测试或实现模块。前置门禁阻断时不启动 TDD 迭代；解除后按每个行为先失败测试、后最小实现、顺序验证。不得以 PoC 桩替代真实 L3 生产契约。

## 3. 改动与验证边界

- 本工作项仅新增三份票级缺口报告：`docs/downstream/b14-implementation-report.md`、`b15-implementation-report.md`、`b16-implementation-report.md`（后两项同目录），以及忽略目录 `.artifacts/m2-b14-b16-dependency-gate/` 内的指纹核验记录。交付指纹见该目录 `reports.sha256`。
- 生产源码、生产/测试配置、测试文件新增或修改均为 0；没有装配候选、diff 或待批准生产字节。未修改现行 `packages/coding-agent/src/extensions/harness/downstream/index.ts`，开工实测 7329B，SHA-256 `4dee137f67eecb67d992c4400ed3cd7f81cc0b54e19d0d05337952cd178ef7c8`；两 v4 测试文件实际 6492B/3426B 与授权指纹一致。九冻结文件开工哈希 9/9 匹配。共享 ledger、gap、状态板、guard、package 和 lock 不改。
- 本轮真实命令仅用于读取/核验：`sha256sum` 指定受保护路径、`wc -c` 四个指定输入，成功；后者及九冻结核验命令输出 EXIT=0。`git check-ignore .artifacts/m2-b14-b16-dependency-gate/protected-before.sha256` exit 0；核验命令、前后指纹断言记录见该忽略目录。
- 本轮 B-14 新功能测试执行 0，未执行 build、完整 check、双 guard、pack/install/start。B-13 上次双 guard 409/409 exit 0/0、unknown/forbidden=0 是前驱证据，不是本轮实测。三份新报告尚未统一登记，当前全树 guard 数值未测，不声称门禁已归零；后续须按真实库存登记报告及其他独立泳道交付，禁止 ledger 自授权。
- 未访问或处理真实用户目录、数据、凭据，未清理其他会话目录、未移动冲突历史证据，未 commit/push。回滚范围仅本票新报告；共同证据目录由本工作项统一管理，无生产回滚事项。

## 4. 恢复开工的条件

1. 由 B-13 治理负责人取得对 C1 冲突精确路径处置的明确授权，保留原始字节与证据索引，另名保存而不放宽 Biome 或任何 check 阶段。本工作项没有该处置权限，不执行。
2. 在生产树原样实际运行完整 `npm run check`，exit 0，保留全部九阶段日志、退出码；核对授权、冻结路径及交付指纹无漂移。若另有新失败也须如实处理。
3. 完成 B-13 最终独立增量复核，取得明确 ACCEPT 并补齐收口状态/证据；不把单次检查成功或历史证据等同验收放行。
4. 之后才启动 B-14→B-15→B-16 同一 owner 的实现与逐票测试。若共用入口需要变更，只在独立忽略目录形成精确候选 diff、完整文件与 bytes/SHA-256/ticket/type，另待授权；不直接改冻结绑定或校验器。统一整合层完成全树 guard、离线构建、完整 check 和实际安装启动，按票判定，不提前宣布 M2 通过。

当前结论：仅交付依赖缺口，B-14 无生产增量。B-15、B-16 同工作项暂停，见各票独立报告。Windows 为项目已批准实测基准，**跨平台待补**。
