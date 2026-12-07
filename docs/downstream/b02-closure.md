# B-02 收口：check 归因与本地发行包安装

时间：2026-12-02 15:51–15:59（Asia/Shanghai）；日志另记 UTC 时间。
工作区：`I:\AI\Joi-pi`；分支 `plan-b`；HEAD / `baseline/v1.7.0`：`fb0fe823539f6d04850f6e34748c01f01f212e1f`。
Node `v24.22.3`，npm `11.19.1`，Windows / Git Bash。仅 B-02，不实施 B-03+。

## 结论

- **已验证**：真实源码构建产物的 8 个内部包 `npm pack` 全部成功；干净 consumer 安装成功（新增 123 包）；安装生成的 `pi.cmd --version` = `1.7.0`，help、离线模型列表、RPC get_state 全部退出 0。不是用 registry 上的同版本 Pi 替代下游代码。
- **已归因但未修复**：根 check 退出 1，56 个 TS2345，涉及 34 文件。所有失败文件、相关源码/catalog/锁文件相对基线无差异，log/blame 指向上游历史。按任务规则认定为 **v1.7.0 基线代码与本次水合模型数据不匹配**，不是 B-01/B-02 下游源码改动引入；不修改上游源码、不删除检查、不放宽类型。
- **未验证**：真实 TUI 交互（本机无 tmux）、真实推理（环境受限：无 provider 凭证）；无凭证 print 尝试退出 1。三平台 CI 未执行。B-02 不能标记全项绿灯，更不代表整个 Plan B 完成。
- 源码/配置/依赖补丁：**零文件**。构建与 args 94/94 复用此前未变代码的成功证据，见 [原构建记录](../plan-b-build-log.md)、`b02-evidence/build.txt`、`scoped-tests.txt`；本次未重新构建、未运行 npm test。

## 实际命令、cwd、退出码

所有子命令均在日志记录完整路径、cwd、时间戳、stdout/stderr、退出码。表中 npm 是日志中 `node <npm-cli.js>` 的简写，不更换包管理器。

| 命令 | cwd | 退出码 / 结果 | 证据（相对本页） |
|---|---|---|---|
| `npm run check` | 根目录 | 1，Biome 无修改；前置检查通过，根 tsc 56 个 TS2345 | [完整输出](b02-evidence/check/reproduce.txt) |
| `git diff --exit-code baseline/v1.7.0 -- <失败文件>`，每个文件一次 | 根目录 | 全部 0，无输出 | [provenance](b02-evidence/check/provenance.txt) |
| `git log -1 --format=fuller -- <失败文件>`，`git blame -L <首处错误行>,<首处错误行> baseline/v1.7.0 -- <文件>` | 根目录 | 全部 0 | 同上，34 文件逐项记录 |
| `git diff --exit-code baseline/v1.7.0 -- packages/ai/src packages/ai/catalog package-lock.json package.json tsconfig.json` | 根目录 | 0，无输出 | 同上 |
| `git rev-parse HEAD baseline/v1.7.0` | 根目录 | 0，两者同 SHA | 同上 |
| `npm pack --ignore-scripts --json --pack-destination I:\AI\Joi-pi\.tmp\b02-closure\tarballs` | 下表每个包目录 | 8 次均 0 | [pack 输出含文件清单](b02-evidence/install/pack.txt) |
| `npm install --prefix I:\AI\Joi-pi\.tmp\b02-closure\consumer --workspaces=false --ignore-scripts --omit=dev --no-audit --no-fund --cache I:\AI\Joi-pi\.tmp\b02-closure\npm-cache` | consumer | 0，123 包；node-domexception deprecated 警告保留，不升级依赖 | [install](b02-evidence/install/install.txt) |
| `cmd.exe /d /s /c <consumer>\node_modules\.bin\pi.cmd --version --no-extensions` | consumer | 0，1.7.0 | [最终 smoke](b02-evidence/install/smoke-final.txt) |
| 同入口 `--help --no-extensions` | consumer | 0，正常帮助 | 同上 |
| 同入口 `--list-models --no-extensions` | consumer | 0，No models available | 同上 |
| 同入口 `--mode rpc --no-session --no-extensions`，stdin 下述 JSONL 然后 EOF | consumer | 0，关联响应 success:true，正常退出 | 同上 |
| 同入口 `--print --no-session --no-extensions B02-offline-credential-free-probe` | consumer | 1，No API key found for the selected model | 同上 |
| `command -v tmux` | 根目录 | 1，未找到；不将管道终端当作真实交互测试 | [TUI 环境](b02-evidence/install/tui-environment.txt) |
| `node .tmp/b02-closure/finish.mjs` | 根目录 | 0，归档输入后清理本轮临时目录 | [cleanup](b02-evidence/install/cleanup.txt) |

RPC 输入：`{"id":"b02-install","type":"get_state"}` 加换行；断言响应 `type=response`、`command=get_state`、同 id、`success=true`。模型为 unknown，不代表可推理。

驱动命令 `npm exec --call="node .tmp/b02-closure/verify.mjs"` 首次退出 1：安装已经成功，但 Windows cmd 参数被整体引号转义成了命令名（[失败原文](b02-evidence/install/smoke.txt)）。随后 `node .tmp/b02-closure/smoke.mjs` 两次均退出 0：修正 cmd 传参后通过；第二次附加模块隔离钩子仍通过。失败未隐藏、未改变包源码。

## TS2345 归因依据与边界

首例完整错误：

```text
packages/ai/test/anthropic-thinking-disable.test.ts(114,62): error TS2345: Argument of type '"claude-sonnet-4-5"' is not assignable to parameter of type '"claude-fable-5" | "claude-fable-5-1" | "claude-fable-5-2" | "claude-haiku-4-5" | "claude-haiku-4-5-20251001" | "claude-haiku-5-5" | "claude-opus-4-5" | "claude-opus-4-5-20251101" | ... 7 more ... | "claude-sonnet-5-5"'.
```

[全部 56 个位置](b02-evidence/check/summary.json)和[全部错误原文](b02-evidence/check/reproduce.txt)可独立复核。其他示例：baseten-models.test.ts:18:30 的 GLM-5.2-Fast、context-overflow.test.ts:589:41 的 google/gemini-2.5-flash、zai-coding-plan-models.test.ts:5:49 的 glm-4.6v，均不在当前 provider 类型集合中。

首例 blame：`6129971c04d`（Mario Zechner，2026-03-22）已写入 `getModel("anthropic", "claude-sonnet-4-5")`；该文件最后提交 `5c1a2977bc5f22e497e4db4e67164bdc834d85d8`。全部 34 文件的 diff/log/blame 见 provenance。

具体链路：上游测试硬编码模型 ID → `providers/anthropic.models.ts` 从 `./data/anthropic.json` 导入值并构造 `ChatModelCatalog<typeof values, "anthropic">` → 当前水合 JSON 不含旧 ID → tsc 拒绝调用。`catalog/README.md` 明确这些 JSON 来自在线目录且 gitignored。保留了 [各 provider JSON SHA256 与 anthropic 快照](b02-evidence/check/model-data.json)，**没有**把生成数据加入版本控制，也未在历史中寻找它们。

因此不是“原始发行当天必然无法 check”的证明，而是“未改上游源码在当前水合快照下 check 失败”的证明。HEAD 就是基线且相关文件 diff 为空，无需另建 worktree 重复相同文件/命令。没有为本任务修改 catalog 或 fixture；后续需独立评审模型目录固定策略。根 tsc 失败使串联的 examples tsc / browser-smoke 尚未执行，不将前段通过误报为全 check 通过。

## 发布包边界与隔离

根 package.json 为 private monorepo，workspaces 含 `packages/*`、`apps/*` 及示例；不是发布根包。实际 CLI 包 `@earendil-works/pi-coding-agent@1.7.0`，bin.pi=`dist/bundle/cli.js`，files 包含 dist/docs/examples 等。其内部依赖为精确 `1.7.0`，不是 workspace: 协议。单包可能从 registry 拉取依赖，但不足以验证整套下游代码，所以按依赖闭包打包，沿用上游 `local-package-install.mjs` 的 file specifier + overrides 模式；没有声称单包安装失败。

打包顺序（全部 1.7.0）：schema → telemetry → ai → agent → codemode → mcp → tui → coding-agent。随后在同一次 install 中安装 8 个本地 tarball（npm 负责拓扑安装），无需先发布。

consumer 是工作区内新建目录，只写 private/type/dependencies/overrides；所有内部包均 file: tarball。验证其 lock 的 resolved、真实路径及非符号链接；保留 [consumer 清单](b02-evidence/install/consumer-package.json)、[完整锁解析](b02-evidence/install/resolution.txt)。子进程环境仅白名单 OS 必需变量，覆盖 HOME/USERPROFILE/PI_CODING_AGENT_DIR、PI_OFFLINE=1；没有继承 NODE_PATH、provider 凭证或用户 Pi 配置。第二次 smoke 用 Node 同步 resolve hook 拒绝任何 consumer 外的文件模块，仍通过，见 [模块路径](b02-evidence/install/module-resolutions.txt)。因此启动未回退使用仓库 node_modules。钩子仅验证工具，不改变发行包。

TUI 未启动：按 interactive-testing skill 先探测 tmux，不可用；当前工具非交互终端也不能替代 TUI。无凭证 print 在选择模型阶段失败，未调用真实 provider、未消费付费 token，不索要凭证。

## Tarball SHA256

临时包已按要求清理，校验值标识本次实际安装的字节，不保证重新在线构建后字节一致。原始记录：[sha256.json](b02-evidence/install/sha256.json)。文件名均为 `earendil-works-pi-<名称>-1.7.0.tgz`。

| 名称 | SHA256 |
|---|---|
| schema | `37a41ff7758ce75da128176954d0c1b4db3892a5d476ec1649dcbdb51dfd313c` |
| telemetry | `43e8a99697b3b0e3f8acc78e173d026b554dae1fac3316adba0721c914b48fcf` |
| ai | `66593fa6cf612ce709a2e438fa540be114e78803f030003f2568faca8445f0c2` |
| agent-core | `60a49caed275e32f899e14a2555caf15944f01e8505a7bf889e14fa8550b2638` |
| codemode | `423b548f690cab0800d1fccf0bb034108cf535652a5072e0bf35f84ed0a919d1` |
| mcp | `c6e771cdd17d01470f2e38295c5c29de66077fd245f3a84d98f82682b6abc977` |
| tui | `152dfd6539444d351eb6c293eb416b9dd48de0208953b822657c150fac8bb2e2` |
| coding-agent | `fa8e0b719afc7b3752fe0de98b1f4f42d0dbc570cfa8df593e5eb9b3a9f302c0` |

## 可复现命令序列

以下为本机 Git Bash、同一路径、已有构建产物的复现步骤。仅在 `.tmp/b02-closure` 不存在时开始，避免覆盖其他会话。初次安装/构建用 `npm ci --ignore-scripts`、`npm run build`（此前执行证据见原构建记录）；这些命令可能访问在线目录，未来模型快照可能不同。

```bash
cd /i/AI/Joi-pi
npm run check  # 当前已知退出 1；保留完整输出
mkdir -p .tmp/b02-closure/tarballs .tmp/b02-closure/consumer
DEST=I:/AI/Joi-pi/.tmp/b02-closure/tarballs
for pkg in schema telemetry ai agent codemode mcp tui coding-agent; do
  (cd packages/$pkg && npm pack --ignore-scripts --json --pack-destination "$DEST") || exit 1
done
# 清单内 file: 路径固定为本页工作区；迁移路径时同步修改清单。
cp docs/downstream/b02-evidence/install/consumer-package.json .tmp/b02-closure/consumer/package.json
npm install --prefix I:/AI/Joi-pi/.tmp/b02-closure/consumer --workspaces=false --ignore-scripts --omit=dev --no-audit --no-fund --cache I:/AI/Joi-pi/.tmp/b02-closure/npm-cache
sha256sum .tmp/b02-closure/tarballs/*.tgz
# 复用本次实际执行过的无凭证驱动（包含 cmd 引号修正、输入断言、隔离环境）。
cp docs/downstream/b02-evidence/install/smoke-script.txt .tmp/b02-closure/smoke.mjs
cp docs/downstream/b02-evidence/install/isolation-script.txt .tmp/b02-closure/isolation.mjs
node .tmp/b02-closure/smoke.mjs  # 退出 0；print 子进程预期 1，日志追加
# 复核并保存日志后，仅清理本次创建的 scratch：
rm -rf .tmp/b02-closure
rmdir .tmp 2>/dev/null || true  # 仅删空父目录
```

原始 verify/finish 驱动也以 `install/*-script.txt` 归档供复核；verify 首次运行存在上述 cmd 引号失败，复现安装请使用本节或最终 smoke，不将其原始失败视为包失败。日志路径含本次绝对路径；此处不做跨平台可用性承诺。

## 逐文件变更与 Git 状态

本次持久变更仅：
- 修改 `docs/plan-b-gap-register.md` 的 V-CHECK / V-INSTALL / V-RUNTIME 与停止线。
- 新建 `docs/downstream/b02-closure.md`（本页）。
- 新建证据 `docs/downstream/b02-evidence/check/`：reproduce.txt、summary.json、provenance.txt、model-data.json。
- 新建证据 `docs/downstream/b02-evidence/install/`：pack.txt、sha256.json、consumer-package.json、install.txt、resolution.txt、smoke.txt（失败）、smoke-final.txt、result.json、module-resolutions.txt、tui-environment.txt、cleanup.txt、四份 `*-script.txt`、status.txt、document-validation.txt。

上游源码、原票据、既有构建脚本、workflow、依赖和锁文件均未修改；B-03 无需收录新的源码补丁。临时 consumer/node_modules、tarballs、npm cache、驱动均已从本轮 scratch 删除，无 `.tmp/` 噪音。无 push/tag/publish/commit，无远端变更。

清理后 `git_read status`（未跟踪目录被 Git 合并显示）：

```text
## plan-b
?? .github/workflows/downstream-ci.yml
?? docs/
?? scripts/downstream/
```

文档校验退出 0：[document-validation.txt](b02-evidence/install/document-validation.txt) 记录链接可解析、8 个 SHA256 与本页一致、375 条模块解析全部位于 consumer、scratch 已清理及错误计数一致。

与开始时相同；后两类目录含既有交付，本次不删除或提交。`git diff baseline/v1.7.0` 无输出（仅说明已跟踪文件无差异，不能据此忽略 untracked 交付）。状态快照见 [status.txt](b02-evidence/install/status.txt)。
