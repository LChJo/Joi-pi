# Joi 发行与更新

Joi 的发行仓库为 [LChJo/Joi-pi](https://github.com/LChJo/Joi-pi)。Pi 的发行脚本、版本 API 和 npm 包不参与 Joi 自身更新。

## 发布新版

版本号只改 `scripts/downstream/agent-edition/package.json` 的 `version` 字段。例如，从 `1.7.0-agent.7` 改为 `1.7.0-agent.8`，提交到 `main`。如果同时升级 HarnessL3，还需更新 `dependencies.harnessl3` 和 `joiHarnessCommit`，后者指向已提交的源码版本。

`Joi release` 工作流在主干收到版本文件的变更后运行。它在 6 个原生平台构建：

| 系统 | 架构 |
| --- | --- |
| Windows | x64、arm64 |
| macOS | x64、arm64 |
| Linux | x64、arm64 |

每个平台使用 Node 24，检出指定的 HarnessL3 源码提交，应用仓库内固定的 `harness-embed.patch`，构建 Pi 的固定模型目录及 Joi，并运行检查和实包验证。这个补丁恢复原先 agent.6 包中已有的授权嵌入功能。打包时核对补丁散列值及实际源码差异，避免依赖本机未提交的修改。实包验证会安装到隔离目录，检查版本、内置 HarnessL3 和 Web 服务。所有平台通过后，工作流创建草稿 Release，上传 6 个 `.tgz` 包和 `SHA256SUMS`，核对 GitHub 所记录的摘要，再将 Release 发布为 latest。

本地打包时，将固定版本的 HarnessL3 检出到 Joi-pi 工作区之外的独立目录，应用同一补丁并执行 `npm run build`。设置 `JOI_HARNESS_SOURCE` 指向这个目录，再执行 Joi 的构建和实包验证。不要把 HarnessL3 源码检出到 Joi-pi 的 `.artifacts` 中：Joi 的依赖检查会扫描该目录中的 manifest。

发行标签为 `joi-v<version>`。已发布的版本不能用同版本覆盖。构建失败时，旧版仍可下载；修复未发布版本后从主干手动运行 `Joi release`，或修改版本文件触发新运行。若已有同名草稿指向另一个提交，先审核该草稿，再处理它。上游 Pi 的 CI 和发行工作流保留供同步，但对应任务仅在上游仓库运行。

## 客户端更新

Joi 的交互模式检查 Joi 仓库的最新 Release，并提示执行 `joi update`。更新命令只安装适配当前系统和架构的 Joi 包，下载后核对包大小及 SHA-256。命令要求当前 Joi 为可写的 npm 全局安装，并仅停止所选 Joi 配置根下的 Web 和 HarnessL3 服务。安装时禁止依赖的生命周期脚本，安装后读回实际版本。不会调用 Pi 的自更新命令或修改原 Pi 配置。

`joi update --extensions` 和 `joi update --models` 保持原有用途。`PI_SKIP_VERSION_CHECK=1` 可关闭启动检查；`PI_OFFLINE=1` 禁止 Joi 自身更新联网。旧版 Joi 不包含新更新器，需先从 Joi Release 下载匹配平台的包，运行 `npm install -g --ignore-scripts <本地包路径>`。

## 验证与范围

本合同对应将 `plan-b` 合并到 `main`、建立 Joi 自有发行渠道的需求。更新器和发行流程分别由 `test/joi/release.test.ts`、`test/joi/branding-web.test.ts` 及主干的 6 平台实包验证覆盖。发行包依赖 Node 24.12–24.x；不宣称为免 Node 的独立二进制，也未加入后台静默安装。
