# Joi CLI 启动标识与 `/web`

工作项：更换 Joi 启动标识并实现首项 `/web` 打开本机后台（2026-12-06，`plan-b` 分支）。

## 实现结果

| 文件（相对于 `packages/coding-agent/`） | 职责 |
| --- | --- |
| `src/joi/edition.ts` | 进程内 edition，默认 `pi`，由 Joi 入口显式选为 `joi`。 |
| `src/joi/launcher.ts` | 在解析独立根后、调用原生 `main()` 前启用 Joi edition；原 `ensureWeb` 常驻启动及 `joi web status/start/stop` 保持不变。 |
| `src/modes/interactive/components/pi-logo.ts` | 统一选择启动标识：Joi 两行 J 图形与彩色 Joi 字标；不支持半块字符的终端使用 Joi 字标，版本与键位提示保持可见。Pi 标识及其颜色模式保持原样。 |
| `src/modes/interactive/components/first-time-setup.ts` | 首次设置组件的标识、欢迎语跟随 edition；不改变原本仅官方 Pi 才具备的首次设置触发条件。 |
| `src/core/slash-commands.ts` | Joi 内置交互命令组将 `/web` 前置，Pi 命令原列表完整保留。 |
| `src/modes/interactive/interactive-mode.ts` | 普通与全屏共用启动 header、终端标题（包含会话名称和 cwd）、引导文案统一使用 Joi；使用 edition 命令表生成 autocomplete 和扩展冲突诊断；提交 `/web` 时在模型请求前处理。 |
| `src/utils/open-browser.ts` | 沿用平台浏览器启动工具，新增可选失败回调，捕获异步进程错误及非零退出，同一次启动只报告一次失败。 |
| `test/joi/branding-web.test.ts`、`test/joi/open-browser.test.ts` | 针对性测试。 |

Joi 的 header 文本使用已有的 ANSI 颜色与 `Text` 换行布局；窄宽度下不会产生超宽行。原 Pi 图形点击彩蛋保留在 Pi edition，Joi 新标识不触发 Pi 图形动画。版权、上游名称、配置变量、包名、协议名均不做全局替换。

## Edition 和命令调用链

### Joi 欢迎页与紧凑页头（2026-12-13）

按用户提供的两张截图重做 Joi 欢迎页和页头，统一字标与一次性扫光。新增 `src/modes/interactive/components/joi-startup.ts`，由 `InteractiveMode` 在新会话初始化完毕后挂载。输入直接送至编辑器，30 秒后自动关闭。紧凑页头保留展开帮助的配置键，展开后仍可查看全部快捷键。设置 `REDUCE_MOTION=1` 可关闭扫光。

安装 pi-powerline-footer 时，在 Joi 的 settings.json 中将 `powerline.welcome` 设为 `false` 可单独关闭扩展欢迎页，保留扩展状态栏并启用 Joi 欢迎页。保留扩展默认欢迎页时 Joi 不叠加第二个浮层。`quietStartup` 为 `"header"` 时仅显示页头，为 `true` 时隐藏两者。

最近项目按会话创建时间展示，最多读取 32 个近期目录和 12 份会话文件的前 8 KiB，只解析首行元数据。恢复会话、已有输入、启动消息、窗口小于 44 列或 15 行时跳过欢迎浮层。

### 入口与命令

欢迎页底部显示当前配置的 Web 快捷键。Joi 在编辑器中通过 `src/core/keybindings.ts` 注册 `app.joi.llmSettings`（默认 F1）和 `app.joi.harness`（默认 F2）。F1 与 `/web` 打开模型与设置，F2 通过同一个认证入口直接打开 HarnessL3。页面清除地址片段并完成认证后才请求工作台。两键保留当前输入，`/llm` 仍用于在终端选择模型。Pi 不绑定这两个默认键。

`joi` 发行入口 `src/joi-cli.ts` → `runJoi(args)` → 解析 `--agent-dir` / 现有环境覆盖 / `~/.joi/agent`，规范化根 → `setAgentEdition("joi")` → 既有 `useJoiBuiltInExtensions()`、`ensureWeb(root)` → 原生 `main()`。

直接使用原 Pi 入口不启用 Joi edition。原配置根优先级、原菜单数据和 Pi 数据均不迁移。

输入 `/` 时，`InteractiveMode.createBaseAutocompleteProvider()` 从 `getBuiltinSlashCommands()` 获取列表，Joi 的第一项为 `web`。`CombinedAutocompleteProvider.getSuggestions()` 使用 `fuzzyFilter()`；空查询直接返回输入数组，因此前置项不会被重排，非空搜索仍使用原有模糊匹配与参数补全。未改 TUI 库或其他命令的次序。

提交 `/web`：

1. `setupEditorSubmitHandler()` 清空编辑器，使用当前运行时 `runtimeHost.services.agentDir`（非工作目录、非另一个环境根）。
2. `canonicalRoot()` → `ensureWeb(root)`；既有生命周期锁与认证身份探测确保复用对应的后台，若不存在则按原安全启动路径处理。不会接管未知服务。
3. `webUrl(descriptor)` 生成经过认证的 loopback 浏览器引导地址，直接传给 `openBrowser`。Windows 使用 `rundll32`，macOS 使用 `open`，Linux 使用 `xdg-open`；参数数组，不经 shell，不把引导能力写入交互提示或本报告。
4. 服务启动/身份验证失败、浏览器同步抛错、异步启动失败或非零退出均提示用户检查后台/默认浏览器并重试 `/web`，不向模型发送指令，也不让 agent 退出。错误提示不回显地址或原始子进程错误。

## 实际测试与复现

先编写 `branding-web.test.ts`，以 native config loader 运行得到红灯（缺少 `edition.ts`）；随后实现 edition、标识与提交链，首次通过 5 项。补充标题、首次设置和浏览器进程回归测试；专门增加同时发生 `error` 和 `exit` 的测试，得到红灯（回调 2 次），修复后通过。

在 `packages/coding-agent` 下实际执行（Windows PowerShell，测试临时目录位于工作区）：

```powershell
$env:TEMP = 'I:\AI\Joi-pi\.artifacts'
$env:TMP = $env:TEMP
node ../../node_modules/vitest/dist/cli.js --run --configLoader native --pool threads test/joi/branding-web.test.ts test/joi/open-browser.test.ts test/first-time-setup.test.ts test/login-dialog-device-code.test.ts
node ../../node_modules/vitest/dist/cli.js --run --configLoader native --pool threads test/interactive-mode-status.test.ts -t 'InteractiveMode.createBaseAutocompleteProvider'
```

| 实测项 | 结果 |
| --- | --- |
| 新增两个测试文件 + 首次设置、设备码登录回归 | 4 文件，33/33 通过，exit 0。 |
| 原 autocomplete 的 model / login 参数模糊搜索 | 2/2 通过，另 41 项按过滤器跳过，exit 0。 |
| 9 个本次变更的 TypeScript 文件 Biome 检查 | 0 诊断，exit 0。 |
| 本次相关文件及依赖的 TypeScript `--noEmit` | exit 0。 |

新测试实际执行 `InteractiveMode` 的 autocomplete、提交处理器和标题方法；真实 `CombinedAutocompleteProvider` 返回完整候选列表，Joi 空 `/` 第一项为 `web`，Pi 原列表相同，`/mod` 和 `/we` 搜索正常。品牌测试检查图形与文本降级、3/8/20/80 列布局、初次设置欢迎语及会话标题。

`/web` 测试在 `.artifacts/joi-branding-tests` 下创建两个隔离根和真实本机 HTTP 后台，经过 `ensureWeb` 的身份校验与复用，确认只向浏览器交付当前运行时根的真实引导地址。测试结束关闭隔离服务并清理根。浏览器实际调用使用 mock，另通过模拟 `ChildProcess` 验证参数数组、错误事件、非零退出和回调去重；未打开用户桌面浏览器。启动错误通过 `ensureWeb` mock 注入。launcher 激活测试用 mock `main()` / 内置扩展选择 / 启动失败隔离真实 agent 启动，验证独立根及 edition 在调用原生入口前已设置。无真实模型请求或凭据读取。

环境恢复：默认 Vitest config loader 尝试子进程触发 `spawn EPERM`，runner loader 遇到 `require is not defined`；切换 `--configLoader native --pool threads` 后成功运行，不改变配置文件或权限。模块级类型检查使用工作区 `.artifacts/joi-branding-check/tsconfig.json`（继承根配置，限定上述 9 文件和 coding-agent 既有 `.d.ts` 声明）；首次漏选声明出现 highlight.js TS7016，加入既有声明后通过。复现命令（工作区根）：

```powershell
$paths = @(
  'packages/coding-agent/src/joi/edition.ts',
  'packages/coding-agent/src/joi/launcher.ts',
  'packages/coding-agent/src/core/slash-commands.ts',
  'packages/coding-agent/src/modes/interactive/components/pi-logo.ts',
  'packages/coding-agent/src/modes/interactive/components/first-time-setup.ts',
  'packages/coding-agent/src/modes/interactive/interactive-mode.ts',
  'packages/coding-agent/src/utils/open-browser.ts',
  'packages/coding-agent/test/joi/branding-web.test.ts',
  'packages/coding-agent/test/joi/open-browser.test.ts'
)
& node_modules/@biomejs/cli-win32-x64/biome.exe check --error-on-warnings @paths
node node_modules/typescript/lib/tsc.js --noEmit -p .artifacts/joi-branding-check/tsconfig.json
```

## 后继联调注意事项与缺口

- `/llm` 联调应沿用 edition 命令表，并维持 `web` 第一项；不要将两个命令独立拼接后重新排序。提交分支在同一 `setupEditorSubmitHandler()` 中，保持 `/web` 不进入模型请求、使用当前 runtime 根。
- 本轮没有改 `src/joi/server.ts`、设置/模型网络持久化、网页或 HTTP 路由。实包构建、完整全局 check、真实终端显示和系统浏览器打开认证页面（包括服务首次缺失时通过子进程启动）留给后继联调 Work；本轮覆盖源码中的真实候选、渲染字符串、当前隔离服务复用以及失败路径，不能当作新版实包或正式运行复测证据。
- 全局 npm/shim/PATH/profile、正式 `~/.joi/agent` 与正式后台均不触碰；不迁移原 Pi 数据，不安装、不提交、不推送。保留现有未提交工作。
- HarnessL3 项目未初始化，本轮按独立工作路径执行，不创建新的项目配置。
