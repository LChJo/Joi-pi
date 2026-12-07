# B-10 实施报告

日期：2026-12-03。范围：真实 Pi v1.7.0 薄 fork，`plan-b`，给定基线 `fb0fe823539f6d04850f6e34748c01f01f212e1f`。执行环境：Windows / Node v24.22.3。

## 结论

B-10 生产骨架、默认装配、开关契约、bundle 内联及真实 `pi config` 验证已交付。**不是票级 DONE：diff guard 仍退出 1，待独立复核与整合。** 未实施 B-11 及以后。跨平台待补。

## 逐条票面验收

| 票面要求 | 本轮事实与证据 | 判定 |
|---|---|---|
| `npm run build && npm run check` 通过 | 按已批准 A0 等价路径执行 `npm run build:offline`，退出 0（`b10-evidence/build.txt`）；最终完整 `npm run check` 退出 0，2720 files、No fixes applied（`check-final.txt`）。未缩减任何子阶段 | Windows 通过，使用已批准替代命令 |
| `pi config` 列出 `builtin:harness` | 实际启动构建后的 bundle CLI `config`，ConPTY 100×40 屏幕显示 Built-in / Extensions / `[x] harness`，正常关闭退出 0；`config.ansi.txt`、`config-screen.txt`、`config-execution.json`。UI 显示短名，真实 loader 测试确认标识为 `builtin:harness` | 通过 |
| 关闭后不加载 | `test:harness` 经真实 DefaultResourceLoader 验证默认加载、`-builtin:harness` 不加载、更新 settings 为 `+builtin:harness` 后 reload 恢复、显式启用无重复注册 | 通过 |
| bundle 含扩展代码 | build 脚本从真实 esbuild metafile 定位 `extensions/harness/downstream/index.js` 所在 output，找不到即构建失败；现有 `validateExternalImports` 原样保留并通过。`bundle.json` 记录含 `Harness: skeleton` 代码的实际 chunk、字节数、SHA-256；`config` 从该 bundle 启动成功 | 通过 |
| diff guard 通过 | `npm run check:patch-ledger -- --explain` 退出 1（`guard.txt`）；票面直接入口另见 `diff-guard.txt`。新增路径尚未登记；测试路径另被独立路径谓词判为 unknown。九冻结文件校验无 mismatch | **未通过，阻断整合** |

证据目录均为 `docs/downstream/b10-evidence/`。每次包装执行保留 `.txt` 全输出和 `.json` 命令、cwd、Node、平台、退出码、九冻结文件前后 SHA-256。

## 实施范围与取舍

- `packages/coding-agent/src/extensions/harness/index.ts` 仅重导出下游 factory；`src/extensions/index.ts` 增加 import 与一条 builtin 注册。
- 下游命名包 `@harnessl3-pi/harness-extension` 放在 `packages/coding-agent/src/extensions/harness/downstream/`，为 **private、源码内嵌包**。不是新的根 workspace 或独立 npm 发行依赖，不增加 lockfile/供应链变更；现有 coding-agent 编译递归包含其源码，bundle 实际内联。该目录 package.json 标识源码包，不承诺可脱离 Pi 单独安装；dist 不需要该描述文件。
- 参照 sibling tool-search 的静态 factory 装配方式。偏离票面可能预期的独立 workspace 布局，原因是 B-10 只需随 Pi 发行的下游骨架，并避免 runtime 循环依赖及额外构建链；后续业务实现仍应留在下游目录，不扩张薄装配层。
- 骨架只在 TUI `session_start` 显示 `Harness: skeleton — not bound`，`session_shutdown` 清理；没有假 L3 client、虚构 receipt、占位可执行工具或未完成却可调用的业务动作。状态机/工具/widgets 暂不暴露，后续票实现；未承诺当前已具备业务执行闸门。
- 遵循 B-05：没有 input 递归、边界 continue 或新调度 runtime。B-15 才实现重入和双边界预算，并须明确与外部扩展的加载顺序，当前注册位置不能被解释为已解决任意插件的前后守卫问题。
- 遵循 B-06：被动状态，不复制 InteractiveMode，不新增 mode，不抢 editor 焦点。完整业务 widget 属 B-16，当前不作组合交互的新保证。
- 遵循 B-09：不自行探活，不把 configured/available 宣称为已验证可调用。

## 测试与执行记录

统一包装命令：`node scripts/downstream/b10-run.mjs <label> "<command>"`。仅执行受信任的维护者命令（shell 不是不可信输入接口）。已审查既存包装器：仅枚举九固定文件计算摘要；子进程 OS 变量白名单，HOME/config/temp 全部指向仓库内 `.artifacts/b10-home`，不继承 provider 凭据；不扫描用户数据。日志 label 是维护者提供的固定字面量，不接受远端输入。该隔离目录保留，不清理其他历史目录。

| label / 原始命令 | 退出码 | 结果 |
|---|---:|---|
| tests-01 / `npm run test:harness` | 1 | 4 tests / 3 pass / 1 fail，失败证据保留 |
| tests-02 / `npm run test:harness` | 0 | 4/4，通过，无 skip/todo |
| build / `npm run build:offline` | 0 | 固定官方 catalog 校验通过；全构建；Harness inlined；89 bundle files |
| check / `npm run check` | 0 | 完整检查通过，Biome 格式化本轮测试文件 1 个 |
| config / `node scripts/downstream/b10-config.mjs` | 0 | 真实 bundle CLI config 屏幕；CLI exit 0；bundle marker/hash 校验 |
| tests-final / `npm run test:harness` | 0 | 最终格式化代码 4 tests / 4 pass / 0 fail / 0 skip / 0 todo |
| guard / `npm run check:patch-ledger -- --explain` | 1 | 未登记 + 测试路径 unknown，见下节 |
| check-final / `npm run check` | 0 | 2720 files，No fixes applied；所有原有子阶段通过 |
| diff-guard / `node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0` | 1 | 同一独立门禁拒绝，未绕过 |

首轮失败原因：半成品假设同一全局 extensions 数组 `[-builtin:harness,+builtin:harness]` 的后项覆盖前项。真实 `package-manager.ts:isEnabledByOverrides` 明确 force-exclude 最后处理，`-` 优先，非顺序覆盖。修正为真实配置更新与 reload 的重新启用路径，保留注册、禁用、启用、零业务工具等断言，不修改上游开关语义或放宽检查。

新增事件顺序测试使用现有 `test/suite/harness.ts` + faux provider，真实 AgentSession：`session_start → input → agent_start → turn_end → agent_before_settle → agent_settled`，断言请求次数恰为 1、无剩余响应。这不是远端 LLM 推理证明。终端脚本复用 B-06 已锁定 node-pty@1.1.0 / @xterm/headless@6.0.0，不新增依赖；没有 tmux 的 Windows 环境以既有 ConPTY 路径执行，不冒称完整交互推理 smoke。

## 变更文件清单（相对仓库根）

相对本轮开工：

修改：
- `package.json`：仅新增 `test:harness`；既有 hydration/ledger scripts 保留。
- `packages/coding-agent/src/extensions/index.ts`
- `scripts/build-coding-agent-bundle.mjs`
- `packages/coding-agent/test/harness-extension.test.ts`：保留半成品续做；在 Git 基线中仍为新增。

新增：
- `packages/coding-agent/src/extensions/harness/index.ts`
- `packages/coding-agent/src/extensions/harness/downstream/index.ts`
- `packages/coding-agent/src/extensions/harness/downstream/package.json`
- `scripts/downstream/b10-config.mjs`
- `docs/downstream/b10-implementation-report.md`
- `docs/downstream/b10-evidence/`：以下精确文件（成对 txt/json 表示两个文件）：
  - `tests-01.txt` / `tests-01.json`
  - `tests-02.txt` / `tests-02.json`
  - `tests-final.txt` / `tests-final.json`
  - `build.txt` / `build.json`
  - `check.txt` / `check.json`
  - `check-final.txt` / `check-final.json`
  - `config.txt` / `config.json`
  - `guard.txt` / `guard.json`
  - `diff-guard.txt` / `diff-guard.json`
  - `config-execution.json`、`config-screen.txt`、`config.ansi.txt`、`bundle.json`

审查并使用但未修改：既存半成品 `scripts/downstream/b10-run.mjs`（Git 基线中为新增，后续整合仍需登记）。已构建的 `packages/*/dist/` 为忽略产物，不作为新源文件登记。未修改冻结票据、ledger、guard、锁文件；未 commit/push。

## 残留限制与整合要求

1. **patch ledger 尚未登记**。本 Work 按硬边界不登记任何新路径、不修改 guard。下一层登记所有新增生产/测试/证据和两个修改接缝，根 package.json 原条目也需反映 test:harness。
2. **不能只追加 ledger**：`packages/coding-agent/test/harness-extension.test.ts` 为现行谓词的 `unknown`，需独立范围复核及精确路径策略落地；本 Work 已获准续做该测试，但不得自行扩张 guard。未出现 forbidden 路径，九冻结文件实际比对通过；后续整合应保持独立授权与 fail-closed。
3. guard 日志文件在命令退出后才写入，首次枚举不包含它自身；报告及后续日志应在整合时完整枚举，不能拿某次计数当最终路径总量。
4. 本轮未重新安装发行包：安装证据沿用前置交付，不扩张为 B-10 新包安装验证。已实际全构建并从新 bundle 启动 config；后续发布验收仍须重新 pack/install/smoke，当前不宣称整个项目可完整业务运行。
5. 只读前置规格与 PoC 思路，没有把 PoC 业务代码直接冒充生产实现；未调用真实 LLM、未接入真实 L3、未触碰本地凭据。跨平台待补。
6. 未实施 B-11 及以后。独立评审、ledger/路径策略整合、guard 退 0、owner 票级核定尚待完成。

复现：在仓库根依次运行 `npm run build:offline`、`npm run check`、`npm run test:harness`；终端证据用 `node scripts/downstream/b10-config.mjs`（需要既存 B-06 测试依赖）；生产 CLI 为 `node packages/coding-agent/dist/bundle/cli.js config`。禁用设置 `extensions: ["-builtin:harness"]`，重新启用时移除负项或替换为 `["+builtin:harness"]`，不在同一全局数组保留冲突强制项。
