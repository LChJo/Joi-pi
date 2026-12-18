# Joi SDK

Joi SDK 通过 GitHub Release 同时提供三个同版本的 Node.js ESM 包。

| 包名 | 用途 | 同版本依赖 |
| --- | --- | --- |
| `@joi-pi/pi-coding-agent` | 创建编程会话，管理工具、扩展和会话记录 | `pi-agent-core`、`pi-ai` |
| `@joi-pi/pi-agent-core` | 运行 Agent 循环，管理消息和工具调用 | `pi-ai` |
| `@joi-pi/pi-ai` | 管理模型、提供商和流式请求 | 无 |

## 安装

使用 Node.js 24 和 npm。在 [Joi-pi Releases](https://github.com/LChJo/Joi-pi/releases) 选择已发布的 `joi-sdk-v<version>` 标签。CLI 的 latest 链接不会指向 SDK。以下命令以 `0.1.0` 为例，需等该标签发布后才能下载。

```bash
v=0.1.0
gh release download "joi-sdk-v$v" --repo LChJo/Joi-pi --dir vendor/joi
(cd vendor/joi && sha256sum -c SHA256SUMS) &&
npm install --ignore-scripts "./vendor/joi/pi-ai-$v.tgz" "./vendor/joi/pi-agent-core-$v.tgz" "./vendor/joi/pi-coding-agent-$v.tgz"
```

macOS 可用 `shasum -a 256 -c SHA256SUMS` 校验。Windows PowerShell 可用以下命令。

```powershell
$v = '0.1.0'
gh release download "joi-sdk-v$v" --repo LChJo/Joi-pi --dir vendor/joi
if ($LASTEXITCODE) { throw '下载失败' }
foreach ($name in 'pi-ai', 'pi-agent-core', 'pi-coding-agent') {
    $file = "$name-$v.tgz"
    $hash = (Get-FileHash "vendor/joi/$file" -Algorithm SHA256).Hash
    if ((Get-Content vendor/joi/SHA256SUMS) -notcontains "$hash  $file") { throw "$file 校验失败" }
}
npm install --ignore-scripts "./vendor/joi/pi-ai-$v.tgz" "./vendor/joi/pi-agent-core-$v.tgz" "./vendor/joi/pi-coding-agent-$v.tgz"
```

三个包通过 `peerDependencies` 要求配套版本。只用模型接口时可以单装 `pi-ai`。保留项目中的压缩包供 `npm ci` 重装。npm 会从 registry 下载其余依赖，包括固定版本的 Pi 辅助库。SDK 不注册全局命令，不内置 HarnessL3，也不会启动 Joi 的配置网页。

## 离线示例

将以下内容保存为 `demo.mjs`，运行 `node demo.mjs`。示例使用内存会话和模拟提供商，无需 API key。

```js
import { fauxAssistantMessage, fauxProvider } from "@joi-pi/pi-ai";
import { createAgentSession, ModelRuntime, SessionManager } from "@joi-pi/pi-coding-agent";

const modelRuntime = await ModelRuntime.create({ modelsPath: null, refreshOnCreate: false });
const faux = fauxProvider();
modelRuntime.registerNativeProvider(faux.provider);
faux.setResponses([fauxAssistantMessage("sdk-ok")]);
const { session } = await createAgentSession({
  agentDir: "./.joi-demo",
  modelRuntime,
  model: faux.getModel(),
  sessionManager: SessionManager.inMemory(),
  noTools: "all",
});
try {
  await session.prompt("test");
  console.log(session.getLastAssistantText());
} finally {
  session.dispose();
}
```

SDK 沿用 Pi 的默认配置目录 `~/.pi/agent`。要复用 Joi 配置，可在启动进程前将 `PI_CODING_AGENT_DIR` 设为用户目录下的 `.joi/agent`。使用 Google AI Ultra 时，应用需自行注册 OAuth 客户端，通过 `@joi-pi/pi-ai/providers/google-ai-ultra` 的 `googleAiUltraProvider` 创建并注册提供商。

## 本地验证与发布

在仓库根目录使用 Node.js 24.22.3 执行以下命令。最后一条会将产物写入 `.artifacts` 下的新目录，打印完整路径。

```bash
npm ci --ignore-scripts
npm run build:offline
npm run release:sdk:verify
```

验证脚本在仓库外安装实际压缩包，检查依赖树、TypeScript NodeNext 声明、Joi 的重试和工具中止接口，并运行模拟对话。通过后输出三个跨平台 `.tgz` 和 `SHA256SUMS`。

SDK 的版本只改 `scripts/downstream/sdk/version.json`，使用独立的 `主版本.次版本.修订号`。在 GitHub Actions 的 `main` 分支手动运行 `Joi SDK release`。默认仅生成验证产物，勾选 `publish` 才会创建草稿、核验 GitHub 资产摘要并一起发布。已发布的版本不可覆盖，草稿只允许从同一提交重试。整个流程不发布到 npm registry，也不修改 CLI 或上游工作区版本。
