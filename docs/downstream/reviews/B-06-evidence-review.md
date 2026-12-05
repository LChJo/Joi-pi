# B-06 真实 PTY 证据独立复核

日期：2026-12-03。范围：Windows 基准下 B-06 技术可行性证据，不是票级验收签署。**跨平台待补**。

## 结论：ACCEPT

**证据足以支持 `go（附装配约束）`，本次阻断项 0。** 完整 InteractiveMode、transcript 双向滚动、editor/widget 共存、详情输入路由及取消/确认后草稿恢复均有原始 ANSI 与按键记录支撑。没有发现把 VirtualTerminal 组件测试冒充真实 PTY 的证据。

**对 B-10 的明确判断：B-06 的 E1/E2 技术证据不再构成阻断，但不能据本报告直接放行 B-10。** 新路径/刷新证据的 ledger、精确路径授权与 guard 整合仍待完成，B-10 还依赖 B-03、B-05，由 owner 核定全部前置。本复核不宣布任何票开工或 DONE。

这里的 ACCEPT 仅接受上述技术结论。驱动自身退出码、首次外层超时缺少独立原始进程记录，不纳入已独立证实事实；见 O1。它们不否定已留存的 CLI 正常退出与完整交互证据。

## 1. 方法与输入

全文读取 `real-pty-report.md`、`decisions/B-06.md`、PoC 全部六个源码/脚本及 package/lock；读取票面 B-06（`docs/plan-b-tickets.md:402–412`）、B-10 前置及既有回归/check/失败日志。程序解析证据目录全部 **10 个 JSON**，复算原始 ANSI 大小、SHA-256、按键计数、屏幕行数、时间顺序、源码及冻结文件哈希。

额外以安装于 PoC 的 `@xterm/headless` **只解析既有 ANSI**，不启动 CLI、不加载扩展、不生成新实验结果，逐字比对全部十张 viewport。此处终端模拟器是离线证据解析器，不是被验收运行宿主。既有组件测试采用原型宿主/VirtualTerminal，始终保留其局部证据身份。

下文目录缩写 E=`docs/downstream/b06-evidence/`，P=`poc/b06-tui-widgets/`。

## 2. 逐项核对表

PASS 表示本次独立核对成立；UNPARSEABLE 表示指定声明缺少可解析原始字段，不代表整份文档不可解析。材料没有自设“任一缺字段则整文 UNPARSEABLE”的规则。

| 待判项 | 判定 | 独立测量与依据 |
|---|---|---|
| 可解析性 | PASS | E 下 10/10 JSON 可解析；最终 execution 有 12 个 checks、167 个 events、failure=null；screens 为 10 项，每项 30 行 |
| Windows/PTY 实现 | PASS | execution：Windows 11 Pro、10.0.26200、Node v24.22.3；runner 对 conpty-clean 实际传 useConpty=true、useConptyDll=false、cols=80、rows=30；node-pty windowsPtyAgent 按 build>=18309 选择 ConPTY，26200 满足。不是 pipe-only child_process 启动 |
| 命令、配置、隔离 | PASS | execution.command 与 runner 的 CLI 路径及全部参数一致：--no-session/--no-extensions/--no-skills/--no-context-files/--no-prompt-templates/--no-mcp/--no-tools/--tui-mode fullscreen/-e pty-extension.ts；cwd 为 .artifacts/b06-pty-rBw1px。runner 仅继承 7 个 OS 启动变量名，设置独立 HOME/config/temp、dark/fullscreen，不继承 provider 环境变量 |
| 真实 fork 与完整模式 | PASS | HEAD 为 Release v1.7.0：fb0fe823539f6d04850f6e34748c01f01f212e1f。当前 CLI 与 InteractiveMode 构建文件哈希均匹配 real-validation；dist/main.js:868 构造 new InteractiveMode(runtime)，:902 调用 run()。startup 可见 v1.7.0、官方 help、扩展清单、No models 警告、editor 边框与 footer，不只是 Binding/Phase 两个弱断言 |
| 完整启动/无快捷键冲突 | PASS | startup 30 行，Binding/Phase 存在，最终原始 ANSI 不含 Extension shortcut conflict；初始两轮均含冲突，未被当作 clean 版本 |
| transcript 溢出与共存 | PASS | extension 明确循环 45 次 sendMessage，编号 00–44、每条正文 3 行；bottom viewport 见 43/44，不见 00，Binding 仍在。45 是脚本注入次数，不宣称 raw 中出现了全部 45 个编号 |
| transcript 上滚 | PASS | 15 次输入 ESC[<64;10;5M，bottom 43/44 → up 41/42；Jump to latest 提示出现，widget 仍在；两张屏幕均从原始 ANSI 重现 |
| transcript 下滚 | PASS | 40 次 ESC[<65;10;5M，down 恢复 43/44；不是把详情滚动当作 transcript 滚动 |
| editor/widget/transcript 同屏 | PASS | draft 快照同时含 B06-draft、Binding 和 transcript 43/44，30 行完整 viewport；对应输入 1 次 B06-draft |
| 详情输入焦点切换 | PASS | 1 次 ESC+j 后 detail 的 offset=0；详情期间 1 次 x，恢复草稿没有 x。根据实际输入路由判定，未检查内部 focus 对象 |
| 详情下/上滚 | PASS | 100 次 ESC[B 后 offset=8、END-OF-REASON 可见；1 次 ESC[A 后 offset=7，屏幕改变 |
| Esc 后草稿与焦点恢复 | PASS | Esc、! 各 1 次，restored 为 B06-draft!，同时有 cancelled:，没有 B06-draftx；全部屏幕逐字重现 |
| Enter 后草稿与焦点恢复 | PASS | 再次 ESC+j、Enter、? 各 1 次，confirmed 为 B06-draft!?；常驻摘要/正常 editor 返回 |
| CLI 退出 | PASS | Ctrl+C、Ctrl+D 各 1 次，execution.exit.exitCode=0；clean CLI exit 是第 12 项检查。runner 只在 exit===null 时 kill，退出检查发生在 finally 清理前，不是杀进程后捏造 0 |
| 驱动自身退出 0／首轮外层 timeout 原文 | UNPARSEABLE | 三轮 execution.exit 仅有 CLI exitCode，独立 driverExitCode 字段 0 个、外层 stdout/stderr 文件 0 个。报告自述驱动 0/120s timeout；现脚本显式 process.exit 的静态行为不能代替历史外层退出码。见 O1 |
| 时间及按键一致性 | PASS | 最终 167 次事件时间非递减，15 种 label，terminal-reply 事件 0 次；startup=17:57:31.547Z，最后 JSON at=17:58:09.813Z，相差 38.266s。报告从首次 check=17:57:31.548Z 起算，比快照晚 1ms；这些不是 spawn 起止时间。UTC+8 为 12-03 01:57–01:58，与报告日期一致 |
| 最终断言计数 | PASS | 自行计数 checks 12，PASS 12、FAIL 0；并独立对照上述屏幕及输入，不只照抄作者 result 字段 |
| 回归与完整 check 留存 | PASS | real-regression：5 条成功用例、tests=5/pass=5/fail=0/EXIT 0；real-check：完整串联命令、Checked 2717 files、No fixes applied、EXIT 0，与 real-validation 两条 results 的 0 一致；本次未重跑 |
| 字节身份 | PASS | real-validation.sources 7/7 当前 SHA-256 匹配；9 个 frozenBefore/frozenAfter/当前字节 9/9 一致。旧 execution.sources 5/5 匹配；attempt-01 的 widget/test 哈希不同、runner/两个上游文件相同，符合修正夹具后复跑的历史身份 |
| 平台与模拟证据分界 | PASS | 真实 PTY 仅 1 组 dark/80×30/fullscreen；组件矩阵是 dark/light × 80/36 四组及单独 fullscreen 用例，共 5 例。报告明确区分，未声称真实 light/窄屏或 provider 推理通过 |

最终原始 ANSI：**77161 bytes**，SHA-256：

`c62ede4670cf1427366c6f3d62c6e704fcb18c59c8fdedae0bf7114e61ca7c17`

当前 CLI SHA-256：`8189b66abc4f9f431dbb70941dcba690d76d040de1fbfff212886be35a53639d`；InteractiveMode 构建文件：`7e5b0d760ee281e0b6c263a7460c716ab2806c5b1f576a21d2aea0780e03f388`。这些绑定当前字节与留存记录，不声称重建了发行包。

## 3. ANSI 独立重放及复现

按 ANSI 控制序列边界扫描，依次找到十张快照；再只用原始流的十段前缀进行批量解析，**10/10 逐字相等，命令退出 0**。UTF-16 字符偏移分别为：

| 标签 | 原始流累计字符偏移 |
|---|---:|
| startup | 2623 |
| transcript-bottom | 3199 |
| transcript-up | 20103 |
| transcript-down | 37958 |
| draft | 38323 |
| detail | 39444 |
| detail-end | 40129 |
| detail-up | 41737 |
| restored | 42966 |
| confirmed | 45296 |

这些偏移不是字节偏移、输出时间或抓取边界。raw 没有逐 chunk 时间戳，因此只能证明屏幕按顺序存在于输出流；时间关联来自 execution.events 与 screens.at。

实际执行的最终只读重放命令（仓库根，不运行 PTY）：

```sh
node -e 'const fs=require("fs"),{Terminal}=require("./poc/b06-tui-widgets/node_modules/@xterm/headless");(async()=>{const d="docs/downstream/b06-evidence/",s=JSON.parse(fs.readFileSync(d+"real-conpty-clean-screens.json","utf8")),raw=fs.readFileSync(d+"real-conpty-clean.ansi.txt","utf8"),t=new Terminal({cols:80,rows:30,allowProposedApi:true,scrollback:10000}),ends=[2623,3199,20103,37958,38323,39444,40129,41737,42966,45296];let start=0,matched=0;for(let i=0;i<ends.length;i++){await new Promise(r=>t.write(raw.slice(start,ends[i]),r));start=ends[i];const b=t.buffer.active,text=Array.from({length:30},(_,k)=>b.getLine(b.viewportY+k)?.translateToString(true)??"").join("\n");const ok=text===s[i].text;matched+=Number(ok);console.log(s[i].label,ok,ends[i]);}console.log("REPLAY_TOTAL",matched,"/",s.length);t.dispose();process.exit(matched===10?0:1)})()'
```

边界披露：此前逐 ESC 分段的解析命令两次分别被本次工具的 **60s、30s** 时限终止。第一次已打印 10 张匹配、第二次打印 3 张；均不当作成功退出。上面的批量解析才是完整成功的复核命令。这不是重新运行 B-06 实验，也不改写历史 timeout。

## 4. 失败、历史判词与建议

### 阻断项

**0 项。** 没有需在被审文档内单点修复后才能接受的技术证据问题。

### 建议项（非本次阻断）

- **O1 进程证据精度**：报告将 CLI 与驱动退出码并列为实测 0，但独立原始字段只证明 CLI 0；首次 120s 外层 timeout 也只有文字披露。最小文内修法：将驱动 0/外层 timeout 标为作者执行记录、未留存独立外层日志，不与 CLI 原始 onExit 等权。未来若复验，单独留存外层退出码；本次不要求重跑、不新增实验。
- **O2 状态同步缺口**：`plan-b-status.md:22` 仍写“B-06 保留 no-go：完整 InteractiveMode 及 transcript/editor/widget 组合交互证据未闭合”，ledger PATCH-195 仍说明“保留 UI no-go 与缺口”；决策顶部则为增量 go。应由既定整合 Work 追加说明新证据与适用轮次，保留历史 no-go，不由本复核改动。它不反证最终 PTY 轨迹。
- **O3 可追溯性**：报告“最终区间”实际是首个 check 到 JSON 写出时间，而非子进程启动区间；167 个事件全是输入，terminal-reply=0，没有已记录应答可供核对。可在文内明确这些含义；不要宣称具备逐输出 chunk 的时间戳。
- **O4 验证范围**：只接受常驻被动摘要 + 暂占 editor 槽的详情。多个可同时编辑窗格、真实 PTY light/窄屏、IME、流式模型、多扩展竞争和 session switch 未测，不扩张结论。

历史扫描依据：已分页读取全部 **34 条结果索引**（含 FAILED/UNKNOWN/WAITING_INPUT 身份），并读取 B-06 原 no-go 与本轮 go 的完整结果；本地只读扫描全部 docs 的指定判词标记，命中 **11 文件、28 处匹配**，逐行查看。没有把索引存在误称为所有历史结果正文已逐字审完，也不作其他票的历史闭合裁定。

须显式报告的实质变化：B-06 由历史“当前验收 no-go（证据未闭合）”变成顶部“go（附装配约束）”，这是作者的新一轮决定，不是旧轮 5/5 自动变成真实终端通过。本次独立重放支持 E1/E2 增量，原 no-go 在决策历史段及原发布结果仍可见。

失败保留核验：attempt-01 日志 **3 pass / 2 fail / EXIT 1**；首轮 conpty 与 conpty-final 均 **11/11、CLI 0**，各原始 ANSI **78717 bytes**，仍含 Alt+D 冲突；clean 才为 Alt+J、**12/12**、无冲突。旧组件失败未改判，首次驱动 timeout 未冒充成功。所有历史 PARTIAL/DEFERRED/UNVERIFIED-ENV/NOT-CLOSED 等限制未由本次升格。此前 B-03 复核已指出状态板 B-02/B-07/B-08 的 DONE 与历史“不代表 DONE”有差异；本次不追认这些标签。

**本复核未升格任何历史判词。** ACCEPT 只评价新证据对本轮技术决定的支持，不修改历史结论、不签署票级或项目放行。

## 5. 实际操作与边界

- 使用 read/grep/ls、只读 Git status/log/staged diff、Workbench 历史/证据读取工具。
- 实际 shell 命令仅为只读 `node -e`：复算 sources/frozen/ANSI 哈希与大小；解析 JSON、事件计数与时间；离线 ANSI 解析（三次，前两次超时，最终一次退出 0）；docs 判词扫描；输入集合指纹及 `git rev-parse HEAD`。未执行任何实验 runner、测试、npm install/build/check、guard、安装或启动。
- **唯一新增文件：`docs/downstream/reviews/B-06-evidence-review.md`。** 写前不存在，未覆盖历史报告；不追加 ledger。未改决策、状态板、证据、源码、断言、矩阵、根依赖/lock、CI、构建产物或任何冻结文件。没有既存文件追加行为，故“追加前前缀相等”义务不适用。
- 写前审计输入为 docs 全部文件与 P 下非 node_modules 普通文件，共 **225 文件**；排除本报告，按路径排序，对 `路径+NUL+文件字节` 依次计算 SHA-256：`ee9919379a130e2bbc8c6f8faee5b1fa30687199372219f883f31df5ce92d0ce`。交付后复算核对，以确认这些原材料未变。
- HEAD 起点为 `fb0fe823539f6d04850f6e34748c01f01f212e1f`，未执行改变 HEAD 的操作；staged diff 为空。交付末尾再次只读核对 HEAD 与输入指纹。
- 未联网、未访问真实用户数据根、未读/打印/哈希/移动/删除本地凭据文件；未 commit/push/tag/publish，未创建封存快照或冻结窗口。
