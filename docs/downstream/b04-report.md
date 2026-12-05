# B-04：L3 源固定与隔离运行环境

日期：2026-12-02。范围仅 B-04；以 `docs/plan-b-tickets.md` 第 374–385 行为准，与 digest 的 B-04 摘要一致。未实施 B-08/B-11/B-21/B-23。

## 结论与逐条验收

本机 Windows 的 B-04 运行验收已获得真实证据；来源替代确认和项目级检查仍有下述缺口，不代表整个 Plan B 完成。

| 原票标准/步骤 | 实际结果 | 证据（均在 b04-evidence/） |
|---|---|---|
| 固定源、版本、许可、依赖锁 | 真实本地源干净；固定 commit `a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23`，版本 0.1.10，Apache-2.0；完整文件 SHA-256 清单 | source-head.txt、source-status.txt、source-manifest.json |
| 副本安装及构建成功 | L3 副本 `npm ci --ignore-scripts --no-audit --no-fund` 退出 0，安装 69 包；`npm run build` 退出 0，CLI/Web 均生成 | install.txt、build.txt |
| `node bin/harnessl3.mjs --help` | 退出 0，输出 HarnessL3 0.1.10；`--version` 退出 0 | help.txt、version.txt |
| 隔离根初始化成功 | 真正调用 `init --json --quiet-progress`，退出 0，`ok:true` | init.txt |
| 最小启动/健康检查 | init 自动启动本地服务；`serve status` 退出 0，`ok:true`、`state:running`，loopback 动态端口 | status.txt |
| 根优先级 `--data-dir > env > 平台默认` | 直接调用副本构建后的真实 `resolveDataRoot`：显式根优先；无显式根用 env；移除 env 后落入被隔离的平台默认根 | precedence.json、tests.txt |
| 真实根未被写入 | 平台真实根及源 `.harness`、`.harness-local` 前后内容+元数据哈希相同；共 787、6、2490 个常规文件；符号链接只 hash 链接文本，不追随目标 | real-root-hashes.json |
| 清理可用 | `serve stop` 退出 0；删除运行根，保留固定副本/依赖/归档；随后重建空目录与测试 Git 边界，当前服务已停止 | stop.txt、cleanup.txt |
| baseline 包含 hash/许可/Node | 已交付，实际 Node v24.22.3 | ../l3-baseline.md |

## 来源与获取

- 本地只读源：`I:/AI/HarnessL3`；仓库 URL：https://github.com/LChJo/HarnessL3 ，origin 为 SSH 同址。
- 实际执行 `git rev-parse HEAD`、`git status --porcelain=v1 --untracked-files=normal`、`git archive --format=tar --output=<工作区内归档> <commit>`，并解包。没有远端下载、tag、push、publish、commit；没有复制原源的 node_modules、构建物或未跟踪用户数据。
- 归档：`.artifacts/b04/harnessl3-source.tar`，SHA-256 `e789dda61e9515ddce488b3ba1b7631cda46da76d883ffabf255b4e8ef5e045c`。
- 所有跟踪文件均与固定 commit blob 校验；Git 导出属性可能转换换行，清单同时记录源工作树/副本/blob 字节 hash，差异只允许 CRLF/LF。关键 package/lock hash 见 l3-baseline。
- 取源/校验总日志：b04-snapshot*.txt、b04-verify*.txt。最初 tar 使用 Windows 盘符被 GNU tar 解释为远程路径，退出 128，改为相对路径后解包退出 0。最初严格字节比较因换行转换失败，随后增加三方 hash 和仅换行等价校验，没有忽略代码差异。

## 目录与环境

所有本任务持久写入均在 `I:/AI/Joi-pi` 内。相对于工作区：

```text
.artifacts/b04/
  harnessl3-source.tar     固定原始归档，保留
  dist/source/            真源码副本、node_modules、build/，保留
  data/                   HARNESSL3_HOME；与测试 worktree 是兄弟目录
  worktree/               唯一允许注册的测试工作区，独立 .git
  config/                 APPDATA、XDG_CONFIG_HOME、npm/git 配置根
  cache/                  XDG_CACHE_HOME、npm_config_cache
  home/                   HOME、USERPROFILE
  temp/                   TEMP、TMP、TMPDIR
  platform/               LOCALAPPDATA、XDG_DATA_HOME（默认根验证用）
  explicit/               显式 data-dir 优先级验证用
```

现有 `.gitignore` 的 `.artifacts/`、`dist/`、`node_modules` 已覆盖全部大体积副本、运行数据、缓存，因此未改 `.gitignore`。放在 `dist/source/` 也是为了让现有递归依赖检查不将外来固定源码当成 Pi 自身依赖。

子进程环境只继承 PATH、SystemRoot、COMSPEC 等 OS 必需项，不继承 provider key、代理凭证、原 HARNESSL3_HOME 或用户配置。Git 禁止系统配置，global 配置定位到隔离 config；npm user/global config 与缓存亦隔离。运行时服务令牌只存在忽略的运行根，本任务不读取/输出其 descriptor，不记录 Web 登录 URL。

这是应用级路径与环境隔离，不是容器/OS 文件系统权限沙箱；安装需要 registry 网络，服务仅 loopback。测试不会对真实根发起命令，只只读流式计算前后 hash；此证据不覆盖其他未指定自定义数据根或链接目标。

## 可复现命令与退出码

从 Pi 仓库根运行，先确认 Node 为 24.12–24.x，Git、tar、npm 可用；不要在外部 L3 源内执行安装/服务命令。

```sh
# 全新环境：源 HEAD 必须仍等于固定 commit，工作树必须干净
node tools/l3/manage.mjs snapshot
# 已有副本：复核，不覆盖固定副本
node tools/l3/manage.mjs verify
node tools/l3/manage.mjs install
node tools/l3/manage.mjs build
node tools/l3/manage.mjs init
node --test tools/l3/environment.test.mjs tools/l3/health.test.mjs
# 独立清理入口，服务先停止；保留副本及归档
node tools/l3/manage.mjs cleanup
# 清理后重建空环境（不会再次下载/构建）
node tools/l3/manage.mjs init
```

成功重试的源校验、install、build、测试退出码均为 0；测试 4/4 通过。health 测试内实际执行 help/version/init/status/stop，均为 0，保存 stdout/stderr；其 finally 完成清理再初始化空目录。初始化只代表机械脚手架，不表示完成项目语义模型维护。

脚本作为可跟踪交付（未 git add/commit）：`tools/l3/environment.mjs`、`tools/l3/manage.mjs`、`tools/l3/environment.test.mjs`、`tools/l3/health.test.mjs`。证据和两份报告同样可跟踪；`.artifacts/` 产物只本地保留，不纳入提交。

TDD：先运行缺少模块/构建物的测试取得失败（environment-red.txt、health-red.txt）；再实现隔离和真实构建。嵌套 Git 边界测试先失败（git-boundary-red.txt），最小实现后通过。审计曾遇到大文件读取限制及符号链接，改为流式哈希、记录链接而不追随。真实 init 曾返回 INVALID_ARGUMENT/退出 2：L3 将嵌套测试目录识别为外层 Pi，数据根与工作树重叠；建立测试专属空 Git 仓库后修复，未修改 L3/Pi 业务源码。

## 可追溯决策

| ID | 选项 | 本次选择与理由 | 状态 |
|---|---|---|---|
| B04-D1 源 | 浮动本地工作树 / npm 包 / 固定 commit 归档 | 固定现有干净仓库 commit；符合票据给定本地源，保留全部真实源码且无需假定可发布包 | 本地采用；待 owner 确认与历史 H 快照的关系 |
| B04-D2 版本/Node | 升级 L3 / 0.1.10；独立 Node / 当前 Node | 保持 0.1.10，当前 v24.22.3 满足源约束，不改 Pi 工具链 | 已记录 |
| B04-D3 路径 | 外部临时根 / 工作区内兄弟根 | 工作区内 `.artifacts/b04`；源只读、测试数据与测试 Git 根分离，不触碰真实根 | 按本任务写边界选择 |
| B04-D4 隔离级别 | 仅 HARNESSL3_HOME / 完整用户路径与凭证过滤 / 容器 | 用户路径全面隔离+环境 allowlist；不引入未经要求的容器依赖；不宣称 OS 强隔离 | 当前可逆方案；发布隔离级别待 owner 确认 |
| B04-D5 固定副本 | 下游分支 / Git archive | archive+完整 hash 清单；不建立 tag/commit，不改外部仓库；build-info 无 commit 用独立清单补足 | 已记录 |

## B-08 接口与边界

B-08 可导入 `layout`、`isolatedEnvironment`、`initialize`，获取副本/数据/配置/测试工作区的绝对路径；使用副本 CLI 和 `.artifacts/b04/data`，不得改为真实根。可参考 precedence.json、source-manifest.json、init/status 日志。当前清理后的 data 根为空，B-08 需自行在此隔离环境重新 init 并保留自己的核验证据。

本票不对 loose/packed 布局作结论，不迁移数据，不实现 L3 client、skills 种子、备份；HARNESS_SKILLS_ROOT 未设置，不替后续 ticket 做根格式决策。

## 剩余缺口

1. 原 H 报告选定 hash 不在当前材料中，不能证明本提交就是当时快照；待 owner 确认 D1。当前已独立固定可用源，不阻塞隔离验证。
2. 根 `npm run check` 退出 1，完整输出 root-check.txt：格式检查无修改，依赖/运行时导入/相对导入/entry graph/install-lock 检查通过，之后仍是已有模型 ID TS2345（与 B-02 已登记类别一致）。未修改 packages 源码或放宽检查，不能声称项目级 check 通过。
3. 仅本机 Windows 实际执行；无跨平台/浏览器交互/业务链路验收。未运行仓库级 npm ci/build，未动并行任务的 `.github`、`scripts/downstream`、gap register。
4. 归档与安装构建产物保存在忽略目录；异机复现需取得同一 commit 或保留的归档，并按清单校验，不能只搬报告声称源码已交付。
