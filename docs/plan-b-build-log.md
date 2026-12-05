# B-02 下游构建与 CI 执行记录

日期：2026-12-02。执行根：`I:/AI/Joi-pi`，Windows 11 AMD64，Git Bash。基线：官方 Pi v1.7.0，HEAD `fb0fe823539f6d04850f6e34748c01f01f212e1f`，分支 `plan-b`。

## 结论与范围

- **可安装：已实测源码工作区依赖安装成功**，不是已发布安装包或全局 CLI 安装验证。
- **可构建：已实测成功**，包括上游 `validateExternalImports`。不是单文件：实际 bundle 是入口、共享 chunk、懒加载实现共 89 文件。
- **可运行：已实测非交互 CLI/RPC 启动成功**；未验证 TUI、真实模型推理或 Plan B 完整业务。
- **B-02 未完整闭环**：根 `check` 失败，三平台 CI 未远程运行。不得据本记录宣布 CI 绿或整个项目完成。
- 未 push、发布、提交、打 tag，未做 B-03+，未修改票据原文、核心源码、包清单或锁文件。

## 实际约束核对

B-02 原文第 348–359 行和 digest 第 81–92 行要求 `npm ci --ignore-scripts && npm run build && npm run check`。源码根清单**无 packageManager 字段**；`pnpm: 11.15.1` 是 devDependency，不是包管理器声明。上游 CI 同样使用 npm。因此按用户要求的「冲突执行票据原文」采用 npm，没有运行系统 pnpm 或 corepack enable。

Node `v24.22.3`，npm `11.19.1`，Corepack `0.36.0`；`git config --get core.longpaths` 为 `true`。完整输出见 [environment.txt](downstream/b02-evidence/environment.txt)。根 Node 要求 `>=22.19.0`；安装时 p3 workspace 报 `>=26.3.1` engine 警告，本票不构建或修改 p3。

## 命令、结果与耗时

各命令均从根执行，除注明外。耗时为 Bash `time` 的 real；输出合并 stdout/stderr，经 `tee` 完整保存，`PIPESTATUS[0]` 记录真实退出码。`.log` 被上游忽略，另复制为同名 `.txt`，便于归档。

| 命令 | 退出码 | 耗时 | 完整记录 |
|---|---:|---:|---|
| `npm ci --ignore-scripts` | 0 | 27.109 秒 | [install.txt](downstream/b02-evidence/install.txt) |
| `npm run build` | 0 | 31.247 秒 | [build.txt](downstream/b02-evidence/build.txt) |
| `node scripts/downstream/smoke.mjs` | 0 | 1.391 秒 | [smoke.txt](downstream/b02-evidence/smoke.txt) |
| `npm exec -- node scripts/downstream/build.mjs`（不再推荐） | 0，但触发不期望的包下载 | 33.384 秒 | [downstream-build.txt](downstream/b02-evidence/downstream-build.txt) |
| `npm run check` | **1** | 52.323 秒 | [check.txt](downstream/b02-evidence/check.txt) |
| `cd packages/coding-agent && node ../../node_modules/vitest/dist/cli.js --run test/args.test.ts` | 0，94/94 通过 | 1.147 秒 | [scoped-tests.txt](downstream/b02-evidence/scoped-tests.txt) |
| `npm exec --call="node scripts/downstream/build.mjs"`（最终包装） | 0 | 25.898 秒 | [downstream-build-fixed.txt](downstream/b02-evidence/downstream-build-fixed.txt) |
| `node scripts/downstream/smoke.mjs`（最终重建后） | 0 | 未单独计时 | [smoke-final.txt](downstream/b02-evidence/smoke-final.txt) |

临时 `.artifacts/b02-inspect.mjs` 使用已安装的 yaml 解析 workflow、断言三平台矩阵，并用 fs/crypto 计算产物数量、体积与 SHA-256，执行 `node .artifacts/b02-inspect.mjs` 退出码 0；已删除临时脚本，结果保留在 [artifacts.txt](downstream/b02-evidence/artifacts.txt)。这只是本地结构验证，不是 GitHub Actions 验证。

### 异常与处理

1. 安装成功但有 p3 engine 警告及 prebuild-install/node-domexception 弃用警告。未运行生命周期脚本，未改依赖；不能说零警告。
2. 首次包装命令提示 `npm warn exec The following package was not found and will be installed: node@26.13.1`。npm 将 `node` 当成待解析包，这是非预期行为；未将该包加入项目清单/锁文件。包装调用已改为 `npm exec --call="node scripts/downstream/build.mjs"`，最终重跑无下载提示。临时 npm 缓存可能留存该包，不用于交付或 CI；未执行宽泛缓存删除。
3. 根 check：Biome 检查 2717 文件、无修改；pinned-deps、runtime-deps、ts-imports、entry-graphs、install-lock 均通过。随后根 tsc 失败，示例：
   ```text
   packages/ai/test/anthropic-thinking-disable.test.ts(114,62): error TS2345:
   Argument of type '"claude-sonnet-4-5"' is not assignable ...
   packages/ai/test/baseten-models.test.ts(18,30): error TS2345:
   Argument of type '"zai-org/GLM-5.2-Fast"' is not assignable ...
   ```
   多个上游测试/示例引用的模型 ID 与现有目录类型不符。构建进行了真实在线目录生成，git 状态仍无已跟踪源码差异，不能简单归因于本次生成改变源码。建议独立审查 catalog 定义与测试数据策略；不在本票大量替换模型、删测试、放宽类型或手改 generated 文件。后续 examples tsc/browser-smoke 因 `&&` 未执行，不能宣称通过。

## 构建产物

完整逐包大小和 bundle 文件 SHA-256 见 [artifacts.txt](downstream/b02-evidence/artifacts.txt)。输出在本机保留，按上游 `.gitignore` 不提交。

| 路径 | 文件数 | 字节 |
|---|---:|---:|
| `packages/coding-agent/dist`（含 bundle） | 1154 | 20106679 |
| `packages/coding-agent/dist/bundle` | 89 | 10113430 |
| `packages/ai/dist` | 916 | 4572710 |
| `packages/agent/dist` | 24 | 251559 |
| `packages/tui/dist` | 188 | 2248372 |

其余实际构建目录：`packages/{telemetry,schema,chord,codemode,mcp,durable,env}/dist`。CLI 是 `packages/coding-agent/dist/bundle/cli.js`，不能只复制该入口当成独立发行物；需其 chunk、资产及上游允许的外部依赖。

构建日志末尾：`Built packages\\coding-agent\\dist\\bundle (89 files, 9.6 MiB)`。脚本内部 `validateExternalImports` 已实际执行，非单独虚构的验证命令。

## 冒烟输出与隔离

脚本用工作区 `.artifacts/downstream-smoke-*` 独立临时目录作为 cwd、HOME/USERPROFILE 和 agent-dir；只传 OS 必需环境变量，`PI_OFFLINE=1`，禁扩展。不继承 provider 凭证，不配置 provider，不发送 prompt；每个进程超时 30 秒，结束删除自身临时目录。

实际子命令均加 `--no-extensions`，均退出码 0：

- `node packages/coding-agent/dist/bundle/cli.js --version` → `1.7.0`。
- `node packages/coding-agent/dist/bundle/cli.js --help` → `pi - AI coding assistant ...`，包含 `--mode`。
- `node packages/coding-agent/dist/bundle/cli.js --list-models` → `No models available. Use /login ...`，断言空凭证场景，不表示供应商可调用。
- `node packages/coding-agent/dist/bundle/cli.js --mode rpc --no-session`：stdin 输入 `{"id":"b02","type":"get_state"}` 后 EOF；返回 `{"id":"b02","type":"response","command":"get_state","success":true,...}`，状态含 `isStreaming:false`、`messageCount:0`，正常退出。

无模型 warning 是有意隔离的预期输出，stdout/stderr 均保留。

## 下游骨架与复现

新增：
- `.github/workflows/downstream-ci.yml`
- `scripts/downstream/build.mjs`
- `scripts/downstream/smoke.mjs`

复用上游 action 固定 SHA；三平台矩阵，Windows checkout 前设置 longpaths，npm 缓存，build→check→指定上游 args 测试→冒烟，always 归档产物/失败日志。为避免网络目录生成造成陈旧产物误用，不恢复 dist 缓存，改用 artifact 保存。当前 check 阻塞，远程执行也可能在冒烟之前失败；未配置任何发布权限。

复现（Node 24.22.3、npm 11.19.1，从仓库根）：
```sh
npm ci --ignore-scripts
npm exec --call="node scripts/downstream/build.mjs"
npm run check
# 当前 check 已知失败；以下可独立执行，不能掩盖 check 的失败。
(cd packages/coding-agent && node ../../node_modules/vitest/dist/cli.js --run test/args.test.ts)
node scripts/downstream/smoke.mjs
```
在线 build 访问公共模型目录，不需要凭证；网络目录随时间变化，不能保证未来字节级一致。正式发行与锁定策略属于后续票。本票回滚只移除上述三个新增文件，不删用户数据或共享依赖目录。
