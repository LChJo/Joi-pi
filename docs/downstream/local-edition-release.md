# joi-pi-local 1.7.0-local.1 限定版发行与运行指引

**第33层现行工程门状态见 §6。§4–5 是第32层历史快照，原安装与功能实测记录保留。**

日期：2026-12-04。基线：真实 Pi v1.7.0 薄 fork，`fb0fe823539f6d04850f6e34748c01f01f212e1f`（baseline/v1.7.0）。
本文件是第31层之后限定交付范围（普通本地文档、数据管理、包治理、人工确认与界面）的安装运行指引与最终状态。
缺口与未验收项见 `local-edition-gaps.md`；本轮独立核验全记录见 `.artifacts/layer-32-local-edition/acceptance.md`。

## 1. 发行身份与产物

| 项目 | 值 |
|---|---|
| 包名 / 命令 | `joi-pi-local`（private，未发布、未全局安装） |
| 版本 | `1.7.0-local.1` |
| 发行包 | `.artifacts/layer-32-local-edition/joi-pi-local-1.7.0-local.1.tgz` |
| 字节数 | 19476 |
| SHA-256 | `ed1a34a424b42b60d6758503f8f7739877da1fd95d1f476161ad529d6e84fa9b` |
| SHA-512 | `e5d9e440503e723767259dcb258ee71603f1b1a3ac2e4ff18e3aed824e179b7716f08db323f9ff2a36e70f2e90840fedb16b2b879bc8d1052fa6c53fc7a192d9` |
| 运行时依赖 | 无（bundle 仅导入 node:crypto/fs/path/readline/url 五个内置模块） |
| 生命周期脚本 | 无 |
| 许可 | MIT（上游 Pi LICENSE 随包）+ get-east-asian-width 1.6.0 MIT 第三方声明 |
| 实测平台 | Windows x64 / Node v24.22.3 / npm 11.19.1；**跨平台待补** |

真实上游复用（本轮逐字节核对 baseline 锚点一致）：`packages/tui/src/components/text.ts`、
`packages/tui/src/utils.ts`、`packages/tui/package.json`、`LICENSE`。
bundle 由 esbuild 0.28.2 从真实源码构建，精确输入闭包 11/11 记录于包内 `UPSTREAM.json`。
本包不是 Pi coding agent：无模型、agent、L3、MCP、工具编排、动态扩展、shell 调度、联网或自更新。

## 2. 安装（Windows，离线，隔离前缀）

要求 Node.js 24+ 与 npm。使用新建空目录作为安装前缀；不需要工作区源码，不访问网络。
在 PowerShell 中从 `I:\AI\Joi-pi` 执行：

```powershell
$root = 'I:\AI\Joi-pi'
$release = Join-Path $root '.artifacts\layer-32-local-edition\joi-pi-local-1.7.0-local.1.tgz'
$expected = 'ed1a34a424b42b60d6758503f8f7739877da1fd95d1f476161ad529d6e84fa9b'
if ((Get-FileHash -Algorithm SHA256 $release).Hash.ToLowerInvariant() -ne $expected) { throw 'Release SHA-256 mismatch' }
$prefix = Join-Path $root 'joi-local-install'   # 若已存在请换另一个空目录
New-Item -ItemType Directory -Path $prefix | Out-Null
npm install --prefix $prefix --offline --ignore-scripts --no-audit --no-fund $release
& "$prefix\node_modules\.bin\joi-pi-local.cmd" --version   # 期望 joi-pi-local 1.7.0-local.1
& "$prefix\node_modules\.bin\joi-pi-local.cmd" --help
```

不要覆盖历史 `harness-pi` 安装；不要发布此私有包。完整隔离环境复现（独立 HOME/缓存/空 npmrc）见
`.artifacts/layer-32-local-edition/report.md` 第4节与 `acceptance.md`。

## 3. 运行与功能

选择你自控的普通本地目录（绝对路径，拒绝链接/UNC/设备路径）：

```powershell
& "$prefix\node_modules\.bin\joi-pi-local.cmd" --docs 'C:\LocalDocs' --data-parent 'C:\LocalData' --imports 'C:\LocalData\joi-pi-local-data' --releases 'C:\LocalReleases'
```

启动不扫描任何目录；各选项在对应菜单动作使用时才必需。编号菜单：

1. 浏览文档：非递归列出 `.md`/`.txt`，只读被选文件；显示字节数、修改时间、SHA-256、行数、200字摘录与折行纯文本。Markdown 不解释，终端控制字符替换为惰性文本。
2. 初始化数据目录：在数据父目录内新建 `joi-pi-local-data` 与身份标记；不收养既有目录。
3. 创建笔记：标题、单行正文、新 ID（1–40 小写字母/数字/连字符）；不可覆盖的命名快照。
4. 列表/查看笔记：先校验 schema 与内容摘要。
5. 导出备份：写 `backup-ID.json` 于应用数据内；自行复制到别处做独立恢复。
6. 导入备份：从导入目录选 `backup-ID.json`，校验后创建新笔记，不合并/不覆盖。
7. 安装身份：显示版本、实际运行入口路径与入口 SHA-256。
8. 核验本地发行：手选 `joi-pi-local-1.7.0-local.N.tgz` 并输入独立取得的 SHA-256；显示匹配/不匹配与文件名修订相对关系；不解包、不安装、不更新。

**写入确认**：每次应用数据写入要求 stdin/stdout 均为终端且对显示目标输入精确 `YES`；空输入、其他输入、EOF、非终端一律取消。这是应用确认，不是 OS 权限控制。
数据格式与限制（schema 1、1 MiB 笔记/备份、256 KiB 文档、32 MiB 发行文件、2000 条目目录上限、单链接常规文件）见包内 README 与 `scripts/downstream/local-edition/README.md`。

## 4. 本轮独立验证记录（摘要）

| 验证 | 结果 | 证据（`.artifacts/layer-32-local-edition/` 下） |
|---|---|---|
| tgz 6/6 文件字节哈希 | 与报告一致 | `acceptance-work/pkg-extract/` |
| bundle 运行时导入闭包 | 仅 5 个 Node 内置；排除能力扫描零命中 | `acceptance.md` §3 |
| 上游源锚点 vs baseline | 4/4 逐字节一致 | `acceptance.md` §3 |
| 离线隔离安装（本轮新前缀） | exit 0，added 1 | `acceptance-work/install.log` |
| 安装后 --version / --help | exit 0 | `acceptance-work/installed-version.log`、`installed-help.log` |
| 非终端写入拒绝 | 取消且不创建数据根 | `acceptance-work/pipe-cancel.log` |
| 安装后 ConPTY 功能冒烟 | 18/18，子进程 exit 0 | `runs/installed-pty-04/result.json` |
| 限定版单元测试重跑 | 13/13，exit 0 | `acceptance-work/unit-rerun.log` |
| 生产树完整 `npm run check` | exit 0（九阶段） | `acceptance-work/check-full.log` |
| 生产树 `npm run build:offline` | exit 0，89 bundle | `acceptance-work/build-offline.log` |
| 双 patch-ledger guard | exit 1（仅 7 条遗留 B-14 未登记） | `acceptance-work/guard-after-registration.log` |

## 5. 最终状态

- **限定版本地产品：已交付并在 Windows 实测可安装、可启动、可操作。** 真实 Pi TUI 源复用，非模拟应用。
- **生产树工程门：完整 check 与 build:offline 本轮在当前树实际通过；patch-ledger guard 仍 exit 1**，
  原因为 7 条遗留 B-14 路径未登记（本轮禁止代为登记）。治理门未全绿，不能宣称生产整包放行。
- 原38票历史状态不升格；B-14/B-33 IN_REVIEW、B-34 BLOCKED 保留；真实 LLM 端到端与跨平台待补。
- 本指引与实测不构成 owner 签署；登记与排除范围见 `local-edition-gaps.md`。

## 6. 第33层现行状态（2026-12-04）

发行包、安装步骤、功能范围均不变。本轮实际复算 tgz 19476 B、SHA-256 `ed1a34a424b42b60d6758503f8f7739877da1fd95d1f476161ad529d6e84fa9b`；包内精确构建输入闭包11/11一致，连同上游锚点和许可输入共14路径不变。第32层独立离线安装、安装后真实终端18/18、单元13/13证据仍绑定同一包与源码，本轮未重复安装或启动。

- 七个遗留 B-14 未登记候选按 `local-edition-gaps.md` §2.1 的精确指纹退回，保全历史审计，不补登记、不扩展例外；两份合法数据源码原样保留。
- 退回后原样双 guard exit 0 / 0，CHANGES 619 / LEDGER 619，九冻结 9/9；完整 `npm run check` exit 0（九阶段，Biome 2745 文件、无修复）；`npm run build:offline` exit 0（固定 catalog 校验，89 bundle）。证据与文档沿革后的最终门禁见 `.artifacts/layer-33-local-edition/retirement.md`。
- **限定产品仍为 Windows 实测可安装、启动、操作的独立本地应用。** 生产树工程门通过不等于生产整包发行放行；旧编译残留未在本轮授权范围内清理，生产整包未实际安装、启动或发布。
- B-14/B-33 IN_REVIEW、B-34 BLOCKED，原38票不是现行限定版验收目标；真实 LLM 未验收，跨平台待补，无 owner 签署。

## 7. 第34层 joi 当前交付状态（L34-02b/05，2026-12-05）

本节是新版的当前状态；§1–6 的包、安装与运行结论仍只属于旧版 `joi-pi-local 1.7.0-local.1`。**新版尚未构建成功，没有可交给安装阶段的 tgz；不能在普通终端使用 `joi` 的交付主张仍未完成。** 完整记录见 `.artifacts/layer-34-joi/build-report.md`。

| 项目 | 当前事实 |
|---|---|
| 源码身份 | 产品 `joi`；私有包 `@joi-pi/joi@1.7.0-local.2`；唯一 bin `joi -> dist/cli.mjs` |
| 前序 | `identity-migration.md`；八源及构建相关输入与 `identity-work/source-after.json` 完全匹配 |
| 限定功能 | 本地文档浏览/摘要、不可覆盖笔记与备份、手选发行摘要核验、人工确认菜单；未增加功能 |
| 存储兼容 | 数据根 `joi-pi-local-data`、schema 1 与原 marker 保持；前序同源码16/16单测沿用，本轮未重复 |
| 目标包 | `.artifacts/layer-34-joi/joi-pi-joi-1.7.0-local.2.tgz` **不存在**；无 bytes/SHA-256、包清单或安装资格 |
| 原样限定 build | exit 1，首个 Git 子进程 `spawnSync git EPERM`；未到四锚/闭包验证、未创建 stage |
| 完整 `npm run check` | exit 1；Biome 检查2745文件且无修复、pinned-deps通过；runtime-deps 的 TypeScript 命名管道访问被拒绝，余下阶段未到达 |
| `npm run build:offline` | exit 1；固定 catalog 校验、水合、各包编译及 coding-agent unbundled/copy-assets 已执行；最终 esbuild `spawn EPERM` |
| 文档沿革后的双 guard | 尚无本轮通过证据；原命令执行结果及退出码见 `build-report.md` 和 `build-work/*guard-final.log` |
| 安装/普通终端/E2E | 本 Work 均未执行，仍是后续强制交付；源码 version/help 通过不等于安装成功 |
| 平台/签署 | Windows 当前平台；跨平台待补；无 owner 签署 |

当前不能照旧版 §2 的路径安装新版，也不能将旧包改名使用。前序已验证的源码入口为 `scripts/downstream/local-edition/cli.mjs`，其 `--version` 输出 `joi 1.7.0-local.2`、`--help` 使用 `Usage: joi`；本轮没有 bundle 可供直接启动，更没有已安装的 `joi` 命令。

后续先在允许正常子进程及命名管道的执行环境中，原样重跑 `node scripts/downstream/local-edition/build.mjs`、完整 `npm run check`、`npm run build:offline` 和双 guard；不改断言或检查标准。日志、HOME/TEMP/TMP、空 npmrc 与缓存继续限制在第34层目录，保留已有日志并使用新日志名。现有顶层取证文件不需要清空；若出现 stage 或 tgz，先核实其身份及完整性，再决定是否补缺。

只有真实 stage 的全部强断言通过后，才从该 stage 执行 `npm pack --offline --ignore-scripts --no-audit --no-fund --json --pack-destination I:\AI\Joi-pi\.artifacts\layer-34-joi`，核实实际6文件、许可、`UPSTREAM.json` 与 bundle 指纹，再交给安装阶段。拟定6文件为 `package.json` 加 `files` 白名单中的 `dist/cli.mjs`、`README.md`、`LICENSE`、`THIRD-PARTY-LICENSES.txt`、`UPSTREAM.json`；这是源码预期，**不是实包清单**。私有包不得发布。

本次失败的生产树 build 已产生正常中间产物，并按既有脚本清理重建 `packages/coding-agent/dist/bundle/` 后在 esbuild 失败；该目录当前为空，不能复用第33层89 bundle结论。未回滚、恢复或清理这些输出；它们不是限定版发行包。旧第32/33层证据目录保持只读。原38票未纳入状态、B-14/B-33 IN_REVIEW、B-34 BLOCKED 均保持；本地限定版不接入模型、agent、工具编排或其他排除能力。后续安装/E2E 不需要凭据或重复本任务授权，不触碰同名 Electron 桌面应用。

## 8. 第34层原生 shell 补缺实测（L34-02b/05，2026-12-05）

本节更新新版当前状态；§7 保留为前一次失败的历史记录。此次独立 Work `work_a7a621c6-7647-4c64-acc0-2db1682891a1` 使用实际可用的 bash 工具和 Windows Node/cmd，未复用前次执行会话或调整其恢复序号。记录见 `.artifacts/layer-34-joi/native-build-report.md` 与 `native-work/`。

| 项目 | 本次真实结果 |
|---|---|
| 新包 | `.artifacts/layer-34-joi/joi-pi-joi-1.7.0-local.2.tgz`，19863 B |
| SHA-256 | `c833d3a188212efdc4fbb6b976044f949f207a65805e3fb48d7dc880e083b01f` |
| 身份 | `@joi-pi/joi@1.7.0-local.2`，private:true，唯一 bin `joi -> dist/cli.mjs`；无依赖或生命周期脚本 |
| 原样限定构建 | exit 0；固定 baseline、四 Git 对象逐字节锚、esbuild 0.28.2、get-east-asian-width 1.6.0、11输入、单输出、零警告、五 Node 内置外部导入均实际断言通过 |
| 实包核验 | 精确6个普通文件，与 stage 逐字节相等；manifest/许可/UPSTREAM/输入与 bundle 指纹通过，见 `native-work/package-manifest.json` |
| bundle | 48478 B，SHA-256 `a33335348e9333d8a2ca53f192f1348aea785e9521f2219a99e12cbe513e6db6`；从实际包解出后直接 `--version`、`--help` 均 exit 0 |
| 完整根 check | exit 0，九阶段；Biome 2745 文件，无自动修复；TypeScript 同步 API 和两项 noEmit 已实际通过 |
| 根 build:offline | exit 0；固定官方 catalog 原 SHA-256 校验通过，生产 bundle 恢复为89文件 |
| 最终双 guard | 在两文档及 ledger 沿革追加后原样执行；准确退出码与范围以本次报告及 `native-work/guard-final.log`、`diff-guard-final.log` 为准，不以小范围指纹替代 |
| 安装/普通终端/E2E | **未执行**，仍属 L34-03/04 后续强制交付；本次直接 bundle 运行不是安装成功 |

实际 pack 在 stage 中使用 `npm pack --offline --ignore-scripts --no-audit --no-fund --json --pack-destination=..`；空 npmrc、离线缓存及隔离 HOME/TEMP/APPDATA 都位于 `native-work/`。首次 pack 的本轮驱动参数引号错误已保留为失败日志，修正仅限该驱动，没有重建或覆盖未知 stage。现在 stage/meta/tgz 均是本轮已核定产物，不要直接重跑拒绝既有 stage 的构建脚本。

仅复核已打包 bundle 的命令（PowerShell，从仓库根；**不是安装命令**）：

```powershell
Get-FileHash -Algorithm SHA256 '.artifacts/layer-34-joi/joi-pi-joi-1.7.0-local.2.tgz'
node '.artifacts/layer-34-joi/native-work/package-extract/package/dist/cli.mjs' --version
node '.artifacts/layer-34-joi/native-work/package-extract/package/dist/cli.mjs' --help
```

包内精确文件为 `package/package.json`、`package/dist/cli.mjs`、`package/README.md`、`package/LICENSE`、`package/THIRD-PARTY-LICENSES.txt`、`package/UPSTREAM.json`。后续安装阶段须先复算上述 tgz 摘要，按包内 README 使用新安装位置，实际核验普通终端 `joi` 的 npm shim 归属及新版 Windows 人工确认/拒绝与功能 E2E；此 Work 不安装、不改 PATH/用户环境、不操作同名桌面应用。旧版18/18不能替代。

八源与已知保护路径未改，同字节16/16单测复用已验收前序。原38票未纳入范围、B-14/B-33 IN_REVIEW、B-34 BLOCKED、owner 未签署均保持；**跨平台待补**。生产整包仅编译，不安装或启动模型、agent、工具编排等排除能力。

## 9. 第34层用户级安装与 Windows E2E（L34-03/04，2026-12-05）

本节是新版当前事实，§7–8 的未安装结论保留为历史。Work `work_b4701cdf-4882-4ab1-950d-03135c98ddd8` 实际消费 §8 同摘要 tgz；没有重建、重打包或修改源码。完整报告 `.artifacts/layer-34-joi/e2e-report.md`；证据均在同目录 `install-work/`。

- 开工43条限定路径匹配 `native-work/final.json`；实包6文件及 manifest/许可/UPSTREAM 均与前序一致。复用同代码完整 check 九阶段、固定 catalog 离线 build 和16/16单测，不把旧包功能测试算作新版结果。
- 安装前实际 prefix 为 `C:\Users\Bry\AppData\Roaming\npm`，已在原 PATH；目标包、同名 shim 和命令均不存在。使用空 user/global npmrc、工作区专用缓存，单次 `npm install --global --prefix=C:\Users\Bry\AppData\Roaming\npm --offline --ignore-scripts --no-audit --no-fund` 安装唯一合格本地 tgz，**exit 0，added 1 package**。完整命令、cwd、起止与输出见 `install-work/install.log/json`。成功安装保留。
- 已安装 manifest 为 `@joi-pi/joi@1.7.0-local.2`；6文件与实包一致。实际入口 `C:\Users\Bry\AppData\Roaming\npm\node_modules\@joi-pi\joi\dist\cli.mjs` 为48478 B，SHA-256 `a33335348e9333d8a2ca53f192f1348aea785e9521f2219a99e12cbe513e6db6`。
- 新 cmd `/d` 和 PowerShell `-NoProfile` 在非源码空 cwd 直接执行 `joi --version` / `joi --help`，全部 exit 0。`where.exe joi` 只指向用户 npm prefix 的 `joi`/`joi.cmd`；`Get-Command joi -All` 首选该 prefix 的 `joi.ps1`，另列 cmd/无扩展 shim。没有 PATH/alias 注入或执行策略修改；不操作既有同名 Electron 应用。
- 新版真实 ConPTY 最终运行 `install-work/pty-e2e-02/result.json`：5会话、40条断言全部通过，子进程均 exit 0。cmd/PowerShell 无参 `joi` 进入菜单并退出；覆盖全部8菜单、列表/正文分页、确认/取消、无覆盖写入、schema/摘要拒绝、旧 marker/schema 1 兼容、新旧发行摘要与关系。另有4项非TTY写入拒绝、2项无效参数拒绝通过，见 `supplemental-02.json`；不将管道测试称为TTY。
- 安装后首次 shim 断言只识别正斜杠，首次TTY及首次管道驱动的嵌套引号转义有误；原失败记录保留，修正仅限忽略目录测试驱动，未重装。最终独立成功证据不掩盖早期失败。

当前普通 cmd 或 PowerShell 可直接运行（无需源码 cwd）：

```powershell
where.exe joi
Get-Command joi -All
joi --version
joi --help
joi
```

使用自己控制的普通目录时，先创建资料目录与数据父目录，再指定绝对路径：

```powershell
joi --docs 'C:\LocalDocs' --data-parent 'C:\LocalData' --imports 'C:\LocalData\joi-pi-local-data' --releases 'C:\LocalReleases'
```

这些只是路径示例，程序不创建父目录；写操作逐次检查精确 `YES`。本轮夹具、逐交互原始终端输出及复验脚本保留在 `install-work/`。若需重跑，使用尚不存在的运行编号，例如从仓库根执行 `node .artifacts/layer-34-joi/install-work/pty-e2e.mjs pty-e2e-03`；仅操作新建夹具，不触真实业务资料。脚本自动确认只用于夹具功能测试，不代表 owner 签署或业务授权。

已安装，无需再次安装。复现安装命令见 `install-work/install.log`：只在同摘要包和空白配置已核定、目标缺席、命令无冲突的机器上执行；现有同摘要安装应复用，有未知冲突则停止覆盖。不要重跑安装驱动。

仅针对此包的卸载/回滚命令如下，**本轮没有执行卸载**；不会要求删除笔记或处理其他软件：

```powershell
$w = 'I:\AI\Joi-pi\.artifacts\layer-34-joi\install-work'
npm uninstall --global --prefix=C:\Users\Bry\AppData\Roaming\npm --offline --ignore-scripts --no-audit --no-fund --cache="$w\npm-cache" --userconfig="$w\empty-user.npmrc" --globalconfig="$w\empty-global.npmrc" '@joi-pi/joi'
```

两正式文档及 ledger 仅追加；原样最终双 guard 的实际退出码、619库存与冻结证据见 `e2e-report.md` §6 及 `install-work/guard-final.log`、`diff-guard-final.log`。限定Windows安装/启动/功能实测完成，不代表完整 Coding Agent、真实LLM或原38票完成；B-14/B-33 IN_REVIEW、B-34 BLOCKED不变，owner未签署，**跨平台待补**。历史 dist 缺构建前快照、全局并发与进程cwd/句柄边界继续记录于现有缺口文档，不自动清理未知产物。

## 10. 中文使用手册与仓库交付进度（2026-12-05）

面向当前 `joi 1.7.0-local.2` 用户的独立入口：[中文使用说明书](joi-user-guide.zh-CN.md)。涵盖普通终端启动、四目录参数、八菜单、精确确认、笔记与备份、限制排错及离线安装/卸载参考。当前安装与功能事实仍以 §9 为准，§1–8 保留历史；不更改包内 README 或现有安装。

本次仅新增手册，并追加本节、现有缺口及对应 ledger 登记/字节沿革。复用第34层绑定的构建、完整 check、离线 build、单测和安装后 E2E，不重新构建、打包或安装。手册属于仓库源码文档；tgz 与 `.artifacts/` 实测记录被忽略，不随 Git 克隆交付，也未公开 npm 发布。

**提交/推送尚未执行**：本次执行角色禁止 Git 暂存/提交及联网，不能以用户请求覆盖该限制；未尝试 push，未查询远端 OID，不声称远端同步完成。须由具备 Git 写入与联网授权的执行角色接续逐路径审查、普通提交/推送和远端回读。当前文档门禁的实际命令与结果见本机忽略目录 `.artifacts/layer-35-repository-delivery/report.md`，不是随仓库分发的运行日志。本节不改变 §9 的技术实测或票面/签署状态；**跨平台待补**。

