---
name: joi-harness-update
description: 从独立 HarnessL3 仓库同步 Joi-pi 内置引擎，或用同一提交更新本机 HarnessL3 运行时 skill、独立 CLI 和 Joi-pi。适用于双仓库提交、三处联动更新和版本一致性核验。
---

# 同一份 HarnessL3 更新三处

先读两仓库的 `AGENTS.md`、HarnessL3 的 `INSTALL.md` 和 Joi-pi 的 `docs/downstream/joi-release.md`。分别确认用户授权的提交、本机安装和推送范围，复用已有授权。只要求同步时保留现有全局安装，默认不推送、不发布、不改版本号。

1. **提交引擎**。核对两个工作区状态。引擎源码和运行时 skill 只改 HarnessL3。完成构建、定向测试、模型与证据更新和范围核验，按路径提交。记录完整 HEAD，确认工作区干净。已有目标提交可直接复用。
2. **同步 Joi-pi**。在 Joi-pi 根运行 `npm run harness:sync`，默认读取相邻的 `../HarnessL3`，也可指定 `JOI_HARNESS_SOURCE`。核对 `scripts/downstream/agent-edition/package.json` 的 `joiHarnessCommit`、`joiHarnessSha256` 和同目录 `harnessl3.tgz`。其余命令只用入库归档。执行 `npm run harness:check`、`npm run build:offline`、`npm run check:patch-ledger`、`npm run check`、相关定向测试和 `npm run release:joi:verify -- .artifacts/joi-verified-<新目录名>`。核对实包回读及隔离服务结果。完成 Joi 模型和范围核验，将归档、清单及本次相关修改一起提交，提交信息写明完整引擎 HEAD。
3. **保护现状**。核对实际 PATH、npm 全局 prefix、两套服务和数据根。项目外保存旧包、Joi 完整安装树与命令入口、更新前服务状态和已有任务的 UTF-8 完整 `task handoff`。保留用户配置、技能库和历史。只通过对应旧入口正常停止将要更新的服务，遇到占用等原实例排空。
4. **独立 CLI 和宿主 skill**。按 INSTALL 的本地包流程，直接使用第 2 步的 `harnessl3.tgz`，禁止重新下载或另行打包。安装后运行已装包的 `scripts/install-agent-skills.mjs` 并核对 Codex 和 Claude Code 的全部运行时文件。执行 `scripts/verify-install.mjs --mode full --expected-commit <引擎HEAD>`，有交接记录时加 `--handoff-before`。复验裸命令、服务、RPC、隔离任务及历史比较。
5. **本机 Joi-pi**。核对 `package-readback.json` 的 tgz 路径和 SHA-256。用 `joi web stop` 和 `joi harness serve stop` 停止对应实例，再用 `npm install -g --ignore-scripts <已验Joi包>` 安装。读回实际包和命令入口，验证 `joi --version`、`joi web status` 和 `joi harness project list --json`。不要输出 Web 访问凭证。
6. **对账**。比较 `harnessl3 serve status --json` 和 `joi harness serve status --json` 的 `build.sourceCommit`、`runtimeHash` 与第 2 步归档，要求构建干净、服务实例和数据根独立。分别报告两个提交、三处结果、备份和未验证范围。失败时保留现场，核对实际安装后再恢复，禁止强杀、删锁、清历史或盲目重试。
