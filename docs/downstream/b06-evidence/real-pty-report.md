# B-06 真实 PTY 验证报告

## 结论与范围

**go（附装配约束）**：Windows 上真实 ConPTY 驱动本仓库构建出的完整 InteractiveMode，最终 **12/12 PASS**，CLI 与驱动进程均退出 **0**。E1/E2 已闭合；不代表 B-06 票级 DONE、独立评审完成或 B-10 获准实施。未实施后续票。

执行日期：2026-12-03（Asia/Shanghai）；原始 JSON 时间为 UTC，最终区间 `2026-12-02T17:57:31.548Z`–`17:58:09.813Z`。

## 环境、依赖与隔离

- Windows 11 Pro，OS build `10.0.26200`；Node `v24.22.3`，npm `11.19.1`。
- PTY：Microsoft `node-pty@1.1.0`，`useConpty:true`、`useConptyDll:false`，Windows 自带 ConPTY；不是以 child_process pipe 冒充终端。外层工具非 TTY 不影响子进程的 ConPTY。
- ANSI 解析：`@xterm/headless@6.0.0`；尺寸 **80×30**，dark、fullscreen。headless 只解析真实 PTY 输出并提供终端协议应答，不替换 InteractiveMode、renderer 或 editor。
- 只在 `poc/b06-tui-widgets/` 安装依赖：`npm install --ignore-scripts`，退出 0、added 3 packages。精确版本及 registry integrity 见该目录 package/lock；传递依赖 node-addon-api 锁定 7.1.1。根 package/lock 未由本 Work 修改。
- 依赖评估：node-pty 有原生代码及 install/postinstall（prebuild/node-gyp），全部跳过，使用包内 win32-x64 预构建；不增加生产依赖或生命周期 allowlist。其上游传递依赖范围不修改，实际字节由 lock integrity 固定。headless 不启动浏览器。复现若缺少匹配平台预构建，停止，不自行运行安装脚本。
- HOME、USERPROFILE、APPDATA、LOCALAPPDATA、TEMP/TMP、agent-dir、cwd 均为仓库 `.artifacts/` 下临时独立目录；只继承 OS 启动变量，未继承 provider 凭据。显式禁止发现项目/用户扩展、技能、上下文、MCP，仅显式加载本 PoC；未调用模型、L3 或业务工具。启动的 “No models available” 是预期状态，不是 UI 失败。
- 临时目录已删除。未读取真实用户数据根、未处理本地凭据文件。

## 可复现命令

仓库根执行（已有构建产物沿用已通过的 Windows A0 build:offline 记录，本次未重建/重装发行包）：

```text
cd poc/b06-tui-widgets
npm ci --ignore-scripts
cd ../..
node poc/b06-tui-widgets/real-pty.mjs conpty-clean
node poc/b06-tui-widgets/verify-real-pty.mjs
```

首轮本机实际使用 install 而非 ci。ConPTY 启动命令（绝对路径与 cwd 见 execution JSON）：

```text
node packages/coding-agent/dist/cli.js --no-session --no-extensions --no-skills --no-context-files --no-prompt-templates --no-mcp --no-tools --tui-mode fullscreen -e <repo>/poc/b06-tui-widgets/pty-extension.ts
```

扩展参照官方 widget-placement/confirm-destructive 示例，复用原 widget 的 mount/details，只增加 fixture transcript 命令与已注册快捷键。45 条消息由公开 `pi.sendMessage` 加入真实会话 transcript，不触发推理；不是 provider 成功证据。未复制 InteractiveMode 或访问其私有字段。

## 逐项验收

所有按键及终端应答均含时间戳，见 `real-conpty-clean-execution.json.events`。快照标签见同名前缀 screens JSON。

| 判据 | 结果 | 可核对的屏幕行为 |
|---|---|---|
| 完整 InteractiveMode 启动 | PASS | startup 含官方启动提示、模型警告、editor 边框、footer、Binding/Phase 摘要 |
| 扩展无快捷键冲突 | PASS | startup 无 Extension shortcut conflict |
| transcript 溢出且 widget 共存 | PASS | `/b06-seed` 加入 45 条三行 fixture 消息；bottom 可见 43/44、不可见 00，摘要仍在 |
| transcript 上滚 | PASS | 15 次 SGR wheel-up 后从 43/44 变为 41/42，出现 Jump to latest 提示 |
| transcript 下滚 | PASS | 40 次 wheel-down 恢复 44 |
| editor/widget/transcript 同屏 | PASS | draft 快照同时含 B06-draft、Binding 与 transcript 44 |
| 详情取得输入焦点 | PASS | Alt+J 打开 details offset=0，临时占 editor 槽；不是两个可同时编辑的 editor |
| 详情下滚 | PASS | 100 次 Down 后 offset=8，END-OF-REASON 可见 |
| 详情上滚 | PASS | Up 后 offset=7，画面改变 |
| 取消后草稿与焦点恢复 | PASS | 详情期间输入 x 不进入草稿；Esc 后输入 ! 得 B06-draft!，cancelled 提示可见 |
| 确认后草稿与焦点恢复 | PASS | 再开详情，Enter 关闭，再输入 ? 得 B06-draft!? |
| CLI 正常退出 | PASS | Ctrl+C 清草稿、Ctrl+D 退出，onExit.exitCode=0；驱动也退出 0 |

焦点以实际输入路由及草稿恢复验证，不声称检查内部 focus 对象。屏幕差异通过 ANSI buffer 解析，不依据 raw ANSI 字符串猜测可见性。终端尺寸、行高和等待时间固定；并发流式更新不在该确定性 PoC 范围内。

## 证据索引

相对本目录：

- `real-conpty-clean.ansi.txt`：最终原始 PTY 输出（含 ANSI）。
- `real-conpty-clean-screens.json`：10 个完整 30 行 viewport 快照。
- `real-conpty-clean-execution.json`：OS、Node、PTY 参数、尺寸、CLI 命令、cwd、退出码、12 个断言及全部按键/应答时间戳；failure=null。
- `real-regression.txt`：B-06 既有 5 例，5/5、退出 0；测试还刷新四份 terminal-*.ansi.txt 和 snapshots.json，它们仍是模拟终端证据。
- `real-check.txt`：完整 `npm run check` 原始输出，退出 0；2717 files、No fixes applied；不截断，不放宽 tsc 或其他子检查。
- `real-validation.json`：两项验证退出码、九冻结文件前后 SHA-256（9/9 一致）、新 runner/extension/lock 与已构建 CLI/InteractiveMode SHA-256。
- `real-conpty.*`（ANSI、screens、execution）：首次运行保留。
- `real-conpty-final.*`：第一次修正驱动退出后的运行保留；后续 clean 运行才是最终无快捷键冲突版本。
- 旧 execution/tests/attempt-01 等记录保留其历史身份；它们不替代本次 PTY 证据。

## 中间问题与修复边界

首次 ConPTY 内的 11 个断言均通过且 CLI 退出 0，但驱动因 Windows transport 残留句柄被外层工具在 120 秒超时终止，精确工具输出为 `Command timed out after 120 seconds`。这不是最终驱动退出 0 的证据。runner 在同步写完证据及删除 sandbox 后显式退出，不以强杀 CLI 伪造其退出码；CLI clean-exit 断言先于驱动退出，失败仍返回非零。`conpty-final` 复跑 CLI/驱动均退出 0。

复核启动屏发现 `Extension shortcut conflict: 'alt+d' is built-in shortcut for tui.editor.deleteWordForward`。已检查 TUI/APP 默认快捷键，改为公开 registerShortcut 的 Alt+J，并添加无冲突断言；最终 clean 12/12、退出 0。未增加硬编码生产按键检查、未抢占现有默认编辑功能。

最终验收 FAIL 数为 0，未触发每个未解决 FAIL 的两种备选要求。ConPTY 已满足全部本轮判据，未运行 winpty 或 bundled ConPTY DLL，不能将它们写成通过。历史 timeout 与冲突均保留，不据最终成功删除。

## 装配约束、缺口与交接

1. 常驻摘要被动展示、逐行按列宽裁剪；长原因用 custom 详情、暂占 editor 槽，退出由官方生命周期恢复草稿/焦点。不要求常驻多窗格同时编辑，也不增加 mode 或 renderer。
2. 真实 PTY 仅 dark/80×30/fullscreen；light/36/80 与暗色窄屏来自本轮重跑的组件回归，不冒充真实 PTY 矩阵。regular 模式的终端原生 scrollback、实时主题切换、IME、更矮终端、流式模型输出、多个扩展争抢 UI、session switch 未覆盖。
3. PoC 在根 TS/check 范围外，完整 check 成功不代表新 PoC 单独 TS 静态类型检查；新代码已实际由 CLI 加载并执行。12 项屏幕断言不等于真实 provider 推理或业务回执。
4. **跨平台待补**：Linux/macOS、跨平台 CI 未跑。Windows 本轮不需要额外终端资源或凭据。
5. 本次未改 packages/ 生产源码、根依赖、CI、ledger 或九冻结文件；未 commit/push/tag/publish。build/发行安装沿用现有有效记录，本次仅新增构建 CLI 的 PTY 启动和交互验证。
6. 待独立复核及整合 Work 登记本轮新路径/刷新证据、重新核定 PoC 精确路径授权并跑 fail-closed guard。既有十文件哈希例外不是新文件的目录授权。未自行宣称 guard 通过或放行后续票。
7. 回滚仅移除本轮新增的三个 runner/extension 源文件、子目录 package/lock 及 real-* 证据，并恢复本轮改动的决策/组件快照；不要批量清理并行 Work 的文件。原三文件 PoC 源码字节保持不变。
