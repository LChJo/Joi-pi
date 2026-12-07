# joi 本地限定版使用说明书

适用版本：**joi 1.7.0-local.2**，私有包 `@joi-pi/joi`。当前已验证平台：Windows x64、Node.js v24.22.3、npm 11.19.1。

## 1. 这是什么产品

joi 是使用真实 Pi v1.7.0 TUI 文本组件构建的本地终端菜单应用，用于浏览文档、保存笔记、备份恢复和核验本地发行文件摘要。界面以编号和逐行输入操作，不是图形桌面程序，也不是完整 Pi Coding Agent。

本限定版**没有模型调用、agent、联网、shell 执行、动态扩展或自动更新**；不会替你执行文档中的命令。文档“摘要”是前 200 字符的摘录，不是模型生成的总结。应用不会修改原始文档；应用内写入仅限所选数据父目录下的专用数据根。

源码基线为 Pi v1.7.0（`fb0fe823539f6d04850f6e34748c01f01f212e1f`）。当前产品与同名 Electron 桌面软件没有已证明的关联，不要用桌面软件代替本手册中的终端命令。

## 2. 本机快速开始

**本机已经安装，无需重装、改 PATH 或更改 PowerShell 执行策略。** 在普通 cmd 或 PowerShell 中运行，不必进入源码目录：

```powershell
joi --version
joi --help
joi
```

版本应为 `joi 1.7.0-local.2`。无参 `joi` 显示菜单，输入 `q` 后 Enter 退出；启动本身不扫描任何目录。

本机安装位置是用户 npm prefix `C:\Users\Bry\AppData\Roaming\npm`，不是仓库内的构建 stage。查找命令归属：

```powershell
where.exe joi
Get-Command joi -All
```

`Get-Command` 用于 PowerShell。应指向该 npm prefix 的 `joi`、`joi.cmd` 或 `joi.ps1`。如 PowerShell 单独阻止 `.ps1` 脚本，可运行 `joi.cmd --version`、`joi.cmd --help`、`joi.cmd`，不需要放宽系统策略。如解析到其他软件或版本不符，先停止并核对，不覆盖未知安装。

## 3. 准备自己的目录

四个选项的值都应是**已存在、自己控制的普通本地目录的绝对路径**，有空格时加引号。它们不是程序已创建目录的声明，也没有自动寻找资料的默认根。

| 参数 | 用途 | 何时使用 |
|---|---|---|
| `--docs ABS_DIR` | `.md`、`.txt` 文档所在目录 | 菜单 1 |
| `--data-parent ABS_DIR` | 应用数据根的父目录，不是数据根自身 | 菜单 2–6 |
| `--imports ABS_DIR` | 待导入 `backup-ID.json` 所在目录 | 菜单 6 |
| `--releases ABS_DIR` | 本地 `.tgz` 发行文件所在目录 | 菜单 8 |

下面是 PowerShell **准备新示例目录**的操作，不是本机目录现状；请先将路径换成合适且尚不存在的位置。不要在凭据、系统配置或其他敏感资料目录中试用：

```powershell
$base = 'C:\JoiLocal'
New-Item -ItemType Directory -Path $base -ErrorAction Stop | Out-Null
New-Item -ItemType Directory -Path "$base\docs", "$base\data", "$base\imports", "$base\releases" -ErrorAction Stop | Out-Null
# 自行把普通 UTF-8 .md/.txt 文档放进 docs，把备份副本放进 imports。
joi --docs "$base\docs" --data-parent "$base\data" --imports "$base\imports" --releases "$base\releases"
```

如果目录已存在，请先核实所有权和内容，不要删除重建或强行覆盖。选择菜单 2 并确认后，应用才会在示例的 `C:\JoiLocal\data` 下新建 `joi-pi-local-data`。**不要预先创建这个数据根**，也不要把 `--data-parent` 指向它，否则会选择错误层级。

可只指定当前要用的参数，例如 `joi --docs 'C:\JoiLocal\docs'`。各目录在对应菜单使用时才检查或列举；不递归扫描子目录，不自动读全部内容。遗漏参数会在选中相应功能时显示 `Specify --… ABS_DIR`。重复参数、未知参数或缺参数值会拒绝启动；`--help` 和 `--version` 应单独使用，不能与四个目录选项组合。

## 4. 通用操作与确认

- 主菜单输入数字再 Enter；`q` 退出。主菜单空输入只会提示重新选择，不会退出。
- 文件列表每页最多 10 项，按名称排序；`n` 下一页、`p` 上一页。输入**当前页显示的编号**选择，`q` 或空输入取消。边界处翻页留在原页。
- 长正文每页约 4–18 个显示行，随终端高度调整。**只按 Enter 才继续**；`q` 或其他非空输入返回菜单。
- 每次写入都会先显示目标路径或摘要，要求输入精确的大写 `YES` 再 Enter。`yes`、带空格的 ` YES` 等均不授权；空输入、EOF 或其他回答取消。
- 写入要求 stdin 和 stdout 都是真实终端（TTY）。不要用管道、输入文件或输出重定向代替交互写入；即使送入 `YES`，也会取消。只读身份、帮助等不受此写入要求限制。
- `q` 不是所有提示的通用取消键：标题、正文、新笔记 ID 或备份 ID 中的 `q` 是普通文本。标题或新 ID 处用空输入取消；正文允许空字符串；确认处只认 `YES`。

一次 `YES` 只授权当前显示的应用数据写入，不授权后续动作，也不是操作系统访问控制或来源认证。

## 5. 八个菜单怎么用

### 1 — Browse documents：浏览文档

1. 启动时指定 `--docs`，在菜单输入 `1`。
2. 在当前页选择 `.md` 或 `.txt` 的编号。
3. 查看文件名、原始字节数、修改时间、原始字节 SHA-256、显示文本行数、前 200 字符摘录及正文。
4. 正文用 Enter 翻页，`q` 返回。

仅选中的文件会被读取。Markdown 按纯文本显示，不渲染链接或执行代码；终端控制/格式字符会被替换，tab 变为空格。摘要哈希对应原字节，而非清理后的屏幕文本。大小写扩展名均可；隐藏文件、链接和子目录不作为可选文档。

### 2 — Initialize data directory：初始化

1. 指定已存在的 `--data-parent`，输入 `2`。
2. 核对显示的 `…\joi-pi-local-data` 是否正确。
3. 输入 `YES`，创建数据根及 `identity.json`。

仅首次需要。已有目录会报 `EEXIST`，不会接管或覆盖；不要为消除该错误删除现有数据。第 3–6 项会检查已有合法身份标记。有效旧版 `joi-pi-local` 数据根仍可使用，无需迁移或再次初始化。

### 3 — Create notebook：创建笔记本快照

1. 初始化后输入 `3`，输入非空标题，再输入**一行正文**（正文可为空，不支持交互多行编辑）。
2. 输入新的 ID，例如 `first-note`：1–40 个小写英文字母、数字或连字符，首字符必须是字母或数字。ID 不是路径，不要输入 `.json`、斜杠或 `..`。
3. 核对笔记数量、内容摘要及目标 `notebook-first-note.json`，输入 `YES` 保存。

每次创建一个含一条笔记的新快照。没有修改、覆盖、删除已有笔记的菜单；修订内容请用新 ID 再建。重复 ID 会拒绝，不会替换原文件。

### 4 — List and view notebooks：查看笔记

输入 `4`，分页选择 `notebook-ID.json`。应用先检查数据根身份、schema 和内容摘要，再显示笔记。屏幕显示 `verified` 仅表示格式和摘要自洽，不表示内容可信或作者已认证。

当前数据根与旧版保持兼容：目录名仍为 `joi-pi-local-data`，身份仍是 `application: "joi-pi-local"`、`kind: "data-root"`、`schema: 1`。不要因产品更名手工改这些字段。

### 5 — Export backup：导出备份

1. 输入 `5`，选中已有笔记本。
2. 输入一个符合相同 ID 规则的新备份 ID，如 `first-backup`。
3. 核对目标和摘要，输入 `YES`。

备份写在**应用数据根内**，例如 `…\joi-pi-local-data\backup-first-backup.json`；不是写入 `--imports`。已有同名备份不会覆盖。

导出仍在同一目录，不等于独立备份。请退出后用资源管理器把备份文件**复制**到另一处自己管理的存储位置，保留原件；可另记 `Get-FileHash -Algorithm SHA256 '备份绝对路径'` 的结果。妥善保护备份中的原文，勿放公共目录；此格式无加密或签名。

### 6 — Import backup as new notebook：恢复为新笔记本

1. 将备份副本放入 `--imports` 指定的普通目录，文件名保持 `backup-ID.json`。也可在退出后重启，把 `--imports` 指向已初始化的数据根，以直接选取导出的备份。
2. 输入 `6`，选择备份。应用检查 UTF-8、精确字段、schema、容量和内容摘要。
3. 输入**新的笔记本 ID**，核对目标 `notebook-ID.json` 后输入 `YES`。
4. 用菜单 `4` 检查恢复内容。

导入是创建新快照，不是覆盖、合并、追加到原笔记或整目录恢复。备份可包含 1–100 条笔记；导入不会修改备份文件，重复目标 ID 拒绝。不要手工修摘要来“通过”损坏校验，应找完整的备份副本。

### 7 — Installed identity：核对当前安装

输入 `7`，查看产品版本、实际运行入口路径、入口文件 SHA-256 和 Pi 源码基线。当前合格入口为 48,478 字节，SHA-256：

```text
a33335348e9333d8a2ca53f192f1348aea785e9521f2219a99e12cbe513e6db6
```

本机预期入口为 `C:\Users\Bry\AppData\Roaming\npm\node_modules\@joi-pi\joi\dist\cli.mjs`。其他机器安装路径可以不同。这里只核对正在运行的文件，不扫描全局软件，不检查远端更新。

### 8 — Verify local release：核验发行文件

1. 指定 `--releases`，把从可信渠道获得的本地 tgz 放入该目录。
2. 输入 `8`，选择发行文件。支持 `joi-pi-joi-1.7.0-local.N.tgz` 和旧版 `joi-pi-local-1.7.0-local.N.tgz`；N 为 1–9 位且首位非零的十进制数。
3. 输入从独立可信发行记录取得的 **64 位十六进制 SHA-256**，不要附空格。空输入取消。
4. 查看 `MATCH` / `MISMATCH`、字节数、修改时间和文件名修订号相对已安装版本的 `newer` / `older` / `same`。

`MISMATCH` 必须停止使用该文件；菜单展示结果，不以进程退出码代替匹配判定。**摘要匹配只证明字节与给定摘要一致，不证明下载来源、发布者或包内身份；文件名版本也只是声明。** 若攻击者同时替换包与摘要，匹配并不能认证。此功能不解包、不安装、不更新，显示 `newer` 不会触发任何动作。

## 6. 文件、容量与路径限制

| 项目 | 实际限制 |
|---|---|
| 文档 | `.md` / `.txt`，UTF-8，最多 256 KiB（262,144 字节） |
| 笔记本/备份 | UTF-8 JSON，schema 1，整体最多 1 MiB（1,048,576 字节） |
| 每个笔记本 | 1–100 条；交互新建一次生成一条 |
| 标题 / 正文 | 标题去空白后非空，最多 512 UTF-8 字节；正文最多 32,768 UTF-8 字节，交互输入为单行 |
| JSON 字段 | 外层恰好 `schema`、`notes`、`sha256`；每条笔记恰好 `title`、`body`；未知字段/版本拒绝 |
| 发行文件 | 最多 32 MiB（33,554,432 字节） |
| 列表目录 | 非递归；目录总条目最多 2,000，含未展示的隐藏项、子目录等 |
| ID | 1–40 字符，小写英文字母/数字/连字符，首位字母或数字 |
| 路径 | 绝对本地路径，输入长度最多 2,048 个字符串代码单元；每个组成部分最多 255 个代码单元 |

中文多字节字符会比英文字母更早达到字节容量上限。schema 1 内容摘要是规范化笔记数组（每项依次 `title`、`body`）的 UTF-8 JSON 编码 SHA-256；它不是整个备份文件的外部摘要，也不是签名。

Windows 必须使用盘符绝对路径，如 `C:\JoiLocal\docs`。拒绝相对路径、UNC/设备路径、`.`/`..`、备用数据流、保留设备名、非法字符、尾随空格或点；不接受目录 symlink/junction 或文件 symlink/hardlink。文件必须是普通单链接文件；路径逐级检查，读取中发现文件变化也会拒绝。列表跳过隐藏、非法或不匹配的名称。

请使用真正的本地盘和仅由自己管理的目录；映射盘的物理位置需自行确认。这些检查不是沙箱，不能消除同权限进程并发替换祖先目录的全部竞争条件。异常退出、磁盘满或断电可能留下无效新文件或不完整新数据根；不保证断电持久化。遇到残缺文件先保全、检查，另用新 ID，不要自动删旧数据或反复覆盖。

## 7. 常见问题

| 提示/现象 | 处理方法 |
|---|---|
| 找不到 `joi` / 版本不符 | 用 `where.exe joi`、PowerShell `Get-Command joi -All` 核对归属；策略阻止脚本时尝试 `joi.cmd`，不改系统策略、不覆盖未知命令 |
| `Invalid arguments; use --help` | 每个目录选项只用一次，跟一个值；路径加引号；帮助/版本单独运行 |
| `Specify --… ABS_DIR` | 退出后带相应参数重启；启动不会自动猜目录 |
| `ENOENT` / `Choose an absolute local path` | 先准备目录，检查绝对本地路径和层级；不要使用 UNC、链接或带 `..` 的路径 |
| `No … found` | 检查是否是当前层的普通文件、文件名/扩展名是否符合要求；程序不递归找文件 |
| `Directory exceeds 2000 entries` / `File exceeds … bytes` | 换一个较小且合适的目录或文件，不放宽限制 |
| `an interactive terminal is required` / `Cancelled` | 在真实终端直接运行并核对目标；只有精确 `YES` 才写入，不用管道或自动确认 |
| `EEXIST` | 数据根或目标文件已存在；复用合法旧数据根，或选全新 ID，不删除旧资料来消除提示 |
| `Unknown application data directory identity` | 核对数据父目录；不要手改 marker 或接管其他应用目录 |
| `Unknown notebook schema` / `Notebook integrity mismatch` | 保留问题文件，找已知完整的 schema 1 备份；不通过改字段或摘要绕过 |
| `Non-regular file…` / `Path redirects…` / `File changed…` | 使用无链接的自控本地普通路径；停止并发修改，不绕过检查 |
| 摘要 `MISMATCH` | 停止安装/使用该包，从独立可信记录核实摘要与文件 |

菜单内的拒绝通常显示 `Rejected: …` 后继续运行；退出码 0 不代表每个菜单动作都成功。以屏幕结果及实际新文件为准。

## 8. 安装、卸载与源码的区别

### 已安装的本机

继续使用第 2 节即可，不要重跑安装驱动，不动同名 Electron 应用。若主动需要卸载，先确认目标仍是本包；以下只是**卸载参考，本次未执行**：

```powershell
npm uninstall --global --prefix='C:\Users\Bry\AppData\Roaming\npm' --offline --ignore-scripts --no-audit --no-fund '@joi-pi/joi'
```

仅移除此 npm 包及其命令入口，不要手工删除整个 prefix；自行保管的数据父目录和备份不应随卸载删除。需要与实际安装取证完全相同的隔离 npm 配置命令时，见本机证据报告及[发行指引](local-edition-release.md)第 9 节的原始记录。

### 其他 Windows 机器的离线安装参考

需要 Node.js **24+** 和 npm、可信来源的 tgz 及独立摘要。先用 `where.exe joi` / `Get-Command joi -All` 排除同名命令冲突；有未知安装就停止，不覆盖、不盲改 PATH。

当前合格文件为 `joi-pi-joi-1.7.0-local.2.tgz`，19,863 字节，SHA-256：

```text
c833d3a188212efdc4fbb6b976044f949f207a65805e3fb48d7dc880e083b01f
```

下面选择**尚不存在的隔离安装目录**，不建立全局命令，也不修改 PATH；替换两个示例路径后在 PowerShell 中执行：

```powershell
$release = 'C:\TrustedPackages\joi-pi-joi-1.7.0-local.2.tgz'
$expected = 'c833d3a188212efdc4fbb6b976044f949f207a65805e3fb48d7dc880e083b01f'
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $release -ErrorAction Stop).Hash.ToLowerInvariant() -ne $expected) { throw 'Release SHA-256 mismatch' }
$prefix = 'C:\JoiInstall'
New-Item -ItemType Directory -Path $prefix -ErrorAction Stop | Out-Null
npm install --prefix "$prefix" --offline --ignore-scripts --no-audit --no-fund "$release"
if ($LASTEXITCODE -ne 0) { throw 'Installation failed; inspect state before retry' }
& "$prefix\node_modules\.bin\joi.cmd" --version
& "$prefix\node_modules\.bin\joi.cmd" --help
& "$prefix\node_modules\.bin\joi.cmd"
```

这是安装参考，不是已在其他机器执行的保证。包无运行时依赖或生命周期脚本，安装时仍禁用脚本和网络。独立安装卸载用同一个 prefix：

```powershell
npm uninstall --prefix 'C:\JoiInstall' --offline --ignore-scripts --no-audit --no-fund '@joi-pi/joi'
```

不要把隔离安装当作普通终端已能直接运行 `joi`。本机现有普通命令的真实用户级安装及读回见[发行指引](local-edition-release.md)第 9 节，其他机器若要建立全局入口需另行核对用户 prefix、PATH、命令冲突和安装后归属。

### 源码仓库不是发行包仓库

包是 private，**没有宣称已发布 npm 公共包**；不要运行在线 `npm install -g @joi-pi/joi` 猜测发行，也不要发布它。仓库源码、忽略的本地 tgz、用户 npm 安装是三个不同对象。Git 克隆不会自带忽略的 `.artifacts/`、tgz、测试日志、`node_modules` 或 `dist`。

如需从源码构建，先读[源码 README](../../scripts/downstream/local-edition/README.md)和[构建脚本](../../scripts/downstream/local-edition/build.mjs)。包内及源码 README 的“尚待构建/安装”段落是迁移时历史说明，当前状态以发行指引第 9 节为准。构建脚本实际要求：

- 可用的 `git` 和完整基线对象；本地 ref `baseline/v1.7.0` 必须恰好指向上述固定 SHA。仅克隆分支不保证存在该 ref，不得把它指向当前下游 HEAD。
- Pi 四个上游锚点保持原字节：TUI 的 `text.ts`、`utils.ts`、`packages/tui/package.json`、根 `LICENSE`。
- 已正确准备的仓库依赖，包括 esbuild **0.28.2**、get-east-asian-width **1.6.0** 及其许可/源码，满足精确 11 输入闭包。源码克隆本身不等于离线依赖已齐备。
- `.artifacts/layer-34-joi/stage` 必须不存在；脚本拒绝既有 stage。本机已有合格 stage 和包，**不要为了阅读说明而重建、删除或覆盖**。

这些是核对前提，不是干净克隆后一条命令即可复现的承诺。根 `build:offline` 是另一项生产树工程门，还依赖固定官方 catalog 数据及原完整校验，不能用限定包构建代替它或完整 `check`。不为使用本应用要求启动完整 coding-agent。

## 9. 验证基准、证据与保留缺口

当前版本的既有真实执行证据：限定源码单测 **16/16**，完整根 `check` 九阶段及固定 catalog 的 `build:offline` 均 exit 0；合格 tgz 实际离线安装，普通 cmd/PowerShell 入口通过；安装后 Windows 真实 ConPTY **5 会话、40/40 断言**，另 6 项拒绝测试符合预期。覆盖八菜单、分页、确认/取消、不可覆盖、schema/摘要拒绝及旧数据兼容。这里引用已有实测，不声称为编写手册重新构建、重装或重测。

随仓库交付的说明：

- [发行与安装状态](local-edition-release.md)：第 9 节为当前新版安装/E2E事实，第 1–8 节保留历史，请勿照旧版命令重装。
- [既有缺口登记](local-edition-gaps.md)：第 9 节及后续追加节为当前补充；保留原状态与范围。
- [逐路径补丁账本](patch-ledger.md)：登记不等于授权、独立验收或 owner 签署。

只存在于本机忽略目录的证据（**不随 Git 克隆取得**）：

- `.artifacts/layer-34-joi/native-build-report.md`：真实构建、打包、完整 check 和离线 build。
- `.artifacts/layer-34-joi/e2e-report.md`：安装命令、包与入口绑定、普通终端及实机 E2E。
- `.artifacts/layer-34-joi/gaps.md`：历次补充缺口；原始命令日志在各报告指定目录。
- 合格 tgz 位于 `.artifacts/layer-34-joi/joi-pi-joi-1.7.0-local.2.tgz`，须单独可信交付。

**保留边界：跨平台待补。** Linux/macOS 尚未验证；历史 `dist` 缺完整构建前快照，无法追溯全部字节及删除归属，未清理未知产物。文件系统竞争、异常断电、小屏及极限输入并非全覆盖。

这不是原 38 票全部完成或完整 Coding Agent 正式发行；真实 LLM 与 owner 签署未验收。B-14/B-33 保持 `IN_REVIEW`，B-34 保持 `BLOCKED`。技术实测、说明书、Git 提交或推送均不能使这些历史状态自动升格。
