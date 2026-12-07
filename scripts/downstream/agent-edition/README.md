# Joi agent 隔离实包

此目录是新 agent 发行配方，旧 `local-edition` 菜单与全局安装保留。合同：[joi-agent-contract.md](../../../docs/downstream/joi-agent-contract.md)。

从 agent.7 起，Joi 使用独立的 GitHub Release 更新渠道。版本号、主干 CI 和各平台发行包说明见 [Joi 发行与更新](../../../docs/downstream/joi-release.md)。下文记录的是 agent.4 及以前的发行历史。

## agent.4：内置 HarnessL3（当前发行）

`@joi-pi/joi@1.7.0-agent.4` 将 HarnessL3 0.1.10 的 CLI、构建后的 Web 与生产依赖作为 npm bundled dependency 纳入同一个包。默认使用相邻的 `../HarnessL3` 源码；也可通过 `JOI_HARNESS_SOURCE` 显式选择实际源码目录。先在该目录运行 `npm run build`，再在本仓库运行 `npm run build:offline` 和 `verify-release.mjs <新证据目录>`。打包从 HarnessL3 锁文件执行 `npm ci --omit=dev --ignore-scripts`，可用 `JOI_HARNESS_NPM_CACHE` 指定 npm 缓存；不从全局命令定位运行组件。`UPSTREAM.json` 记录源码、锁与运行时指纹。当前需要 Node 24.12–24.x。

安装后 `joi harness --help` 与 `joi harness serve status --json` 使用包内 CLI。内置组件数据为所选 Joi 配置根下的 `harnessl3/`，独立于系统 HarnessL3；不会迁移旧项目、历史或系统技能。`/web` 的 HarnessL3 子标签按需启动该服务；显式 `joi harness serve stop` 可停止它。隔离实包验证覆盖任务创建、上下文选择、存档技能原文、真实嵌入页面及任务交接。下面的 agent.1/agent.2 内容为历史配方与交接记录。

在仓库根使用既有工具链：

```powershell
npm run build:offline
node scripts/downstream/agent-edition/pack.mjs
```

默认产物位于新的 `.artifacts/joi-agent-package/`，已有目录会被拒绝。当前配方身份 `@joi-pi/joi@1.7.0-agent.2`；bin `joi` 指向真实 Pi CLI 薄装配。旧 `1.7.0-agent.1` tgz 保留，不覆盖旧发行身份。仅打包，不安装或修改全局入口。

用新的工作区内 consumer 根隔离安装 tgz，明确 `--ignore-scripts`，npm cache 和 prefix 也指定在 `.artifacts` 内。安装阶段需要满足三个精确外部依赖：jiti、photon-node、quickjs-wasi；它们均沿当前 Pi 版本。离线安装前须已有对应缓存，不得把缓存缺失当作验证通过。

安装后在 `packages/coding-agent` 运行本次 CLI 驱动；驱动从实包 manifest 找 `bin.joi`，cwd、配置、临时项目和输入输出均隔离，faux 扩展来自本次测试代码。实包不包含测试 fixture，也不靠源码解析 runtime：

```powershell
$env:JOI_TEST_PACKAGE_DIR = 'I:\AI\Joi-pi\.artifacts\YOUR-CONSUMER\node_modules\@joi-pi\joi'
node ../../node_modules/vitest/dist/cli.js --configLoader native --pool threads --run test/joi/cli.test.ts
Remove-Item Env:JOI_TEST_PACKAGE_DIR
```

不设置该变量时验证当前 unbundled dist；这不是实包证据。驱动检查真实 read/write 工具、扩展参数、JSON/RPC stdout、网页 API 保存后新 agent 生效、CLI/项目覆盖、会话继续/fork、并发复用和 CLI 退出后后台存活。

用户入口示例（只对显式隔离根）：

```powershell
joi --agent-dir I:\AI\Joi-pi\.artifacts\YOUR-CONFIG
joi web status --agent-dir I:\AI\Joi-pi\.artifacts\YOUR-CONFIG
joi web stop --agent-dir I:\AI\Joi-pi\.artifacts\YOUR-CONFIG
```

打开 status 返回的认证地址；token 在 URL fragment，页面交换 HttpOnly 会话后移除。网页保存默认思考级别，经确认后下次启动生效。不要将认证地址贴入公开日志。

报告实际构建、安装、包 SHA、运行环境及 Windows 真终端取消/退出结果。遇到环境错误须保留失败记录；不把 unbundled、非 TTY 或源码 cwd 运行升格为完整实包/终端验收。

## agent.2：模型网络与隔离发行续跑

`/llm` 从当前 agent 根重载网络，显示网络名、供应商、稳定 ID、endpoint 及模型。确认前重新读取修订；配置变化会要求重开选择器。选择调用原生会话 `setModel()`，立即生效并记录到当前会话，恢复会话时可重新加载同一网络；不改 settings 默认模型或 Pi 凭据。已有 `/model` 保留。正在响应时拒绝刷新/切换；无配置、损坏或无认证时引导 `/web`。刷新后取消选择时，过时的 endpoint/协议或已删除模型会在发请求前拒绝，提示重新选择。

新脚本只写工作区新目录，执行现有 pack、离线禁脚本安装、全部包文件读回、真实入口版本、常驻后台身份及 HTML/JS 字节核对，最后认证停止自己的后台。它不操作正式安装、正式配置或用户后台，也不代替 `/llm` 交互端到端驱动：

```powershell
$env:TEMP = 'I:\AI\Joi-pi\.artifacts\joi-llm-20261206'
$env:TMP = $env:TEMP
npm run build:offline
if ($LASTEXITCODE -ne 0) { throw 'Build incomplete; do not pack old dist' }
node scripts/downstream/agent-edition/verify-release.mjs 'I:\AI\Joi-pi\.artifacts\joi-agent-release-agent2'
if ($LASTEXITCODE -ne 0) { throw 'Release verification incomplete; inspect the reported directory' }
```

目标目录必须全新。预期 tgz 是该目录下 `package/joi-pi-joi-1.7.0-agent.2.tgz`；只有实际成功后的 `package-readback.json` / `result.json` 才是本次包证据。脚本复用 `.artifacts/joi-incremental-20261206/npm-cache` 的只读副本和三个精确依赖，不使用真实 key，不联网安装。启动隔离新包：

```powershell
& 'I:\AI\Joi-pi\.artifacts\joi-agent-release-agent2\consumer\node_modules\.bin\joi.cmd' --agent-dir 'I:\AI\Joi-pi\.artifacts\joi-agent2-try'
```

本轮执行结果与尚存环境缺口见 [实施报告](../../../docs/downstream/joi-agent-implementation-report.md) 的“网页模型网络到 /llm 联调”节。配方版本不是已产包证明，当前全局不会因源码或隔离安装而升级。

## 正式更新交接（本轮不执行）

1. 只读核对 `Get-Command joi -All`、实际 npm prefix 和已安装 `package.json`。本轮只读观察是 `@joi-pi/joi@1.7.0-agent.1`，三个 shim 指向 `dist/bundle/joi-cli.js`。新旧 name/bin 相同，新包版本必须为 `1.7.0-agent.2`，SHA 必须等于本次 `package-readback.json`；缺新包或任一身份漂移即停。不要运行旧故障 apply、修旧 journal、删锁或复用旧 operation。
2. 等新包所有必需验证完成后，在新的工作区操作目录保存当前完整 Joi 包树（含嵌套依赖）和三个 shim，并逐文件读回校验。保留旧 tgz `.artifacts/joi-incremental-20261206/package/joi-pi-joi-1.7.0-agent.1.tgz`，SHA-256 `e7190ddb4ae01543d96a261d525df16bc562535e08e4faedd89357a6a1a59c11`。用户正式后台仍使用旧代码；更新前须在实际可用且获准的本机通道通过旧发行身份校验后停止对应后台，否则新版本会拒绝复用旧版本实例。本轮没有执行此步骤。
3. 只在具备该外部目标写权限的独立执行通道更新下述实际 prefix；cache、空 npmrc、TEMP、日志均使用新的工作区 operation。下列是命令形状，`$op` 必须是新建并已完成备份校验的实际目录，`$new` 来自本次成功实包，不能指向旧 tgz：

```powershell
$prefix = Join-Path $env:USERPROFILE 'AppData\Roaming\npm'
$new = 'I:\AI\Joi-pi\.artifacts\joi-agent-release-agent2\package\joi-pi-joi-1.7.0-agent.2.tgz'
# $op 已具有已验备份、缓存副本、空 user.npmrc/global.npmrc 和 temp 子目录。
npm install --global --prefix "$prefix" --offline --ignore-scripts --no-audit --no-fund --no-update-notifier --cache "$op\cache" --userconfig "$op\user.npmrc" --globalconfig "$op\global.npmrc" "$new"
```

4. npm 非零时先只读核对部分安装状态，禁止重放。成功时读回新 manifest、全包文件与三个 shim，再用新全局入口和一个新的工作区配置根 smoke；确认后才在正式 `~/.joi/agent` 运行 `joi`。不迁移 Pi 数据，保留旧菜单及数据。正式环境出现新 UI 须以这次实际运行另行记录。
5. 回滚必须先确认当前仍完全是此次新包/三个 shim、备份完整且无其他写入者，并认证停止本次实例。保留新安装树作诊断，在精确目标缺席时恢复已验完整旧包树与三个 shim，再全量读回；禁止覆盖未知改动、卸载整个 prefix 或删除正式配置。旧发行不理解新增模型网络时，配置文件仍保留；它不参与旧版会话默认值。新包未生成或隔离更新未演练时，不把这份交接说明记作升级/回滚通过。
