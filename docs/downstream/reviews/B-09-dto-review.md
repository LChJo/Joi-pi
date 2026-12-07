# B-09 DTO 语义独立评审（第二人，只读）

- 日期：2026-12-03。范围：仅 B-09 决策与 PoC 的 DTO 语义维度；不实施 B-27/B-28 或任何后续票。
- 基线：`fb0fe823539f6d04850f6e34748c01f01f212e1f`（HEAD 即 `Release v1.7.0`，分支 `plan-b`）。平台：Windows；**跨平台待补**。
- 方法：只读通读决策、PoC 两文件、全部 5 份证据、票面 B-09/B-27/B-28 原文，以及 fork 真实源码（model-runtime.ts、models.ts、auth/resolve.ts、provider-composer.ts、runtime-credentials.ts、model-registry.ts、anthropic.ts、openai.ts、interactive-mode.ts 引用段、source-resolver.ts、biome.json）。另以只读 `node -e` 复算哈希（仅读取明确列出的文件，不写任何文件）。未重跑 PoC/build/check/guard：runner 与测试会写证据文件，违反本次只读边界；用例与退出码以留存日志核对。
- 凭据边界：未读取、未打印、未哈希、未移动、未删除本地凭据文件；本报告不写出该文件名。PoC 使用隔离 HOME + 内存 CredentialStore，不触及真实用户数据根。

## 结论：ACCEPT

**阻断性发现 0 项；建议性观察 5 项（O1–O5）。**

**对 B-27/B-28 的输入判断：可用。** 三态模型、来源/脱敏、刷新时间与 stale/epoch/seq 语义自洽，与真实源码及留存证据一致，可作为 B-27/B-28 的最终语义输入。O1、O2 是决策已明确委托给 B-27/B-28 设计阶段的规则缺口，须由下游在设计中吸收（见各条修复方向），不构成对 B-09 结论的返工。本评审不代表 B-09 票级 DONE（票级裁定属 owner），不改变状态板与 ledger。

## 1. 用例与退出码核对（12+1）

| 断言 | 证据 | 判定 |
|---|---|---|
| 12 子用例 + 1 父测试 = 13/13 PASS，fail/skip=0，EXIT 0 | `docs/downstream/b09-evidence/tests.txt`：逐条列出 12 个子测试名（与 C01–C12 顺序一致）+ 父测试；`tests 13 / pass 13 / fail 0 / skipped 0`；末行 `EXIT 0` | 有日志支撑 |
| 成功轮执行环境 | `execution.json`：node v24.22.3、win32、exitCode 0、error null、verifiedShards 43、sandboxRemoved true | 有日志支撑 |
| 12 用例输入/预期/实际 | `cases.json`：C01–C12 齐全；catalogCounts anthropic=18 / openai=41；fetchAttempts=0；各用例计数与决策 §4 表逐项一致（C02/C03/C04 A=18，C11 O=41/A=0，C12 O=41+getAuth 拒绝+mockRefreshCalled） | 有日志支撑 |
| 失败尝试保留不改判 | `attempt-02-tests.txt`：C12 `0 !== 41`（断言位于当时测试 :149），tests 13 / pass 11 / fail 2，`EXIT 1`；`attempt-02-execution.json` exitCode 1 | 有日志支撑，与决策 §4“执行尝试与并发发现”叙述一致 |
| 失败轮→成功轮仅改测试、未改生产代码 | 两份 execution.json 的 sources 对比：model-runtime.ts / models.ts / model-registry.ts 哈希完全相同；snapshot.test.ts 由 `f6fe7d50…` 变为 `8a5dd1c1…`；run.mjs 不变（`d3893f84…`） | 交叉核验通过 |
| 当前字节即成功轮字节 | 只读复算：5 个 sources 文件 SHA-256 全部匹配 `execution.json`；9 个冻结文件匹配 frozenBefore/After；`models.all.json` 匹配常量与 lock.inputSha256（`85500ddb…`）；43/43 shard 匹配 lock.manifest；PoC 字节数 3463 / 10020 与 `b03-poc-exception-v1.md` 记录一致，哈希与例外记录一致 | 独立复算通过（mismatches: 0） |
| 登记状态一致 | `patch-ledger.md` B-09 条目 PATCH-189–193、196、205、206 均 `delivered-not-DONE`；`plan-b-status.md` B-09“本轮交付、待复核”，保留 DTO 独立评审缺口 | 无矛盾 |

**无证据/已披露不作为证据的断言（决策已自行披露，非冒充已验证）：**

1. 初版 C01–C10 轮（11 测试、退出 0）日志被覆盖，未留存——决策 §4 第 1 条明示“不作为当前独立留存证据”。
2. biome format 辅助命令退出 1、处理 0 文件——无留存日志；机制经静态核验成立：根 `biome.json` 的 `files.includes` 为白名单，不含 `poc/**`。决策明示“没有格式化验证通过的声明”。
3. npm archive integrity 沿用 A0 锁定来源证据，本次不联网复验——决策 §3 明示。
4. “fetch 调用数 0”不是 OS 级网络沙箱证明；C04“有效”仅指未过期形状合法；C09/C10/C12 的过滤器/鉴权 hook 为 mock——决策 §3 均已明示。

除上述已披露项外，决策中的事实性断言均有日志或源码支撑（见 §2）。

## 2. 源码追踪逐项核验（决策 §2 表 vs 当前字节）

| 决策断言 | 实际源码 | 判定 |
|---|---|---|
| 初始化注入 CredentialStore、modelsPath:null、refreshOnCreate:false | `model-runtime.ts:218` create；PI_OFFLINE=1 → modelNetworkEnabled=false | 一致 |
| 初始/重组快照按既有 configuredProviders 重建 available，不保证已执行 filterModels | `model-runtime.ts:334–341` updateModelSnapshot：`available = all.filter(configuredProviders.has)`，无 filterModels | 一致 |
| 全量刷新并行 getAvailable/checkAuth/credentials.list，最新 seq 才提交，失败留旧快照 | `model-runtime.ts:343–372` runAvailabilityRefresh（seq 守卫后才替换 snapshot）；`:374–387` queueAvailabilityRefresh（失败记录 error 并 rethrow） | 一致 |
| provider 级同步、序号防旧覆盖 | `model-runtime.ts:389–438` refreshProviderAvailability（先 ++availabilityRefreshSeq 使旧全量 pass 失效；providerSeq 守卫）；`:600–620` synchronizeCredentialState；`:622–642` set/removeRuntimeApiKey | 一致 |
| checkProviderAuth：OAuth 只看类型与 provider 支持，不看 expires | `models.ts:692–727`：`credential?.type === "oauth"` → 仅检查 `provider.auth.oauth` 存在即返回 `{source:"OAuth",type:"oauth"}` | 一致 |
| 有 auth 才收集模型，再 filterModels | `models.ts:729–753` getAuthenticatedProviders → getAvailable flatMap filterModels | 一致 |
| getAllAvailable/getAvailableOfType 另走全类型，可能用 filterAllModels | `models.ts:755–783`；openai.ts:28–29 对 OAuth 剔除 classifier | 一致 |
| 带参 getAvailable 只返回局部结果，不提交同步快照；getAvailableSnapshot 不检查不刷新 | `model-runtime.ts:490–506`（局部路径直接返回 models.getAvailable）；`:508–510` | 一致 |
| isUsingOAuth 读缓存 auth；listCredentials 只列元数据；状态优先 runtime→stored→配置→auth 检查 | `model-runtime.ts:544–546`、`:651–653`、`:655–672` | 一致 |
| source 集合 stored/runtime/environment/fallback/models_json_key/models_json_command；environment 是上游分类 | `provider-composer.ts:112–117` AuthStatus；`:733–747` configuredRequestAuthStatus；getProviderAuthStatus 末支把任意 check 结果（含 keyless mock、provisional “configured provider”、virtual）都标为 environment | 一致，C10 实证 |
| runtime key 不持久化，list 合并 runtime 元数据 | `runtime-credentials.ts` list：store.list + overrides 合并；C08 cases.json 中 list 含 runtime key 条目而 base 无存储 | 一致 |
| 注册可先 provisional configured，后台 refresh 未完成 | `model-runtime.ts:933–945` registerNativeProvider（void refresh）、`:952–968` markProvisionallyConfigured、`:970–991` registerProvider | 一致 |
| TUI /model 精确匹配优先快照，未找到才刷新，失败仍搜缓存 | `interactive-mode.ts:5499–5536` findExactModelMatch | 一致 |
| facade getAvailable 为快照副本 | `model-registry.ts:68–70`（展开复制）、`:120–121` 状态委托 | 一致，C02 registry=18 实证 |
| Anthropic key resolve 不联网验证 | `anthropic.ts:28–72`：仅读 credential/ctx.env；workload identity federation 返回 auth:{}+env，亦无网络 | 一致 |
| getAuth 过期 OAuth 触发刷新、失败拒绝 | `auth/resolve.ts` resolveStoredOAuth：默认 5 分钟最小有效期，expiresSoon → refreshStoredOAuthCredential；refresh 抛错 → `ModelsError("oauth")`，存储凭据保留待重试 | 一致，C12 实证 |
| runtime snapshot 本身没有版本/时间 | `model-runtime.ts:102–108` ModelRuntimeSnapshot 仅 all/available/configuredProviders/storedProviders/auth | 一致 |

实验确经 source-resolver 导入当前源码（`run.mjs` `--import ./packages/coding-agent/src/experimental/source-resolver.ts`；resolver 将 `@earendil-works/*` 映射到 tsconfig paths 源码，拒绝回落 dist）。PoC 使用真实 ModelRuntime/Models/ModelRegistry 与固定官方 catalog；mock 仅用于票面 B-09 步骤 2 明确允许的凭据/过滤器输入，不违反“不得以桩代码替代真实源码”的约束。

## 3. 语义逐项评审

### 3.1 三态（available / configured / unknown）

- 判定级联自洽：available 要求模型在最近完整成功稳定快照中；configured 覆盖“provider configured=true 但模型不在快照（C09 filterModels 收窄）或刷新未完成（provisional）”；unknown 覆盖无资格且 configured=false、从未刷新、刷新失败。stale=true 时旧状态仅作历史展示，首次未刷新为 unknown。各行条件在“available 优先、configured 次之、unknown 兜底”读法下互斥且完备。
- **available ≠ callable 有实证**：C02 假 key、C03 过期 OAuth、C04 未过期 mock OAuth 均 A=18；C12 过期 OpenAI mock OAuth O=41 但 getAuth 拒绝。决策强制 `verification=not_checked` + 固定“本地可选，未验证调用”文案，禁止“鉴权成功/凭据有效/已验证可调用”。误用为可调用的通道在规范层已封死；剩余风险属 B-28/B-31 实现与契约测试职责（决策已要求继承 C01–C12）。
- “不在 DTO 层按有无已存凭据再过滤”的理由成立：C05（环境来源，list=[]）与 C10（keyless mock，list=[]）证明额外过滤会错误隐藏合法资格。
- 过期 OAuth 仍可 available 且 verification=not_checked，与 checkProviderAuth 不看 expires、getAuth 才做 5 分钟窗口刷新的真实分工一致。

### 3.2 来源与脱敏

- AuthStatus 来源集合与决策映射一致：models_json_key/command→config_file、fallback→extension（fallback 仅在 extension.apiKey 提供时返回，映射正确）、其余直映射、无法确定→unknown。`{configured:false}` 无 source 时映射 none/unknown 合理。
- environment 分类不保证来自环境变量：C10 mock keyless 被标 environment/label=mock keyless；anthropic federation、provisional “configured provider”、virtual 均走同一末支。决策“不能据此宣称来自某一变量”正确且必要。
- 脱敏白名单无泄漏路径：DTO 字段不含 key、command、原始 label、路径、headers、env、baseUrl（含查询串）；reason 为固定枚举，禁止透传原始异常字符串——必要，因为 `getError()`（model-runtime.ts:512–522）聚合的 availabilityError 是原始 error.message，可能含存储路径或命令输出；label 是 provider 任意字符串（C10 实证），亦不可投影。
- listCredentials 仅元数据（CredentialInfo {providerId,type}），且合并 runtime 覆盖≠磁盘列表；决策禁止以其代替资格判定、禁止读取/投影 Credential 内容，与源码一致。
- “不为投影额外调用 getAuth”正确：getAuth 可触发 OAuth 联网刷新与 models.json `!command` 执行（resolve-config-value 路径），投影只读不应引入这些副作用。

### 3.3 刷新时间与 stale/epoch/seq

- observedAt（读取时间）与 refreshedAt（观察到完整成功刷新完成的时间，否则 null）区分正确；runtime 快照无版本/时间字段（已核验接口），不能把读取时间当刷新时间。
- “断连/错误不推进成功刷新时间、迟到 epoch/seq 不覆盖新结果、stale 保留旧内容但显式标注”方向正确，且与 C07（失败保留旧数组 identity + getError 暴露）及 attempt-02 竞态教训一致。
- ownerEpoch/seq/stale 明确为投影自有字段，不伪称上游原生——正确，runtime 内部 seq 为私有且全量/provider 级互相失效，不可直接引用。
- 缺口见 O1/O4：决策已识别竞态并给出“投影自有单一刷新队列”方向，但“已稳定/完整成功”未落成可实施谓词。

## 4. 发现

### 阻断性发现：0 项

未发现违反 REQ-OBJ/DEL/CON-PLANB-SRC/VERIFY/WIN-BASELINE/LOCAL-API-KEY 的事项；未发现决策、代码、证据三者矛盾；未发现脱敏泄漏路径。以下观察均属决策已委托 B-27/B-28 的设计细化，不是把内部质量偏好冒充硬性要求。

### O1（最高优先）：“完整、成功、已稳定”缺少 runtime 可观测谓词

- 证据链：
  1. `model-runtime.ts:374–387`：被更新 seq 取代的全量 pass 正常 resolve 但不提交；`getAvailable()`（:504–505）随后返回的是“当前快照”，不保证是本次 pass 的结果——attempt-02 的 `0 !== 41` 即此竞态实证。
  2. `model-runtime.ts:334–341` 与 `:952–968`：rebuild/provisional 路径可在无完整鉴权 pass 的情况下重建 available（不执行 filterModels；stored 凭据存在即先标 configured，真实 check 可能随后失败，参见 :655–672 中 #12164 注释的 stored-but-unresolved 语义）。
  3. `model-runtime.ts:490–506`：**任何消费者**的带参 getAvailable 成功都会推进 errorSeq 并清除共享 availabilityError；因此 `getError()===undefined` 不能证明同步快照新鲜（C06 已示快照可滞留旧值）。
  4. `model-runtime.ts:890–931` refresh()：全量 availability 失败被吞入内部记录，返回值 errors 仅含 catalog 错误；“refresh 成功返回”≠“资格刷新成功”。
- 影响：B-27 若按字面实现“已知刷新完成后采集”，在注册/凭据变更触发的上游后台 refresh 窗口内可能把 provisional 快照当 available 发布，或把被取代 pass 的返回当成功刷新推进 refreshedAt。窗口有界（下一次 pass 即纠正），且不破坏“available≠已验证可调用”的核心安全性质，故不阻断。
- 修复方向（B-27 设计必须吸收，保守默认）：
  - available 的操作性定义改为“投影自有刷新队列中一次**可确认**的全量成功 pass 之后、同步采集到的最近已提交资格观测”；确认条件至少包括：该 pass 未被观测到的注册/凭据变更事件取代，且采集与 await 之间无其他 await。
  - 观测到外部凭据变更/注册事件（投影自身扩展的注册钩子、凭据操作通知）即标 stale，直至下一次可确认 pass；无法确认时**默认 stale 而非 available**。
  - 明确禁止以 `getError()===undefined` 或“refresh() 未抛错”单独作为新鲜度/成功证明；成功判定须结合投影自身 pass 的完成与错误观测。
  - 在 B-27 设计文档中记录该谓词与窗口边界，并加并发契约测试（决策 §5 已列“注册和凭据更新并发”）。

### O2：非聊天模型的三态语义未定义

- 证据：三态表基于聊天快照（`getAvailableSnapshot` 仅 chat，models.ts:743–753）；DTO 字段含 modelType 能力；决策 §5 要求“聊天快照与 image/classifier 分类型”并把“非聊天模型”列入 B-28 契约用例，但未给出 image/classifier 行的 state 判定规则。openai.ts:28–29 证明非聊天资格规则确实不同（OAuth 剔除 classifier）。
- 影响：若 B-28 直接以聊天快照给非聊天模型行打标，会系统性误标。属下游设计缺口，决策已明示分类型要求，不阻断。
- 修复方向：B-28 v1 要么仅发布 chat 行，要么对非聊天类型以 `getAvailableOfType`/`getAllAvailable` 在同一 epoch/stale 纪律下另行判定，并在契约中固定；不得从聊天快照推断非聊天资格。

### O3：reason 枚举缺少 stored_unresolved（建议）

- 证据：`model-runtime.ts:655–672` 注释（#12164）：stored 凭据存在但 check 未解析时返回 `{configured:false, source:"stored"}`，上游特意保留该区分。决策示例枚举（local_auth_eligible/configured_not_listed/not_configured/refresh_failed/not_observed）会把它归入 not_configured。
- 影响：configurationSource=stored 仍保留“有存储凭据”信息，DTO 整体无信息丢失；仅 reason 粒度可选细化。不阻断。
- 修复方向：B-28 固定枚举时考虑增加 stored_unresolved（或等义码），与“无凭据”区分。

### O4：epoch 推进触发器与 seq 比较规则未写明；refreshedAt 是发布级时间（建议）

- 证据：决策 §5 仅规定“迟到 epoch/seq 不覆盖新结果”“由 B-27 投影管理”；未定义 epoch 何时递增、seq 相等/回退的处理。另 `refreshProviderAvailability`（:389–438）按 provider 提交，混合快照中各 provider 的观测时刻不同，单一 refreshedAt 只能表示发布级刷新时间，不是每模型新鲜度。
- 修复方向：B-27 设计写明——旧 epoch 一律拒绝；同 epoch 内低 seq 拒绝、等 seq 幂等；epoch 在投影 owner 重启/重连时递增；如需每模型精度，另加 per-provider observedAt（可选）。契约测试覆盖 seq 单调与迟到拒绝（票面 B-27 已要求）。

### O5：证据保真度注记（建议）

- `cases.json` 的 C06/C07/C11/C12 actual 为手写摘要而非原始捕获：C07 error 字符串省略了实际消息中的 “for anthropic”（真实 getError 为 `Availability refresh: Credential store read failed for anthropic`，测试以 assert.match 核验）；C12 的 requestAuthRejected/mockRefreshCalled 布尔值派生自断言通过。权威证据是 node:test 断言结果与 EXIT 码，cases.json 为对照说明，不构成实质矛盾。
- 建议 B-28 契约证据直接捕获原始值，减少摘要环节。

## 5. 对 B-27/B-28 的最终输入判断

**可用。** 理由：

1. 核心安全性质（available 仅“本地可选”，绝不等于“已验证可调用”）有 C02/C03/C04/C12 实证与明确文案/字段约束，兜底标注规则清晰，满足票面 B-09 验收中“DTO 语义评审通过；兜底标注规则明确”的语义维度。
2. 来源映射与脱敏白名单与真实 AuthStatus/RuntimeCredentials/getError 行为逐项吻合，无泄漏路径。
3. 刷新时间/stale/epoch/seq 的语义方向正确且与 attempt-02 竞态教训一致；O1/O2/O4 是决策已显式委托下游的设计规则，按本文修复方向吸收后即可实施，无需返工 B-09 结论。
4. B-28 契约用例须继承 C01–C12 并补齐决策 §5 所列（白名单/零凭据扫描、初始 unknown、stale/失败、字段与时间单调、非聊天模型、注册与凭据更新并发），B-35 升级重跑。

本 ACCEPT 仅覆盖 DTO 语义独立评审维度；B-09 票级 DONE、ledger/guard 整合与后续票放行不由本评审宣称。

## 6. 评审边界与改动清单

- 本次新增文件仅本报告：`docs/downstream/reviews/B-09-dto-review.md`。未修改决策、PoC、证据、ledger、状态板、生产源码、package.json、锁文件、冻结文件。
- 未运行 PoC/build/check/guard/安装/启动（均会写文件或超出只读边界）；未联网；未 commit/push。
- 只读命令：Git status/log（git_read）、`node -e` 哈希复算（输出 mismatches: 0）。起止仓库状态一致（除本报告新增）；HEAD 保持 `fb0fe823539f6d04850f6e34748c01f01f212e1f`。
- 本地凭据文件：未读取、未打印、未哈希、未移动、未删除；文件名未写入本报告或任何受版本控制文件。
- **跨平台待补**：本评审仅以 Windows 当前平台留存证据为基准。
