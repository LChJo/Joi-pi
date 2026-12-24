# Joi SDK

Joi SDK 通过 GitHub Release 同时提供四个同版本的 Node.js ESM 包。

| 包名 | 用途 | 同版本依赖 |
| --- | --- | --- |
| `@joi-pi/pi-harness` | 创建 Joi 编程会话，内嵌 HarnessL3、任务工作流和配置服务 | `pi-agent-core`、`pi-ai` |
| `@joi-pi/pi-agent` | 与 `pi-harness` 相同，但不含 HarnessL3 | `pi-agent-core`、`pi-ai` |
| `@joi-pi/pi-agent-core` | 运行 Agent 循环，管理消息和工具调用 | `pi-ai` |
| `@joi-pi/pi-ai` | 管理模型、提供商和流式请求 | 无 |

## 安装

使用 Node.js 24.12 至 24.x 和 npm。在 [Joi-pi Releases](https://github.com/LChJo/Joi-pi/releases) 选择已发布的 `joi-sdk-v<version>` 标签。CLI 的 latest 链接不会指向 SDK。以下命令以 `0.2.1` 为例，需等该标签发布后才能下载。0.2.0 及更早版本使用 `@joi-pi/pi-coding-agent`；0.2.1 起该包拆分为 `pi-harness` 和 `pi-agent`。

```bash
v=0.2.1
gh release download "joi-sdk-v$v" --repo LChJo/Joi-pi --dir vendor/joi
(cd vendor/joi && sha256sum -c SHA256SUMS) &&
npm install --ignore-scripts "./vendor/joi/pi-ai-$v.tgz" "./vendor/joi/pi-agent-core-$v.tgz" "./vendor/joi/pi-agent-$v.tgz" "./vendor/joi/pi-harness-$v.tgz"
```

macOS 可用 `shasum -a 256 -c SHA256SUMS` 校验。Windows PowerShell 可用以下命令。

```powershell
$v = '0.2.1'
gh release download "joi-sdk-v$v" --repo LChJo/Joi-pi --dir vendor/joi
if ($LASTEXITCODE) { throw '下载失败' }
foreach ($name in 'pi-ai', 'pi-agent-core', 'pi-agent', 'pi-harness') {
    $file = "$name-$v.tgz"
    $hash = (Get-FileHash "vendor/joi/$file" -Algorithm SHA256).Hash
    if ((Get-Content vendor/joi/SHA256SUMS) -notcontains "$hash  $file") { throw "$file 校验失败" }
}
npm install --ignore-scripts "./vendor/joi/pi-ai-$v.tgz" "./vendor/joi/pi-agent-core-$v.tgz" "./vendor/joi/pi-agent-$v.tgz" "./vendor/joi/pi-harness-$v.tgz"
```

四个包通过 `peerDependencies` 要求配套版本。只用模型接口时可以单装 `pi-ai`。不需要 HarnessL3 时安装 `pi-agent` 替代 `pi-harness`。保留项目中的压缩包供 `npm ci` 重装。HarnessL3 运行时、技能、工作台和通用生产依赖只随 `pi-harness` 提供，无需安装全局命令。npm 从 registry 下载其余依赖，包括固定版本的 Pi 辅助库和适用于本机的原生模块。安装时保留可选依赖。

## 会话默认行为

从 0.2.1 起，两个包都沿用 `createAgentSession()` 即可。仅导入包不会启动服务。创建会话时会加载 Joi 的模型网络和 `/llm`、计划与待办、检查点、子代理、工具超时监测、精简记录和本地配置服务。`pi-harness` 还会加载 HarnessL3 工作流；`pi-agent` 不注册 `harness_l3` 和 `harness_ask_user` 工具，也不导出 `invokeHarness` 和 `runHarnessCli`。分步创建时使用 `createAgentSessionServices()` 和 `createAgentSessionFromServices()`。

- 仅 `pi-harness` 的模型可以通过 `harness_l3` 调用包内引擎。首次操作遇到未登记的项目时，工具会自动初始化或登记并重试。新项目可能生成 `.harness/`。会话创建本身不会创建任务。
- 需要交互时通过 `extensionBindings.uiContext` 接入宿主界面，供 `harness_ask_user` 等工具使用。无界面时不会自动授权。终端折叠显示等效果取决于宿主渲染方式。
- 显式工具列表、`excludeTools` 和 `noTools` 仍然有效。传入自定义 `resourceLoader` 会接管资源加载和服务初始化。要在默认增强之上增加扩展，可向 `createAgentSessionServices` 传入 `resourceLoaderOptions.extensionFactories`。
- 配置目录按 `agentDir`、`PI_CODING_AGENT_DIR`、`JOI_CODING_AGENT_DIR`、`~/.joi/agent` 的顺序选取。`pi-harness` 的内嵌数据位于该目录的 `harnessl3/`，与独立 HarnessL3 的数据分开。需要和 Joi CLI 隔离时显式指定独立的 `agentDir`。
- 同一配置目录的 SDK 会话复用本地 Web 服务。`await getJoiWebUrl(agentDir)` 返回带访问凭据的私密链接，请勿写入日志。服务不可用时会话仍可运行。`session.dispose()` 不会关闭共享服务。确认该目录没有其他使用者后，可调用 `await stopJoiWeb(agentDir)` 停止配置服务；`pi-harness` 还可调用 `await invokeHarness(["serve", "stop"], cwd, agentDir)` 停止已启动的内嵌引擎。

## 离线示例

将以下内容保存为 `demo.mjs`，运行 `node demo.mjs`。示例使用内存会话和模拟提供商，无需 API key。

```js
import { fauxAssistantMessage, fauxProvider } from "@joi-pi/pi-ai";
import { createAgentSession, ModelRuntime, SessionManager, stopJoiWeb } from "@joi-pi/pi-harness";

const modelRuntime = await ModelRuntime.create({ modelsPath: null, refreshOnCreate: false });
const faux = fauxProvider();
modelRuntime.registerNativeProvider(faux.provider);
faux.setResponses([fauxAssistantMessage("sdk-ok")]);
const { session } = await createAgentSession({
  agentDir: "./.joi-demo",
  modelRuntime,
  model: faux.getModel(),
  sessionManager: SessionManager.inMemory(),
});
try {
  console.log(session.getActiveToolNames());
  await session.prompt("test");
  console.log(session.getLastAssistantText());
} finally {
  session.dispose();
  await stopJoiWeb("./.joi-demo");
}
```

不需要 HarnessL3 时，把上面示例中的 `@joi-pi/pi-harness` 换成 `@joi-pi/pi-agent` 即可；后者的工具列表不含 `harness_l3` 和 `harness_ask_user`。使用 Google AI Ultra 时，应用需自行注册 OAuth 客户端，通过 `@joi-pi/pi-ai/providers/google-ai-ultra` 的 `googleAiUltraProvider` 创建并注册提供商。

## 本地验证与发布

在仓库根目录使用 Node.js 24.22.3 执行以下命令。最后一条会将产物写入 `.artifacts` 下的新目录，打印完整路径。

```bash
npm ci --ignore-scripts
npm run build:offline
npm run release:sdk:verify
```

验证脚本在仓库外安装实际压缩包，检查依赖树、TypeScript NodeNext 声明和增强工具，使用模拟模型调用真实 HarnessL3 创建任务，验证 `pi-agent` 不包含 HarnessL3，并验证 Web 工作台与服务复用。通过后输出四个 `.tgz` 和 `SHA256SUMS`。

SDK 的版本只改 `scripts/downstream/sdk/version.json`，使用独立的 `主版本.次版本.修订号`；本次拆分将版本从 `0.2.0` 增加到 `0.2.1`。在 GitHub Actions 的 `main` 分支手动运行 `Joi SDK release`。默认仅生成验证产物，勾选 `publish` 才会创建草稿、核验 GitHub 资产摘要并一起发布。已发布的版本不可覆盖，草稿只允许从同一提交重试。整个流程不发布到 npm registry，也不修改 CLI 或上游工作区版本。
