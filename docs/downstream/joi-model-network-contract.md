# Joi 模型网络配置与 agent 加载契约

本 Work 已实现后台、存储、网页和模块级 agent 接口。`/llm` TUI 接入与发行联调由后继 Work 完成；当前正式安装未更新，正式后台未启停。本实现没有修改 `interactive-mode.ts`、CLI 命令列表或 logo，没有迁移 Pi 凭据、扩展或会话。

## 改动文件

| 文件 | 职责 |
| --- | --- |
| `packages/coding-agent/src/joi/model-networks.ts` | schema、私有文件事务、公开脱敏投影 |
| `packages/coding-agent/src/joi/model-network-runtime.ts` | 原生 Pi adapter、供应商预设、注册/刷新/精确解析 |
| `packages/coding-agent/src/joi/server.ts` | 在原认证服务器增加模型网络 API；按字节读取 JSON，保留既有 settings API |
| `packages/coding-agent/src/joi/web/index.html` | 多网络编辑表单及模型参数控件 |
| `packages/coding-agent/src/joi/web/app.js` | 新建、编辑、删除、预设、自定义模型、保存与重新载入 |
| `packages/coding-agent/test/joi/model-networks.test.ts` | 持久化、保密、并发、无效输入、替换失败及读回冲突 |
| `packages/coding-agent/test/joi/model-network-runtime.test.ts` | 多协议/供应商、原生注册、faux、请求头、热加载及所有权 |
| `packages/coding-agent/test/joi/model-network-api.test.ts` | HTTP 认证、同源限制、脱敏、磁盘读回和默认思考级别回归 |
| `packages/coding-agent/src/joi/model-network-capabilities.ts` | 协议支持探测与模型能力标记发现，不发送有效推理请求 |
| `packages/coding-agent/test/joi/model-network-editor.test.ts` | 驱动已发布网页脚本的协议检测与能力默认值事件 |
| `docs/downstream/joi-model-network-contract.md` | 本交接契约 |

无新增依赖。只读参考了 `I:/AI/Joi` 的模型源领域、供应商预设、原生 provider 构造和网页设置组件；没有读取密钥文件、凭据或缓存。

## 配置文件与身份

调用方传入当前 agent 的规范配置根。正式默认值仍为 `~/.joi/agent`；保留 launcher 现有参数/环境覆盖。应复用同一根，不要自行创建另一配置目录。

私有文件为 `<agentRoot>/joi-model-networks.json`，内容是 `{version: 1, revision, networks}`。它包含凭据，禁止直接交给浏览器、日志或报告。现有 `settings.json`、`models.json`、`auth.json` 不被此模块写入。没有文件时返回 `revision: "initial"` 和空列表；每次成功保存产生新的 UUID 修订号。

| 字段 | 约定 |
| --- | --- |
| `network.id` | 必填、稳定、根内唯一，正则 `^[a-z0-9][a-z0-9-]{0,63}$`；网页新建时生成 UUID，编辑保留 |
| `network.name` | 用户显示名，修改不改变身份 |
| `network.provider` | 开放的描述字段；可填写目录供应商标识或自定义值，不作为封闭枚举 |
| `network.baseUrl` | HTTP/HTTPS 绝对地址；不允许用户名、密码、查询、fragment 或空白 |
| `network.api` | `openai-completions`、`openai-responses`、`anthropic-messages`、`google-generative-ai` |
| `network.models` | 每网络 1–128 个模型；模型 ID 在该网络内唯一 |
| `model.id` | 供应商实际接收的 wire ID，原样发送；允许 `/`，不允许首尾空白 |
| 模型信息 | `name`、`reasoning`、`input`（text/image）、`contextWindow`、`maxTokens` 必填；上限为正整数，输出不超过上下文 |
| 原生模型元数据 | 可选 `cost`、`compat`、`thinkingLevelMap`；目录添加会保留这些字段，基础表单编辑不会清除它们 |

最多 64 个网络；HTTP 写请求上限 1 MiB。普通文本字段最多 240 字符。网络身份映射为 Pi provider ID `joi-network:<network.id>`，完整模型身份是 `(provider ID, model.id)`。同供应商、同模型 ID 的不同网络不会合并。显示名和供应商描述不参与解析；更换模型 ID 即更换模型身份。

预设从本仓库 Pi 内置目录生成，包含 OpenAI、Anthropic、Google、DeepSeek、OpenRouter 等。没有硬编码默认真实模型或真实密钥，用户可以自行输入模型及 endpoint。预设只提供这里支持的协议和 API key 接入参数，不替代供应商实际服务验证。原 Pi 的其他 provider、OAuth、扩展等入口保持原有能力。

## 凭据约定

`auth` 使用 tagged union：

| `kind` | 写入字段 | 浏览器读回 |
| --- | --- | --- |
| `api-key` | `secret`；已有同 ID、同认证 kind 时可省略 | `kind, secretConfigured` |
| `header` | `name, secret`，secret 是完整认证头值；同 kind 编辑可省略 secret | `kind, name, secretConfigured` |
| `env` | `variable`，只保存变量名，在 agent 请求时解析 | `kind, variable`，不返回变量值 |
| `none` | 无其他字段；仅支持显式 loopback 的 OpenAI 兼容 endpoint | `kind` |

浏览器密钥框为空时省略 `secret`，服务器保留原值。发送空字符串是无效输入。新网络或切换到另一种带密钥的认证方式必须提供新 secret；切换到 env/none 或删除网络会从当前文件移除旧 secret。不会从原 Pi、其他网络或其他根复制凭据。GET 的 `secretConfigured` 是只读字段，PUT 前须去除，不能把 GET 对象中的 auth 原样发送。

密钥只作为字面值使用，不进入 Pi 的 `!command` 或 `$VAR` 配置展开。只有 `kind: env` 才读取指定环境变量。原生 provider 认证接口完成注入；不写 Pi 的 auth.json。自定义认证头拒绝 Host、Cookie、Content-Length、Connection、Transfer-Encoding 等传输字段；Google 协议要求 api-key/env。

文件采用同目录随机临时文件、`0600` 创建、fsync、原子替换和逐字节读回。文件为本地明文，与 Pi 本地凭据存储的信任边界一致；Windows 实际访问控制取决于配置根继承的 ACL，本轮未更改 ACL。未声称断电恢复或磁盘加密保障。网页不使用 localStorage/sessionStorage，不把密钥放在 URL；错误只返回固定类别，不回显输入、文件路径或底层异常内容。

## 存储事务与 HTTP API

复用当前 `127.0.0.1` 常驻服务器、身份、Bearer/HttpOnly 会话、Host/Origin/Sec-Fetch-Site 校验及 `Cache-Control: no-store`。没有第二套服务器或桌面程序依赖。

| 方法及路径 | 请求/响应 |
| --- | --- |
| `GET /api/model-network-presets` | 认证后返回 `{protocols, presets}`；每个预设包含 provider/name/baseUrl/api/models，不解析凭据 |
| `GET /api/model-networks` | 认证后返回 `ModelNetworkView`：`{version, rootId, revision, networks}`，凭据只返回遮蔽状态 |
| `PUT /api/model-networks` | `application/json`；完整替换列表，请求 `{version, rootId, revision, networks}`；删除由省略该网络表达；成功返回文件读回确认后的遮蔽 view |

Cookie 写请求必须携带同源 Origin；Bearer 仍采用既有认证规则。`rootId` 是现有根身份哈希，不是路径。

保存对配置根使用专属 `joi-model-networks.json.lock` 的 proper-lockfile 锁，并在锁内比较修订号。并发同修订写入只允许一个成功，另一方 409；损坏文件不被默认空配置覆盖。临时写入/替换失败保留旧文件；读回字节不一致返回 409。错误发生后页面显示“未确认保存”，不会假报成功；用户应重新载入核查，尤其是写入完成后才发生错误的情形。

400 表示 schema、根身份、地址、认证或模型参数错误；401/403 为认证/来源错误；409 为修订/读回冲突；413 为过大；415 为媒体类型错误；500 为存储不可读、损坏、锁无法取得或写入未确认。写入者须共用该 API/锁；不保证绕过锁直接修改文件的外部程序与 API 写入之间的互斥。

## 导出函数与后继 `/llm` 接入

`model-networks.ts` 导出：

- `NETWORK_PROTOCOLS`、`NetworkModel`、`ModelNetwork`、`ModelNetworkDocument`、`PublicNetworkAuth`、`ModelNetworkView`。
- `modelNetworksPath(root)`：私有文件路径。
- `loadModelNetworks(root)`：同步读取并校验私有快照，含 secret，仅供进程内部使用；失败抛出固定类别错误。
- `modelNetworksView(root, document)`：将同一私有快照投影成遮蔽 view，不重新读取不同修订。
- `readModelNetworks(root)`：读取磁盘并返回遮蔽 view。
- `saveModelNetworks(root, unknownInput)`：校验并执行保存事务，返回遮蔽 view。

`model-network-runtime.ts` 导出 `networkProviderId(id)`、`modelNetworkPresets()` 和 `ModelNetworkRuntime`。

每个 agent registry 只创建一个 loader，保留到会话结束。后继可按以下顺序接入：

```ts
const loader = new ModelNetworkRuntime(activeAgentRoot, modelRegistry);
const snapshot = await loader.refresh();
// 用 snapshot.networks 中的 network.id 与 models[].id 构建选择项。
const selectedModel = loader.resolve(networkId, modelId);
// selectedModel 存在且原生认证状态可用后，交给既有会话模型切换入口。
```

`refresh(): Promise<ModelNetworkView>` 串行执行：先校验完整磁盘快照，再用 Pi `createProvider` 和既有 lazy adapter 构造 provider，注册/替换当前网络，移除本 loader 拥有且已删除的网络，最后等待一次 `allowNetwork: false` 的原生完整刷新。该最终刷新用于收敛 Pi 注册时自动启动的异步 availability 刷新；仅做局部刷新可能留下过期状态。完整刷新不做目录网络访问，但会运行原生认证可用性检查。

`read(): ModelNetworkView | undefined` 返回最后成功注册的同一公开快照；它与 `resolve()` 对齐，不直接读取一个尚未注册的新修订。`resolve(networkId, modelId)` 只精确解析本 loader 拥有的网络模型，不执行模糊搜索、不跨网络回退。失败的磁盘校验保留上一有效注册；若已经开始变更注册而最终刷新失败，view 清空、resolve 不提供可选择模型，调用方应报告失败并重试刷新。

`joi-network:` 是本模块的保留命名空间。与其他扩展/原生注册、models.json overlay 发生身份冲突会拒绝；不接管其他注册，也不清空整个 registry。运行时不缓存秘密到前端，当前网络 secret 使用本次 refresh 的私有快照；修改或删除后的生效时点由后继 `/llm` 的刷新决定。

建议在 agent 初始化和每次打开 `/llm` 选择器前 await refresh；用户确认选择前再刷新一次并按相同 identity 解析。不要自动执行推理、探测付费模型或静默切换正在生成的会话。UI/TUI 的忙碌状态及会话级并发切换由后继接入层处理。本 Work 没有自动监视文件、没有接入命令列表，因此不能声称当前 CLI 已能 `/llm` 选择。

## 验证与实际边界

所有配置、HTTP 服务及浏览器尝试使用工作区 `.artifacts/joi-model-network-tests/` 下的隔离根；测试使用假密钥、内存 auth store、faux provider、注入的 fetch 或 loopback 响应 fixture，没有调用真实付费模型，没有读取/复制正式凭据，没有安装、提交、推送或打包。

从 `packages/coding-agent` 运行：

```powershell
node ../../node_modules/vitest/dist/cli.js --configLoader native --pool threads --run test/joi/model-networks.test.ts test/joi/model-network-runtime.test.ts test/joi/model-network-api.test.ts test/joi/settings.test.ts --reporter=default --reporter=json --outputFile.json=../../.artifacts/joi-model-network-tests/results.json
```

初次默认 Vite 配置加载被 `spawn EPERM` 阻断，改用仓库既有的 `--configLoader native --pool threads` 入口。此前两处测试失败已修复：原生可用性快照竞态，以及测试 mock 未替换模块初始化时保存的函数引用。后者只调整测试 mock，没有改动生产 adapter 以迎合测试。

最终结果见 `.artifacts/joi-model-network-tests/results.json` 和 `tests.log`：4 文件、24 项通过。其中包括五家目录预设元数据持久化、同供应商多网络、四种协议认证请求头、无 URL 密钥、faux 响应经原生运行时返回、本机真实 OpenAI adapter 响应、保存/重读/加载、密钥省略保留、无效输入、并发冲突、存储失败、读回冲突、删除/重载、注册所有权和原默认思考级别回归。

限定本次 TS 文件及其依赖的检查：`node node_modules/typescript/bin/tsc --noEmit -p .artifacts/joi-model-network-tests/tsconfig.json`；该配置复用仓库 tsconfig 和既有 highlight-js ambient 声明。限定 6 个 TS 文件的 Biome 检查及 `node --check packages/coding-agent/src/joi/web/app.js` 通过。没有运行全局 `npm run check` 或发行构建，按本 Work 指示留给后继统一执行。

真实 Edge 网页流程未验证：已按 `agent-browser` 技能使用独立会话与工作区 profile 尝试；宿主报 CDP 连接关闭，Edge 日志进一步显示 Mojo/Crashpad 及 sandbox 目录访问被拒绝，进程退出。没有修改权限、禁用沙箱或改用桌面点击。`.artifacts/joi-model-network-tests/edge-stderr.log` 保留错误证据。HTTP 和静态页面检查通过不等于浏览器交互通过。隔离服务通过 `inspectWeb` 的完整身份校验后由源码 CLI `web stop --agent-dir <隔离根>` 停止，读回为 `stopped: true`；正式后台未触碰。

后继仍需验证：真实 Edge 表单新建/编辑/刷新、`/llm` 的选择与会话切换、全局工程检查、新发行实包，以及用户实际供应商的远端能力。四种协议已验证 adapter 路由与请求头；只有 OpenAI Completions 使用本机 SSE fixture 验证了真实 adapter 的成功响应解析，其余协议没有真实供应商推理成功证据。

隔离 Edge profile/runtime 目录清理被自动审批拒绝（工具只返回 `blocked by policy`）；未绕过限制，目录保留在上述工作区证据目录。该拒绝针对测试目录的递归清理，不是产品代码写入或配置保存。

## 2026-12-07 认证及模型选择修正

局域网 IP 网关可能拒绝标准 fetch 规范化后的请求头。按 Joi 桌面端的传输实现保留 `Authorization`、`Content-Type`、`Content-Length` 的拼写，使用显式连接关闭及响应流；禁止跨源重定向。原生公开端点的 fetch 行为不变。Anthropic 自动 API Key 仍先尝试 `x-api-key`，收到 401 后使用同一密钥的 Bearer 认证。

`/llm` 成功选择后通过原生 SettingsManager 保存全局默认 provider 和 model ID，重新启动时恢复选择。恢复已有会话、显式 CLI 模型和项目级配置仍按 Pi 原有优先级处理。取消或失败的选择不修改默认值。

## 2026-12-10 网页默认模型与 `/clear`

私有文件新增可选字段 `default: { networkId, modelId }`。它与网络列表在同一事务内校验和写入：指向不存在的网络或模型时，保存返回 400；读取到悬空值按存储无效处理，不覆盖文件。遮蔽 view 增加同名字段，不含凭据。没有该字段的旧文件照常读取。

网页的模型卡片提供“设为新会话默认模型”，随“保存网络”一并提交。目标网络或模型离开本次提交的列表时，网页清除默认并在结果中说明；服务器仍然拒绝悬空值。

启动时 `createAgentSessionServices` 在网络注册之后读取 `default`，经 `SettingsManager.setUnsavedDefaultModel` 提供只读回退。全局或项目设置已保存 `defaultProvider`、`defaultModel` 时回退不生效，回退值也不写入 `settings.json`。`/llm` 成功后保存的默认优先；显式 CLI 模型、恢复的会话和受信任的项目设置仍按 Pi 原有优先级处理。回退模型的认证不可用时，按既有的保存默认同样处理，落到 Pi 的可用模型。

兼容性：已发布版本不识别 `default` 字段，读取含该字段的文件会按存储无效拒绝。此时 `/llm` 和网页网络不可用，agent 本身继续运行。回退到旧版本前需要删除该字段或升级。

`/clear` 在 Joi 版中与 `/new` 同义，调用同一个新会话入口；Pi 版不增加该命令。

验证：`test/joi/model-networks.test.ts`（默认的保存、清除、悬空拒绝和读取）、`test/joi/model-network-selector.test.ts`（未保存默认时启动使用网页默认、`/llm` 保存后以 `/llm` 为准、不写入设置）、`test/joi/model-network-editor.test.ts`（网页勾选提交与移除后清除）、`test/joi/branding-web.test.ts`（`/clear` 的补全与提交）。
