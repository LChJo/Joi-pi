# B-16 本地增量：TUI 状态摘要与显式确认交互

日期：2026-12-03；Windows / Node v24.22.3；真实 Pi v1.7.0 薄 fork，`git rev-parse HEAD` 实测 `fb0fe823539f6d04850f6e34748c01f01f212e1f`。

**结论：IN_REVIEW，跨平台待补。** 已交付可复用的私有 UI 与命令适配源码、22 项通过的局部测试以及两组真实 Pi CLI ConPTY 局部交互实测（最终各 16/16 屏幕及退出断言通过）。未接入默认 Harness 共享入口，不标票级 DONE，不宣称实际普通模式切换、真实 L3 业务链路或整体安装验收完成。旧阻塞报告 `b16-implementation-report.md`（5508 B，SHA-256 `e8bc3ca640dd9d13d2af63c2bda1fa7a14515dd1ca9dfc343912632d9b20764c`）保持原字节和历史判词。

## 1. 前置与隔离范围

- 冻结票面 `docs/plan-b-tickets.md:534–545`：B-16 直接前置仅 B-12；`plan-b-status.md:18` 登记 B-12 DONE。按本独立 Work 的明确范围开工，不改变此前联合实施 Work 的依赖判词。
- B-06 `decisions/B-06.md` 的 go 附装配约束：原生 `setWidget/setStatus`，被动常驻摘要，`custom` 临时详情，沿用官方 renderer/editor/focus。当前不复制二次 runtime，不实现复杂图。
- 真实 `downstream/binding.ts` 提供 `BindingMachine.phase/binding`、十态迁移和 `executionBlock`；当前绑定可能没有 batchId/archiveHash，技能、核验及错误详情尚需状态所有者提供。不得从 phase 或引用字段推断已归档、已应用、已核验或已授权。
- B-13/B-14 未最终收口。B-16 独立 UI 只使用现有 Pi 公共交互 API；不注册授权工具、不接入 B-13 答案授予链路、不接入 B-14 选择/正文或改变 B-15 闸门。B-15 的实际纯授权判定仅用于局部回归断言。
- 本轮**仅新增** `packages/coding-agent/src/extensions/harness/b16-ui/` 四个文件、本文及已忽略的 `.artifacts/b16-local/` 证据与脚本。没有改 package/lock、任何既存生产文件、正式 interactive-mode、九冻结、v1–v4、guard、ledger、状态板、历史报告。未生成或应用共享入口 patch。

## 2. 实现与后续装配契约

| 源文件 | 实际行为 |
|---|---|
| `b16-ui/view.ts` | `HarnessViewState` 复用实际 B-12 的 phase/binding，不定义第二套状态机。可选 selection、verification、issue 由所有者提供。无数据时显示 `unavailable`、`unknown`、`—`；无绑定时抑制残留技能及 verified 信息。常驻 7–8 行；task/batch 同时进入 footer，长字段按终端列宽截断。主题使用 `accent/muted/text/warning/error`，调用 Pi `truncateToWidth/wrapTextWithAnsi`，不硬编码颜色；外来文字去除控制及双向文本控制字符，单字段详情最多 1024 UTF-16 单元，前八个技能及额外数量。窄屏不得丢失“未应用”语义。 |
| `b16-ui/index.ts` | `registerHarnessUI(pi, readState)` 注册 `/harness` 子命令、参数补全、`session_start/session_shutdown` 及自有 `harness-b16` widget/status。返回 `refresh(ctx)`、`clear(ctx)`；两表面按同一已发布观察更新，状态所有者应在其串行操作完成后显式 refresh。不触及其他扩展的 UI，不读取或写入会话、模型上下文或 L3 存储。 |
| `b16-ui/view.test.mjs` | 实际 B-12 machine、官方主题对象和宽度函数；缺失/残留数据、取消/error、暗亮/宽窄、文本渲染、有限详情及可配置导航断言。 |
| `b16-ui/index.test.mjs` | 注册/命令适配、统一状态发布、清除、显式选择/拒绝/取消、无 UI、忙、并发、退出后的迟到答案及真实 B-12/B-15 拒绝判定不变。这里的宿主用于局部命令契约，不是完整 InteractiveMode；完整 CLI 局部交互另有 §4 证据。 |

命令定义：

- `/harness status`：刷新被动摘要；空闲时打开 `ctx.ui.custom` 详情（最多 6 行正文，原生可配置 `tui.select.up/down/confirm/cancel`），可滚至长原因、session/branch、task/batch、archive reference、错误。结束由 Pi 原生焦点/编辑器恢复路径负责。忙或已有确认待处理时只刷新，不打开详情。
- `/harness bind`：明确报告共享绑定接入尚不可用，不创建或修复 task，不宣称绑定成功。
- `/harness skill <id>`：明确报告技能接入尚不可用，不选择、读取或注入正文，不宣称已应用。
- `/harness fallback`：原生 `ctx.ui.select`，说明 **仅记录显示请求，模式和权限保持不变**。默认第一项 `Keep current mode`，Enter 仍保留当前模式；主动选择第二项 `Record ordinary Pi request` 才记录本会话内的显示请求。显示 `Ordinary Pi requested; not applied`，窄列降级为 `Not applied: Pi request`。60 秒原生 auto-dismiss、Esc、无 UI、异常、其他回答、忙及待处理消息均不记录新请求。会话开始/结束清除请求并 abort 在途确认；迟到选择不生效。确认前后均检查空闲与待处理消息，不接受并行确认。不返回具有授权含义的 B-13 confirm 结果；不修改 mode、binding、phase、batch/archive、permissions、工具或闸门，不将普通模式请求误作归档/执行同意。

未来正式接入须由共享 owner 提供连贯的业务观察：从同一 B-12 machine 读取 phase/binding，B-14 提供有对应 binding 的真实选择与理由，B-18 等提供实际核验结果；元数据在发布后按不可变观察处理。状态所有者在绑定、阶段、收口、错误、生命周期操作完成时 refresh，避免依赖不同扩展 handler 的未约定先后顺序。真正切换普通模式的产品语义与 B-13 问询/安全边界须后续确定与验收；本模块没有将未接入的风险路径开放，也没有执行权限升级接口。暂不新增快捷键，导航由 `/harness status` 和已有可配置选择键完成，不修改键绑定配置。

## 3. TDD 与目标验证

所有运行在 Windows。证据目录 `.artifacts/b16-local/`（`git check-ignore` exit 0）；`verify.mjs` 为局部隔离 runner，测试子进程只继承 OS 启动变量，另设仓库内独立 HOME/USERPROFILE/APPDATA/LOCALAPPDATA/XDG/temp/agent-dir，`PI_OFFLINE=1`，不继承 provider 环境。无真实工作区会话、真实 L3 数据、provider 或网络。

| 命令（repo root） | 退出码 | 结果及日志 |
|---|---:|---|
| `node .artifacts/b16-local/verify.mjs start` | 0 | `baseline.txt`、`ignore.txt`、`before.json`；九冻结与 v1 绑定匹配 |
| `node .artifacts/b16-local/verify.mjs tests red` | 1 | 首先写 `index.test.mjs/view.test.mjs`；两文件因实现缺失失败，`tests-red.*` |
| `node .artifacts/b16-local/verify.mjs tests green1` | 0 | 首次最小实现 20/20，`tests-green1.*` |
| `node .artifacts/b16-local/verify.mjs tests narrow-red` | 1 | 新增窄屏不丢免责声明断言，16 列失败，20 pass/1 fail；`tests-narrow-red.*` |
| `node .artifacts/b16-local/verify.mjs tests final1` | 0 | 修复窄屏字样并加原 B-15 取消授权断言后 21/21 |
| `node .artifacts/b16-local/verify.mjs tests snapshot-red` | 1 | 新增统一发布回归；machine 变化后 widget 在 footer 更新前显示新 phase，21 pass/1 fail，`tests-snapshot-red.*` |
| `node .artifacts/b16-local/verify.mjs tests final2` | 0 | 最终 **22 pass / 0 fail / 0 skip**，widget/status 同一观察，`tests-final2.txt/json` |
| `node .artifacts/b16-local/verify.mjs lint final2` | 0 | 目标 `biome check --error-on-warnings .../b16-ui`：2 TS files，No fixes applied，`biome-final2.*`（根规则不覆盖 mjs；两个 mjs 另格式化） |
| `node .artifacts/b16-local/verify.mjs types final2` | 0 | 继承 root tsconfig/paths、只选新入口及 d.ts，`tsconfig-b16-final2.json`、`types-final2.*`，零 TS 诊断 |

第一次目标 Biome（`biome-1.*`）exit 1 是两个新增 TS 文件的组织导入/格式问题；只在本票新目录格式化，并最终重新执行检查。没有全树写修复或修改共享配置。

验收断言覆盖：

| 行为 | 证据 |
|---|---|
| 真实 B-12 绑定与阶段、空 batch、不假造归档或 verified | `view.test.mjs` actual B-12；`index.test.mjs` registration/snapshot |
| 技能/原因、待核验、错误和取消；暗/亮 token、80/36/16/1 列全部不溢出 | `view.test.mjs` 四宽度矩阵及 unbound metadata/unsafe text |
| 原生详情导航、有限高度；原生命令适配及未连接明确提示 | `view.test.mjs` details；`index.test.mjs` status/bind/skill/usage/completion；§4 CLI |
| 用户确认、取消/默认/超时返回值、不接受迟到/未知答案；无 UI、忙/重入 | `index.test.mjs` 逐个分支；§4 实际默认/取消/明确选择。60 秒自动超时按原生 selector 契约，局部测试模拟其 undefined 返回值，未等待真实 60 秒。 |
| 普通模式请求非授权 | `index.test.mjs` 实际 `executionBlock` 和 B-15 `executionReason` 前后相同、cancelled 授权及 archive/phase 仍不变；§4 屏幕明确 not applied |

## 4. 真实 Pi CLI 局部 ConPTY 验证

按 `.pi/skills/interactive-testing.md` 核对交互验证原则；Windows 当前没有 tmux 命令，沿用 B-06 已安装的 `node-pty` / `@xterm/headless`，未下载或修改依赖。运行 `.artifacts/b16-local/pty.mjs`，使用**现有真实构建产物** `packages/coding-agent/dist/cli.js`（SHA-256 `8189b66abc4f9f431dbb70941dcba690d76d040de1fbfff212886be35a53639d`），通过 `-e` 载入隔离 `pty-extension.ts`，实际运行新 B-16 源码及真实 B-12 machine，在真实完整 InteractiveMode 内经过公开 API 装配。每次有独立空工作目录和配置环境；`--offline --no-session --no-extensions --no-skills --no-context-files --no-prompt-templates --no-mcp --no-tools --tui-mode fullscreen`。不运行模型推理、工具或 L3，fixture 的 task/batch/hash/skill 及 24 段 transcript 都是合成值，与真实业务无关。`--no-extensions` 禁用默认装配是隔离测试选择，不是产品 fallback 动作。

| 命令 | driver / CLI exit | 结果 |
|---|---|---|
| `node .artifacts/b16-local/pty.mjs dark80-1 dark 80 30` | 0 / 0 | 首轮 16/16 |
| `node .artifacts/b16-local/pty.mjs light36-1 light 36 36` | 1 / 1 | 前七项通过；绑定不可用提示在 36 列原生折行，驱动按不含换行的子串错误失败。保留失败屏幕；驱动只关闭其自身隔离 CLI。 |
| `node .artifacts/b16-local/pty.mjs light36-2 light 36 36` | 0 / 0 | 驱动对断言文本归一化空白，原始屏幕未改变，16/16 |
| `node .artifacts/b16-local/pty.mjs dark80-final dark 80 30` | **0 / 0** | 最终源码 16/16；额外要求启动 footer 完整 task/batch、详情可查 task/batch |
| `node .artifacts/b16-local/pty.mjs light36-final light 36 36` | **0 / 0** | 最终源码 16/16；窄屏 footer 截断，详情可查完整 task/batch |

最终两组各 16 项：启动 widget/footer、原生 transcript 共存、`status` 详情焦点、向下滚动至 `END-OF-REASON` 和 error、Esc 收起详情、恢复 editor 可输入草稿且摘要同屏、草稿清除（未提交 prompt）、bind/skill 两个 unavailable 提示、fallback 原生默认项、Enter 不记录、再次打开、Esc 不记录、第三次打开、下键选择再 Enter 后仅 `Ordinary Pi requested; not applied`（phase/pending/error 仍在）、Ctrl+D 正常退出。具体按键、时间、退出、源码指纹在 `*-execution.json`，原始 ANSI 在 `*-ansi.txt`，xterm 解析的真实 ConPTY 输出屏幕在 `*-screens.json`。最终两次执行文件都绑定同一新源码 SHA-256（§5）。这不是截图合成、模拟 renderer 或静态推断；也不是全新发行安装、真实业务 receipt 或已正式装配的证据。B-06 的既有非空草稿恢复路径本票复用；本票直接由命令打开详情，验证关闭后 editor 焦点能重新输入，未声称新证据覆盖已有非空草稿的快捷键恢复。

## 5. 新增交付及保护路径

以下四文件在 `packages/coding-agent/src/extensions/harness/b16-ui/`；第五文件为本文。无 package.json、无新依赖。全部是新增路径，未应用未来共享装配候选。

| 文件 | 字节 | SHA-256 |
|---|---:|---|
| `index.ts` | 4595 | `8a94f048028ec76afad9a2ecf7dff9a9d122769d40afbb4dddd3669c1ab009b8` |
| `view.ts` | 5893 | `9af0576332b4c326c4acf06978269703deadf93ca898104c74f293fe3c3d9d75` |
| `index.test.mjs` | 7752 | `63ad465908c9750495b9f9a34daaabafbdb931ffa6a93ef74d6ea7a1ee4f1288` |
| `view.test.mjs` | 4922 | `a332e561ff3a18110f4c11212bc44a23ae121b476c0c98bafa0f383c18d38077` |

`node .artifacts/b16-local/verify.mjs finish 1` exit 0，45/45 保护路径字节数与 SHA-256 相同、changed 0；`before.json`、`integrity-1.json`、`delivery-1.json`。包含九冻结及其 v1 授权哈希、v1–v4 例外文件、两份 v4 测试、共享 downstream/index（7329 B，`4dee137f67eecb67d992c4400ed3cd7f81cc0b54e19d0d05337952cd178ef7c8`）、B-12 binding/B-13 ask-user、核心及正式 interactive-mode、guard 三件、ledger、状态板、缺口登记、package/lock、构建与检查配置和旧报告。前后 git status 汇总相同（下游未跟踪目录本就包含其他泳道文件），本票不宣称全树 guard 通过。旧报告字节未变；历史 v1–v4 授权不被扩张，新增路径留待整合治理精确登记。

## 6. 复现与剩余验收

在 `I:/AI/Joi-pi` 根目录，Node 24.12–24.x 和现有已安装依赖：

```text
node .artifacts/b16-local/verify.mjs tests replay1
node .artifacts/b16-local/verify.mjs lint replay1
node .artifacts/b16-local/verify.mjs types replay1
node .artifacts/b16-local/pty.mjs dark80-replay1 dark 80 30
node .artifacts/b16-local/pty.mjs light36-replay1 light 36 36
node .artifacts/b16-local/verify.mjs finish replay1
```

每次使用未用过的 attempt 名以防覆盖证据。局部测试 runner 实际内部命令是 `node --import ./packages/coding-agent/src/experimental/source-resolver.ts --test packages/coding-agent/src/extensions/harness/b16-ui/index.test.mjs packages/coding-agent/src/extensions/harness/b16-ui/view.test.mjs`，须按 runner 的 OS 白名单与独立配置环境执行。ConPTY 需现有 B-06 安装副本和已构建的 Pi CLI，不重新 hydrate 或联网。证据及隔离夹具保留在忽略目录，未清理其他目录。

未验收/缺口：

1. **正式共享装配与功能闭环待补**：B-13/B-14 收口后，按真实业务语义接通 bind、skill 及普通模式请求处理，接通状态刷新和真实核验/错误来源；联合 B-15 验证旧授权/权限保护继续有效；不伪造 binding 或 archive。真实会话切换/fork/tree、流式更新、多个扩展竞争、真实 60 秒超时、运行中切主题、更矮 terminal 以及其他布局仍待测试。本次只有两个真实 PTY 组合，组件矩阵不能外推到所有组合；未复跑 B-06 完整 transcript 双向滚动。
2. **整合验证待补**：没有跑完整 `npm run check`（原脚本包含全树 `--write`，不适合本票禁止触碰既有文件的独立范围；历史 C1 配置名冲突是否已解除由收口 Work 核对），未跑本轮离线 build、双 patch-ledger guard、完整 `test:harness`、新安装产物、M2/B-17 联测。已有真实 CLI 局部启动不等于最终 build/安装验收，不降低这些门槛。
3. **跨平台待补**：Windows 为本阶段实测基准；Linux/macOS 与三平台 CI 未执行，不因此放宽 check/build/guard/安装启动标准。
4. 没有访问真实用户数据、处理本地凭据、继承 provider 环境、联网、提交、推送或发布，没有终止其他进程。回滚只需撤下这四个新增私有源/测试文件和本报告（证据可按治理保留）；未装配、无持久业务数据或既有文件变化需恢复。

**B-16 独立局部增量已交付，IN_REVIEW；跨平台待补。**
