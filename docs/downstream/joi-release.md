# Joi 发行与更新

Joi 的发行仓库为 [LChJo/Joi-pi](https://github.com/LChJo/Joi-pi)。Pi 的发行脚本、版本 API 和 npm 包不参与 Joi 自身更新。

[Joi SDK](joi-sdk.md) 使用独立版本号和 `Joi SDK release` 工作流。四个库以 `joi-sdk-v<version>` 标签一起发布，保留 CLI 的 latest 标记。`pi-harness` 通过 `src/joi/sdk.ts` 默认启动 Joi 工作流和配置服务，并内嵌与 CLI 共用的 HarnessL3 归档；`pi-agent` 通过 `src/joi/sdk-agent.ts` 提供相同能力但移除 HarnessL3。本文其余步骤仅适用于 CLI。

## 发布新版

版本号只改 `scripts/downstream/agent-edition/package.json` 的 `version` 字段。例如，从 `1.7.0-agent.7` 改为 `1.7.0-agent.8`，提交到 `main`。升级 HarnessL3 时用下方同步命令生成依赖版本、提交号和包摘要。同步本身不会提升 Joi 版本。

`Joi release` 工作流在主干收到版本文件的变更后运行。它在 6 个原生平台构建：

| 系统 | 架构 |
| --- | --- |
| Windows | x64、arm64 |
| macOS | x64、arm64 |
| Linux | x64、arm64 |

每个平台使用 Node 24 和系统 tar，校验仓库内的 HarnessL3 包，构建 Pi 的固定模型目录及 Joi，并运行检查和实包验证。打包时先核对归档摘要，再核对提交号、版本、运行时代码和锁文件指纹。实包验证会安装到隔离目录，检查版本、内置 HarnessL3 和 Web 服务。所有平台通过后，工作流创建草稿 Release，上传 6 个 `.tgz` 包和 `SHA256SUMS`，核对 GitHub 所记录的摘要，再将 Release 发布为 latest。

## 同步 HarnessL3

只有升级内置版本时才需要独立仓库。先在 HarnessL3 仓库按锁文件准备依赖，完成测试并提交。回到 Joi-pi 根目录，使用 Node 24.12–24.x 运行以下命令。默认源码目录为相邻的 `../HarnessL3`，也可通过 `JOI_HARNESS_SOURCE` 指定。

```powershell
npm run harness:sync
npm run harness:check
npm run build:offline
npm run release:joi:verify -- .artifacts/joi-harness-proof
```

同步命令要求独立仓库工作区干净，调用其构建脚本，并将 CLI、Web、技能、合同和锁文件打成 `scripts/downstream/agent-edition/harnessl3.tgz`。将归档与同目录的 `package.json` 一起提交，在提交信息中写入 HarnessL3 提交号。回退时一起恢复这两个文件。常规构建与打包跳过第一行，不读取独立仓库。打包按目标平台运行 `npm ci --omit=dev --ignore-scripts`，仍需 npm 缓存或网络。可通过 `JOI_HARNESS_NPM_CACHE` 选择缓存，隔离实包验证每次使用新目录。

本机独立 CLI 可直接使用同一份 tgz 作为安装源。显式授权升级时，按 HarnessL3 INSTALL 的备份、服务交接、技能与完整验证流程进行，并对比独立服务及 `joi harness serve status --json` 的 `build.sourceCommit` 和 `build.runtimeHash`。Joi 通过验证后的 Joi 实包单独安装。同步命令不改全局安装、服务或两套数据目录。

## 发布结果

发行标签为 `joi-v<version>`。已发布的版本不能用同版本覆盖。构建失败时，旧版仍可下载；修复未发布版本后从主干手动运行 `Joi release`，或修改版本文件触发新运行。若已有同名草稿指向另一个提交，先审核该草稿，再处理它。上游 Pi 的 CI 和发行工作流保留供同步，但对应任务仅在上游仓库运行。

## 客户端更新

Joi 的交互模式检查 Joi 仓库的最新 Release，并提示执行 `joi update`。更新命令只安装适配当前系统和架构的 Joi 包，下载后核对包大小及 SHA-256。命令要求当前 Joi 为可写的 npm 全局安装，并仅停止所选 Joi 配置根下的 Web 和 HarnessL3 服务。安装时禁止依赖的生命周期脚本，安装后读回实际版本。不会调用 Pi 的自更新命令或修改原 Pi 配置。

`joi update --extensions` 和 `joi update --models` 保持原有用途。`PI_SKIP_VERSION_CHECK=1` 可关闭启动检查；`PI_OFFLINE=1` 禁止 Joi 自身更新联网。旧版 Joi 不包含新更新器，需先从 Joi Release 下载匹配平台的包，运行 `npm install -g --ignore-scripts <本地包路径>`。

## 验证与范围

本合同对应将 `plan-b` 合并到 `main`、建立 Joi 自有发行渠道的需求。更新器和发行流程分别由 `test/joi/release.test.ts`、`test/joi/branding-web.test.ts` 及主干的 6 平台实包验证覆盖。发行包依赖 Node 24.12–24.x；不宣称为免 Node 的独立二进制，也未加入后台静默安装。
