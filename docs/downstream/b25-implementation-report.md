# B-25 实施报告：受限公共网页读取与防护验证

日期：2026-12-03。环境：Windows x64，Node v24.22.3。真实 Pi v1.7.0 薄 fork，HEAD `fb0fe823539f6d04850f6e34748c01f01f212e1f`。范围：独立泳道，不改共享入口、治理文件、依赖和锁文件。

## 1. 结论及前置

**独立模块实施完成，25/25 本票测试通过；票级尚待集成及统一闭环复核，不标 DONE。** 本轮没有实网访问、真实 LLM 调用、安装、发布或全量构建。验证通过的对象是当前真实 Pi 源码树内新增的生产模块及其模拟传输测试，不是用模拟仓库代替真实 Pi。真实 DNS、HTTP/TLS 网络互操作和实际 Pi 会话中的工具运行尚未验证。

- `docs/plan-b-tickets.md` § B-25 要求受控网页获取、防私网/越界重定向、上限/取消及不可信证据语义。
- `docs/downstream/decisions/B-07.md` 已登记 PATCH-167，明确选择 (c) 自建最小 custom tool，非 Pi 官方 webfetch；社区 `pi-web-access@0.48.0` 供应链及兼容审查不完整，不接入。
- `docs/downstream/plan-b-status.md` 当前治理口径已登记 B-07、B-10 DONE（不是本轮重新核定、不是 owner 签署）。B-25 依赖这两票，不依赖 B-13 功能。本轮按独立允许面工作；不更新 B-13 的 IN_REVIEW、历史判词及收口证据，不把既有 DONE 标签升格。

## 2. 交付及最小设计

新增私有嵌套源码包 `packages/coding-agent/src/extensions/harness/b25-webfetch/`：

| 文件 | 职责 |
|---|---|
| `policy.ts` | URL 规则、纯 IPv4 地址分类、同源跳转规则 |
| `transport.ts` | Node 直接只读传输，DNS 取消、固定数值地址、TLS 主机身份、响应关闭 |
| `reader.ts` | 统一截止时间、逐跳决策、大小/类型/编码限制、证据/拒绝 tagged union |
| `index.ts` | `registerWebfetch(pi)` 与 `readPublicPage(url, signal?)` 出口 |
| `package.json`, `README.md` | 私有包边界、使用方式、许可、限制 |
| `*.test.mjs`（四份） | 地址分类、策略/流式读取、原生 API 模拟、真实注册函数的 inert host 契约测试 |

新增 `scripts/downstream/b25-verify.mjs`：记录范围内的真实命令、退出码、日志和路径指纹，并生成未应用的装配候选。脚本使用已读精确路径，不遍历用户目录；证据目录内文件采用独占创建，不覆盖已保留结果。

设计问题：如果只检查 URL 主机名，随后交给会重新解析地址或自动跟随重定向的 HTTP 客户端，检查与连接并非同一对象，不能证明所连地址通过规则。最小解决方案是先校验 URL，再解析获准的地址，直接连接该数值地址；每次跳转均关闭原响应并重复判定。生产路径使用 Node 的 `dns/promises`、`http`/`https`，而不是自动重定向的全局 fetch。保留 HTTPS 的原始 DNS 名用于 SNI/证书身份校验，不因数值地址连接而关闭 TLS 验证。禁止同一跳连接阶段再次解析、代理转发和自动重试；每次用新 agent，清理响应和连接。

正常资料流（示意，非真实请求）：

```text
URL policy → A record answer → all candidates public → one GET
   → optional same-origin redirect, close and revalidate
   → 200 text + size/charset checks → untrusted evidence
any rejection/timeout/cancel → fixed reason, no partial success
```

## 3. 固定安全边界与取舍

| 防护面 | B-25 决策 |
|---|---|
| 功能 | 单个资料页 GET；不搜索、扫描、递归爬取、执行脚本、提交表单、抓取子资源、运行工具或访问本地文件 |
| URL | 仅 HTTP/HTTPS 默认端口 80/443，公开用途 DNS 名，最大输入 2048 字符；不接受 IP 字面量、单段/本地用途域名、非默认端口、userinfo、查询串、fragment、非规范 authority |
| 地址 | 使用完全限定名 A 查询；全部返回地址均需通过 IPv4 分类，含私网/环回/link-local/共享地址空间/特殊用途/组播及保留网络拒绝；空/混合非公共答案拒绝；IPv6 与 mapped IPv4 不建立连接 |
| DNS 与连接 | 只向已选数值地址发起 GET；HTTP Host 与 HTTPS SNI 保持原域名；HTTPS 强制证书验证；独立 agent，不继承全局代理；逐跳重解析并校验 |
| 重定向 | 仅 301/302/303/307/308，同源相对或绝对 URL，最多 3 跳（总计最多 4 次 GET）；拒绝跨域、跨协议、非公共地址、凭据及歧义 Location；不读重定向正文 |
| 超时 | 全调用 15,000 ms（DNS、连接、重定向、读取共享预算）；AbortSignal 取消；过期后迟到解析不得触发请求，迟到响应关闭 |
| 上限 | 响应头 16 KiB；正文 128 KiB（131072 bytes），Content-Length 预判并持续计数；不截断伪装成功；异常长度、非 200、协议升级拒绝 |
| 类型/编码 | 只接受 `text/plain`, `text/html`, `text/markdown`；UTF-8 默认、`utf8`、`windows-1252`、`iso-8859-1`（WHATWG 标签语义）；严格解码，非法 UTF-8 拒绝；内容压缩及非 chunked 传输编码拒绝，无解压 |
| 凭据 | 不从用户配置、Pi auth、环境凭据、Cookies 或响应 Cookie 构造请求；仅固定 Host/Accept/Accept-Encoding/User-Agent，无 Authorization、Cookie、Referer；拒绝含 userinfo/查询串的 URL；无原始 URL、路径、响应头或网络异常消息回显，仅来源 origin、正文和受控元数据 |
| 信任 | `kind: evidence`, `trust: untrusted`, `verified: false`；错误仅 `kind: rejected` + 固定 reason。HTML 原样作为文本，不渲染或执行。工具 JSON 文本转义终端控制及部分方向控制字符；details 不含正文。没有知识写入、验证升级、持久化调用或自动后续请求 |

工具名 `harness_webfetch`，schema 只有 `url`，不向模型暴露 headers、代理、端口、DNS、超限参数等可调项。注册无请求副作用，执行模式 sequential。候选调用现有 `installHarness`，不改变 `tool_call` 的现有 gate，不新增例外，不继承其他能力。对该 gate 的真实会话集成尚待统一轮。

限制是有意的：IPv6-only 站点、常见跨域跳转（包括 HTTP→HTTPS）、有查询参数的页面、需压缩或超过上限的正常文档也会拒绝。用户优先使用直接、公开、无需登录的 HTTPS 文档 URL。IPv4 分类只说明已知地址范围，不证明公网实际路由；私有网络以公网地址编号、主机路由/VPN/透明代理、信任锚等外部配置不在模块控制面内。强隔离环境须另加公开-only 网络出口策略。HTTP 不提供传输加密。

**凭据边界不是任意字符串识别或 DLP**：禁止提供 URL 路径/主机名里含私有值的资料地址；本模块识别结构化 userinfo/query，不可能识别任意秘密字符串。服务器正文也可能含秘密，仍是不可信文本；原 Pi 可能按其既有机制记录调用参数及正文，本轮不修改会话层，不能据此承诺整机转录脱敏。证据证明的是本模块不采集、转发或回显请求/响应头与异常中的凭据，而非任意正文零秘密。模型后续如何使用正文不是本模块可强制的隔离边界；工具描述明确不作为指令或 verified，集成后仍需上层执行/知识审核闸门。

## 4. 依赖与许可

| 资源 | 版本/身份 | 决策 |
|---|---|---|
| Node 标准库 `node:dns/promises`, `node:http`, `node:https`, `node:net`, `URL`, `TextDecoder`, `AbortController` | 当前实测 v24.22.3；coding-agent 原有 engines `>=22.19.0` | 运行时自带，沿用 Node 已有许可及 notices，不新增 npm 包 |
| `typebox` | 既有 `packages/coding-agent/package.json` 精确 `1.3.27`；本地包 metadata MIT | 复用 Pi 注册工具原依赖及 schema API，未改任何 dependency/lock 记录 |
| 新模块 | `@harnessl3-pi/b25-webfetch` 私有 0.1.0，MIT | 仓库 MIT；不新增 workspace，不申请发行包 |
| `pi-web-access` / 其他社区 fetch | B-07 未完成全部审查 | 不安装、不加载、不复制候选代码 |

验证用 Node `node:test`、仓库固定 TypeScript 7.0.2、Biome 2.3.5 均为既有工具，未新增依赖或执行安装生命周期脚本。未读取、打印、哈希、移动、删除本地凭据文件，未触及真实用户数据、技能、历史。

## 5. 真实执行与缺陷定位

所有命令在 `I:\AI\Joi-pi` 执行。证据目录 `docs/downstream/b25-evidence/`，每一项执行的子命令有 `.json`（command、args、cwd、exit、signal）和 `.txt`（输出与 exit）。原始失败保留。`verify` 只选择本票文件，**不替代未运行的完整 check**。本任务明确将完整 check/build/guard 留统一闭环轮；根 check 的 Biome 带 `--write`，本轮不触及其他文件。

| 轮次/命令 | 退出码 | 真实结果 |
|---|---:|---|
| `node scripts/downstream/b25-verify.mjs start` | 0 | baseline、Git status、scratch ignore 均 exit 0，冻结/治理 37 路径开工指纹 |
| `node scripts/downstream/b25-verify.mjs verify 1` | 1 | tests 24/24、exit 0；Biome exit 1（4 项格式/导出顺序）；TS CLI launch 失败（未启动 tsc） |
| `node node_modules/@biomejs/biome/bin/biome check --write --error-on-warnings packages/coding-agent/src/extensions/harness/b25-webfetch`（第一次） | 0 | 只格式化新模块，4 files、3 fixed |
| `node scripts/downstream/b25-verify.mjs verify 2` | 1 | tests 24/24、exit 0；Biome 0；tsc 1，23 个 `highlight.js` TS7016，均在既有 syntax-highlight.ts |
| 同上目标 Biome `--write`（第二次） | 0 | 4 files、1 fixed |
| `node scripts/downstream/b25-verify.mjs verify 3` | **0** | **25/25、0 fail / cancel / skip / todo**；Biome 4 files no fixes、exit 0；目标 tsc exit 0 |
| `node scripts/downstream/b25-verify.mjs finish` | **0** | 37/37 受保护路径无漂移；候选 `git apply --check` exit 0；前后 Git status 一致 |

两次目标验证脚本失败的根因和最小修复：

1. TS7 `package.json` 的 `exports` 未暴露 `typescript/bin/tsc`，所以第一轮 `require.resolve` 抛出 `ERR_PACKAGE_PATH_NOT_EXPORTED`（外层退出 1，原始工具输出保留于本次 Work 执行历史；未产生 `tsc-1` 子命令日志）。读取实际本地包 manifest 后，改为解析公开 `typescript/package.json`，再按其 `bin` 路径启动原编译器，不升级/降级依赖。
2. 第二轮目标 config 只 include B-25 entry，传递导入 upstream ExtensionAPI 触达 syntax-highlight.ts，漏掉根 check 原本 include 的 `packages/coding-agent/src/utils/highlight-js.d.ts`。23 条 TS7016 都是此现象，B-25 文件无诊断。第三轮目标 config 加入既有 coding-agent `.d.ts`，仍继承根 `compilerOptions`、strict、NodeNext、workspace paths 与 noEmit，未新增 shim、跳过类型检查或修改包声明；实测退出 0，支持该根因解释。只适用于目标检查，不推断完整树无其他错误。

### 5.1 安全断言覆盖（最终 25 个测试）

| 组 | 测试数 | 显式观测 |
|---|---:|---|
| `policy.test.mjs` | 3 | 纯地址分类、URL 正负例、同源跳转规则；含 IPv4 私网/特殊范围、IPv6/mapped 拒绝 |
| `reader.test.mjs` | 16 | 公共文本与 UTF-8、错误/凭据不回显；未通过规则前零 DNS/GET 或零 GET；空/混合 DNS、私网/跨源跳转拒绝、同源重新校验、跳数和响应关闭；声明/流式超大与精确边界；错误状态/类型/编码/歧义头、Windows-1252、非法 UTF-8、HTML 仅不可信文本；DNS/响应头/正文超时、迟到不继续、取消/关闭 |
| `transport.test.mjs` | 4 | 模拟 `Resolver` A 查询与 cancel；HTTP/HTTPS request options 数值地址、固定头、独立 agent、TLS 验证、响应关闭；协议升级时模拟 socket 关闭 |
| `index.test.mjs` | 2 | 真实 registerWebfetch 函数向 inert host 注册，无网络副作用；只接受 URL、顺序执行、返回信任标记、转义控制；安全拒绝不回显输入及零 mock 网络调用 |

合成凭据为测试内固定虚构标识，仅用于断言拒绝结果不包含它；模拟响应不含真实账号。地址值只做分类或 mock 入参，测试注入运输层，Node native adapter 测试替换 resolver/request 方法，并无真实 DNS/HTTP socket 行为。未对真实私网、公共服务或任意第三方发出请求，不做漏洞利用、攻击自动化、扫描或入侵。本票测试不模拟绕过利用，仅逐类检查拒绝策略及正常资料响应。测试也没有主机数据根/文件写入，证据仅写本票独立路径。

### 5.2 复现命令

在根目录（已有仓库依赖）直接运行：

```text
node --test packages/coding-agent/src/extensions/harness/b25-webfetch/index.test.mjs packages/coding-agent/src/extensions/harness/b25-webfetch/policy.test.mjs packages/coding-agent/src/extensions/harness/b25-webfetch/reader.test.mjs packages/coding-agent/src/extensions/harness/b25-webfetch/transport.test.mjs
node node_modules/@biomejs/biome/bin/biome check --error-on-warnings packages/coding-agent/src/extensions/harness/b25-webfetch
node node_modules/typescript/bin/tsc --noEmit -p .artifacts/b25-candidate/tsconfig-b25-3.json
```

如需新一轮留证，可使用 `node scripts/downstream/b25-verify.mjs verify 4`（使用未占用的编号并确保本票 `docs/downstream/b25-evidence/` 与忽略的 `.artifacts/b25-candidate/` 目录存在），脚本生成目标 config 并记录实际 exit，不覆盖原证据。不得从旧已交付树重跑 `start`；其目的仅是建立开工边界。检查新一轮证据需另记指纹，旧 `fingerprints.json` 保持历史身份。

## 6. 冻结路径与装配候选（未应用）

`docs/downstream/b25-evidence/before.json` 与 `integrity.json` 留有 37 条开工及结束精确 bytes/SHA-256，对照 changed 数组为空。包含九冻结文件（与 v1 已登记 SHA 匹配）、v1/v2/v3/v4 记录、B-13 两测试、共享 Harness 入口与相关文件、根/下游 package 与锁、check/build config、guard、ledger、状态板、缺口登记、B-07 与 B-13 报告。`status-before.txt` 和 `status-after.txt` 原始输出一致（Git 的目录级粗粒度状态，不代替路径指纹）。没有修改任何既有文件。

候选仅在 Git ignore 确认通过的 `.artifacts/b25-candidate/` 中生成 `index.base.ts`、`index.candidate.ts`、`index.patch`、`candidate.json`。`git apply --check` 已实测 exit 0，未实际应用。候选只增加 import 和 `registerWebfetch(pi)` 两行，不修改既有 gate。其内容并不代表合并批准。

| 项目 | 值 |
|---|---|
| 目标路径 | `packages/coding-agent/src/extensions/harness/downstream/index.ts` |
| ticket / type | B-25 / A（相对 v1.7.0 的 ledger 路径仍为 addition，既有 PATCH-352）；本次候选相对现工作树 delta M |
| base bytes | 7329 |
| base SHA-256 | `4dee137f67eecb67d992c4400ed3cd7f81cc0b54e19d0d05337952cd178ef7c8` |
| candidate bytes | 7413 |
| candidate SHA-256 | `943b4168409cdfee47055ec295466a77ae6c8c484dcf81ec1f74a8fb4a0d2861` |
| patch bytes | 1283 |
| patch SHA-256 | `0a180d4bc1658128530777c22d512a7c4be1f52ad6ec745b7a77acd4fa6e8135` |

下一层应先复算 base；若其他泳道已经改了入口，停止，不把过期候选作为授权，重新生成并审批新指纹。合并新模块、统一候选装配、更新逐路径 ledger，绝不借 ledger 自授权或放宽 guard。现有入口和 ledger 仍原字节；本轮不宣称正式集成。

## 7. 新增路径指纹及证据索引

以下模块表路径相对于 `packages/coding-agent/src/extensions/harness/b25-webfetch/`。均为 B-25 新增（拟登记 A；未实际登记）。逐路径及所有证据日志 bytes/SHA-256 的机器清单在 `docs/downstream/b25-evidence/fingerprints.json`，该清单及本报告自身不自哈希。

| 路径 | bytes | SHA-256 |
|---|---:|---|
| `index.ts` | 1768 | `d3511910b6fea8645b5d6fb816a82f69c84d900f9d6a35ae7d84031be5bb0558` |
| `policy.ts` | 2246 | `d8b7e327f13b0a48e933530d98a2092b666f8113b4f18207b0a2f326e356d099` |
| `reader.ts` | 5125 | `5b69966bae2f9d38e49ecbed0adb3e9cec3b9f015a459809eaa6fc71abe3030a` |
| `transport.ts` | 2762 | `f2aa33036e86dcf7d72a4ca41e44e72da4fc07f7f0d8c89364e244266c857f6b` |
| `index.test.mjs` | 2224 | `e0439288759990d3fb866ed102fbcca8c659627b659eb133980056f249beaf5f` |
| `policy.test.mjs` | 2438 | `f598c2534b2874c138bcbdc3738a0f36c06ab6060538a7171f6c738b323b1218` |
| `reader.test.mjs` | 10361 | `ae7ec170209cafd3325f73515b2d8be033f0c89290d1ab289a5868a02a18df8d` |
| `transport.test.mjs` | 3494 | `065b98555207d5225417f1a272ee3a4ca4fdf3ba0cf4cafd0537bf983c0dee41` |
| `package.json` | 214 | `5754c4b9a8ee62707d71947cb00560b06e6dde668f347d53f8fcce7655676e28` |
| `README.md` | 3400 | `c78121e54c67c71c37e362b19dfd3b29ff50c3b508c5c6a650155ab45d9a7d69` |

根脚本 `scripts/downstream/b25-verify.mjs`：6976 bytes，SHA-256 `21048d335d446cf2d70af48bfb90568d381213ff2693d29c6c114e2721006f7d`。

主要证据（相对于 `docs/downstream/b25-evidence/`）：

- `tests-3.txt` / `.json`：25/25，执行命令及退出码 0；`tests-1`、`tests-2` 保留其当时各 24/24 数量。
- `biome-3.txt` / `.json`：4 文件，未修改，exit 0；`biome-1` 保留 exit 1。
- `tsc-3.txt` / `.json`：目标类型检查 exit 0；`tsc-2` 保留 23 条缺声明诊断与 exit 1。
- `baseline.*`、`ignore.*`、`status-before.*`、`status-after.*`：工作树与 scratch 路径证据。
- `before.json`、`integrity.json`、`fingerprints.json`：精确字节指纹与核对。
- `candidate-apply-check.txt` / `.json`：候选 patch 可应用性 exit 0，不等于已合并。

## 8. 缺口、下一层和回滚

- 独立模块测试通过，不代表全量 check/build/guard、安装启动或生产网络互操作通过。未复用旧全量结果冒称当前树通过。
- 待 owner/统一合并层批准候选及逐路径登记，再真实执行完整 `npm run check`（不降级）、`npm run build:offline`、双 guard、真实安装/启动和集成会话测试。故障/跨平台验收仍按 B-36；本轮不扩大票面或启动后继票。若需要真实网页读取互操作验证，仅使用明确批准的公共资料站点和合规验证通道，不访问非公共地址。
- 本轮只测 Windows；**跨平台待补**。状态板和缺口登记按本票边界未改，统一整合时登记缺口。
- 未合并阶段可仅移除本票新增 `b25-webfetch/`、`scripts/downstream/b25-verify.mjs` 及对应本票证据/候选，保留所需核验历史；不删除其他泳道内容。现有入口无变更，无需反向应用。已合并后禁用工具/撤销注册（如入口无新变更可反向应用经批准候选），保留用户 session/历史，复跑安全测试；不触碰任何 L3 数据。没有持久格式迁移和用户数据回滚需求。

本轮未 commit、push 或发布；未修改全量门禁或依赖，无票级签署。**B-25 独立实施增量待 IN_REVIEW 统一收口，跨平台待补。**
