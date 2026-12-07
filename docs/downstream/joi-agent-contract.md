# Joi agent 首片产品合同

首片实现对应 Work `work_6d26aeba-e0c8-4b72-8721-fcdbbb90301a`；本合同现按需求 revision 2 更新独立根约定，准备 Work 为 `work_e6f9209e-a71e-4714-8db2-a238f90113e8`（2026-12-06）。用户已选择独立根、不迁移原 Pi 数据；本 Work 仅获准工作区内准备和外部入口只读预检，不执行真实全局安装变更。文档、ledger 或负责人标签均不授予权限，也不新增历史 owner 签名要求。

## 产品与历史范围

单包增量：用户要求将 HarnessL3 实际 CLI 集成到 Joi-pi，允许改写装配。`agent.4` 将经指纹验证的 HarnessL3 0.1.10 及其锁定生产依赖作为 bundled dependency 随 Joi npm 包交付，不依赖系统 `harnessl3`、PATH 检测或外部技能。`joi harness`、工作流工具和 Web 嵌入共用当前 Joi 配置根的 `harnessl3/` 独立数据目录及其常驻后台。现有系统安装与数据根不自动迁移，也不停止系统服务；普通浏览器页面的授权边界不变。此增量覆盖下面关于独立外部 CLI 的装配描述。

2026-12-07 增量：用户要求 Joi 默认启用内置 HarnessL3 工作流及 `/web` 子标签。Joi 专用扩展在每轮注入工作流程，提供真实 CLI JSON 工具和原生确认；旧 Pi 的 Harness 绑定及执行闸门保持不变。Joi 的技能发现结果排除同名 `harnessl3`，不修改系统技能目录。网页通过同源认证的专用接口取得 HarnessL3 授权嵌入链接，使用原服务的 UI、Cookie 和数据根，不代理其 API，不关闭普通页面的防嵌入策略。旧版本服务不支持嵌入时显示明确错误；用户确认后才初始化或登记项目。以下首片历史描述保留，不作为本增量默认行为。

`@joi-pi/joi@1.7.0-agent.1` 是 Joi 自有 agent 实包，bin `joi → dist/bundle/joi-cli.js`，沿当前 Pi v1.7.0 的 `setupCli → main` 装配。目标是 Pi 替代式 agent 与扩展能力，首片新增常驻本机网页和默认思考级别配置。

`scripts/downstream/local-edition/` 的旧八菜单发行、数据及旧 Harness 均保留。冻结 Plan B 的默认 Harness、只读 Web、B-14–B-38 和历史验收只约束各自旧交付；它们不禁止本次明确授权的 Joi 新入口及配置写能力。上游 `pi` 入口仍维持旧装配；Joi 入口在创建 runtime 前选择不含默认 Harness 的内置扩展集合。Harness 实现和冻结测试不变，可经显式扩展路径另行加载。

不修改 agent loop、会话格式、工具或 TUI 核心，不升级上游，不改固定基线、九项保护哈希、PoC/PTy/v3/v4 文件或绑定，不绕过 guard。

## 启动与配置根

原生参数先经现有 `applyAgentDirArg`，其余原样交给 `main`；`--` 后的参数仍是消息。交互、print、JSON、RPC、会话、工具、扩展及资源开关沿原生实现。`web [status|start|stop]` 是保留的 Joi 管理子命令。

正式 Joi agent 默认配置根已确定为独立 `~/.joi/agent`，与现有 `src/joi/launcher.ts:15–17` 一致。不迁移原 Pi 的凭据、扩展和会话，不接管或删除 `~/.pi`，旧菜单源码、发行及用户自选数据目录保留；独立根不表示复制旧数据。所有测试仍显式使用工作区隔离根，不能据此声称真实根已初始化或全局入口已切换。

原生覆盖能力保持：`--` 之前的 `--agent-dir DIR` 经 `applyAgentDirArg` 设置绝对 `PI_CODING_AGENT_DIR`，重复时最后一个有效；随后按原生 `PI_CODING_AGENT_DIR`、`JOI_CODING_AGENT_DIR`、独立默认根选择。`--` 后的同名文本仍是消息，不是目录参数。已有环境变量或显式参数可以覆盖独立默认，正式启动前应在目标终端核对；不为默认策略删除原生参数能力，也不自动清除持久环境设置。项目 `.pi/settings.json` 和显式会话/扩展路径仍保持原生语义，不承诺把一切显式外部资源强制隔离。

启动器 `:14` 的 provisional 注释是未更新措辞，不改变实际选择；本次不改产品源码。`canonicalRoot()` 会创建目录，即使 `--version` 或 `web status` 也先经过它，所以只读预检不运行真实根入口。真实全局 shim 切换、正式根首次启动及必要回滚写入须由具备对应外部写边界与独立操作授权的后续执行者处理，不以方案问答代替。

启动器管理后台独立于扩展开关。后台地址和失败诊断仅写 stderr，不写入 agent 的 JSON/RPC stdout。后台失败时明确报告网页不可用，随后继续原生 agent；不会换成简化聊天、菜单或假响应。

## 后台身份与安全

每个 realpath 规范化配置根对应一个 `joi-web-v1` 后台。Windows 根忽略大小写，根标识为规范化路径 SHA-256。服务描述含协议、发行版本、根标识、随机实例、端口、PID 和随机 token；私有文件使用 0600，根目录使用 0700。Windows 实际 ACL 继承配置根所属用户权限，POSIX mode 不代表 Windows ACL 隔离。

生命周期通过 proper-lockfile 串行化，启动器锁可在 10 秒过期后恢复；获取锁最多约 12 秒，启动就绪等待最多 10 秒。服务另持有持续续租的 resident 锁，崩溃后 5 秒过期，防止丢失启动器或延迟启动产生两个存活实例。复用须用 token 探测协议、实例、根和版本。仅连接拒绝可认定端点陈旧；超时、非法描述、不兼容版本或未知监听者均报错，不接管也不强杀。损坏描述需人工核定归属，不能据无法解析的内容再启动并存后台。子进程脱离终端运行，CLI 退出保留后台；`joi web stop --agent-dir DIR` 只停止刚验证身份的实例。

HTTP 只绑定 IPv4 `127.0.0.1` 动态端口；静态路径仅 `/` 与 `/app.js`。所有请求校验准确 Host，存在的 Origin 必须同源，跨站 Fetch Metadata 被拒绝。所有 API 读写需要 bearer 或有效浏览器会话。URL fragment 内 bootstrap token 由页面交换为 8 小时、HttpOnly、SameSite=Strict 的 cookie，随后移除 fragment；cookie 写操作还要求同源 Origin。停止接口仅 bearer 可用。页面和 API 不回传 token、凭据、完整配置、项目路径或会话内容，无 shell、任意文件、通用 RPC 或镜像推理能力。

本地同一用户可以读取自己的配置和 token；此服务不是抵御同一账户恶意进程的安全边界。共享机器应保护配置根的 OS 权限。网页不声称模型远端可用已验证。

## 配置事务

白名单仅 `defaultThinkingLevel`，值为 `off|minimal|low|medium|high|xhigh|max`。请求必须带 version=1、正确 rootId 和文件内容 revision；多余字段、跨根、错误版本拒绝。revision 用于乐观并发控制，不比较序列化的对象。

通过 Pi `SettingsManager` 和 `FileSettingsStorage` 保存；在 Pi 文件锁内检查版本，按字段合并，`flush()` 后检查 `drainErrors()`，再经新 manager 读回。后台发布就绪前 append-open 创建空文件，使随后启动的 Joi 原生 Pi runtime 从第一次持久化就使用同一个文件锁；配置适配器单独使用时首次保存同样建立文件。不截断原文件；保留其他设置，存储/解析错误不能伪报成功，并发更新返回 409。共享真实 Pi 根和任意外部写入者的首文件竞争不属于本轮隔离验证。

网页显示“已保存，下次启动生效”，不改变正在运行的 session。原生 CLI、模型参数/模型级设置、已有会话及受信任项目设置可能优先，全局默认只为未被覆盖的新 agent 提供起始值，最终级别受模型支持范围约束。

## 发行与验收

离线构建沿 `npm run build:offline`，在共享 bundler 增加 Joi CLI、后台 entry，复制网页到 dist；资产通过 `config.ts` helper 定位。`scripts/downstream/agent-edition/pack.mjs` 从完整 dist 创建独立 stage 并执行 `npm pack --ignore-scripts`，保留 worker、WASM 加载依赖、主题、文档等资源；外部运行依赖沿现有精确版本，不增加框架。

必须从隔离安装实包、非源码 cwd 验证 CLI、后台和网页；源码或 unbundled dist 的通过不替代实包验收。无真实 provider、key、正式配置或全局安装。测试使用 `test/suite/harness.ts` + faux provider，以及正式 CLI 加载的 faux 扩展。Windows 真终端退出/取消需要独立实测，非 TTY 测试不能替代。

`verify-patch-ledger.mjs` 只为本片 13 个精确源码/测试新增路径和明确 wiring 路径增加分类，其余旧检查保留。逐文件登记仍双向核对；未在清单里的 Joi 文件不会获得任意通行。构建/门禁错误必须记录实际退出码，不能用旧记录替代。

源码切片回退仅涉及本片新增文件与 wiring/ledger 增量，先用已验证身份的停止入口清理本片后台；不是本次准备操作。全局发行切换/回滚另以 [实施报告](joi-agent-implementation-report.md)“独立根合同与全局入口只读预检”的目标、身份、停止条件及步骤为准。先备份旧包六文件和三个 shim，任何时点身份漂移都停止，不覆盖未知安装或删除真实数据。此处不授权外部写入、删除旧功能/真实配置或停止未知进程。
