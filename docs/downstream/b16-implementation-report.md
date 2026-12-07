# B-16 实施报告：依赖阻断，未开工

日期：2026-12-03；工作根 `I:/AI/Joi-pi`。**B-16：BLOCKED（未实施），不标 DONE。跨平台待补。** 本报告只登记 TUI 状态视图与命令的依赖缺口，不交付新 widget 或命令。

## 1. 开工条件未满足

票面 `docs/plan-b-tickets.md:534–545` 的直接前置是 B-12，已有 DONE 登记（任务治理口径）。本工作项要求 B-14、B-15、B-16 由同一 owner 做状态/事件与 `downstream/index.ts` 共用装配，并将 B-13 最终独立 ACCEPT、收口状态及证据齐备作为开工硬门禁。本票不擅自提前实施独立 TUI 或改写冻结票面依赖。

最新 B-13 独立判词仍为 REVISE，收口状态仍为 IN_REVIEW。G1/G2/G3 已解除；唯一已确定剩余 C1 是完整 `npm run check` exit 1、后续八阶段未执行。原因是历史证据 `.artifacts/b13-review-2/biome.json` 被当作配置识别，其五个字段不在 Biome 配置 schema。本轮只读确认文件仍在原路径；未复跑 check，不宣称获得新错误或新的成功证据。

核对来源：`.artifacts/b13-closure-review/review.md`、最新保存结果 `work_result:partner_run:action_51e6ad0c-c891-4f73-a202-8d6299dc98a4:COMPLETED`、`.artifacts/b13-closure/check.log`/`check.exit.txt`/`check.json`、`b13-closure-report.md`、`plan-b-status.md` 和 `gap-register-2026-12-03.md`。共同开工核验及指纹见 `b14-implementation-report.md` 第 1、3 节。B-14、B-15 本波次也未实施，不能以展示数据替代真实选中正文或执行状态。

## 2. 票面验收缺口（全部未实施、未验证）

| 验收项 | 待取得的本票证据 |
|---|---|
| 真实状态 widget/status | 真实 Pi InteractiveMode 中显示 binding、阶段、所选技能及原因、待核验/错误，status 关联 task/batch；来源是业务状态而非假回执 |
| 状态及操作命令 | `/harness status`、`/harness bind`、`/harness skill <id>`、`/harness fallback` 在交互模式可操作，复用共用状态与授权语义 |
| fallback 显式确认 | B-13 用户问询语义；取消/否定/无确认不能切换，不伪装任务已归档，不扩大权限；需真实 UI 路径的断言 |
| 暗/亮主题、窄终端 | 使用官方主题 token，无硬编码色；摘要不过宽，真实终端或组件矩阵分别留证，不将组件快照冒充完整交互验证 |
| 交互共存和导航 | 官方 transcript/editor 和被动摘要共存，详情仅在需要时临时打开；草稿与焦点恢复、命令或快捷键操作，终端日志/快照可追溯 |

`decisions/B-06.md` 的最终 go 附装配约束：被动常驻摘要、有限详情、使用官方草稿/焦点恢复，不复制 InteractiveMode/renderer，不暗藏第二 runtime。其历史真实 ConPTY 证据和组件回归是可行性输入，不是 B-16 生产 widget 或命令验收。`plan-b-status.md` 记录 B-06 独立复核 ACCEPT（10/10 屏幕匹配、源码 7/7），驱动退出码缺独立外层记录；不据此提升历史判词。暗亮/宽窄组件历史测试不等于完整真实 PTY 矩阵。本次未启动 UI、未产生新快照、未创建失败测试或生产实现。

待前驱放行后按 TDD 逐行为实现和验证，使用真实 widgets 及官方公开 UI 接缝，不以桩 TUI 替代生产。需交互测试时先执行仓库交互测试规程，限定自身隔离根，不访问真实用户配置、凭据。复杂关系图留 Web，不扩大本票功能范围。

## 3. 交付、验证与回滚

- 本票新增文件仅 `docs/downstream/b16-implementation-report.md`；生产代码、测试、配置改动 0；没有集成注册候选、diff、模块或新命令。报告 SHA-256 见 `.artifacts/m2-b14-b16-dependency-gate/reports.sha256`，共用受保护路径核验见 `protected-before.sha256` 与同目录命令记录。
- 本轮实际只读 `sha256sum`/`wc -c`/`git check-ignore` 成功（详见 B-14 第 3 节）。本票新测试执行 0，无 red/green 结果；未执行 interactive/PTY、build、完整 check、双 guard、安装启动。B-06 及 B-13 历史结果不算 B-16 新通过数。
- `packages/coding-agent/src/extensions/harness/downstream/index.ts` 开工实测 7329B、SHA-256 `4dee137f67eecb67d992c4400ed3cd7f81cc0b54e19d0d05337952cd178ef7c8`；该绑定未修改。两 v4 测试、九冻结文件、共享 ledger/状态板/缺口/guard/package/lock 均保留。三份新报告待统一登记；未重测全树 guard，既有 409/409 exit 0/0 仅限前驱记录，不声明当前归零或编造缺口计数。
- 未修改其他泳道成果、未处理真实用户数据或凭据、未移动冲突证据、未 commit/push。无源代码或 UI 资源需要回滚，本票回滚仅涉及新报告。

## 4. 恢复条件

先由 B-13 治理负责人另获精确授权，保留历史证据字节和索引并处置 C1 文件名冲突；原样实际完成生产树完整 check（exit 0），取得最终独立 ACCEPT，收口状态与证据齐备。不得重新要求已完成的 G1/G2/G3。随后按本工作项 B-14→B-15→B-16 顺序实施，若共用入口不可避免须变更，只形成精确集成候选文件及 diff、bytes/SHA-256/ticket/type 待批准，不修改现行字节或策略。后续统一整合验证全量 check、离线 build、guard、真实安装/启动及 B-17 闭环，不把未装配的功能标为 DONE。

当前仅交付依赖缺口，B-16 无生产增量、未开工。Windows 为项目实测基准，**跨平台待补**。
