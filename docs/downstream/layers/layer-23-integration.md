# 第 23 层稳定生产树集成检查与登记

日期：2026-12-03；Windows（win32），Node v24.22.3，npm 11.19.1。生产根 `I:/AI/Joi-pi`；HEAD 与 `baseline/v1.7.0` 均为 `fb0fe823539f6d04850f6e34748c01f01f212e1f`。仅治理收口，不实现产品、不合并候选、不签署票级 DONE。**B-13 仍 IN_REVIEW，六票独立增量仍 IN_REVIEW，跨平台待补。**

## 1. 开工精确预检

前序报告 `layer-23-preflight.md`、`../b21-implementation-report.md`、`../b23-implementation-report.md`、`../b25-implementation-report.md`、`../b33-implementation-report.md`、`../b15-local-increment.md`、`../b16-local-increment.md` 已核读。Git 实际净变更（不是目录概称）：606 唯一路径，593 addition、4 small、9 exception、0 unknown、0 forbidden；原 ledger 409 条，缺登记 197 条。基线/HEAD 同一 SHA；三个既有 M 文件为根 package.json、coding-agent extensions/index.ts 和 build-coding-agent-bundle.mjs，第四个 small 为新增 CI 文件。本轮不改它们。实际 guard 的逐路径 `--explain` 输出为 `.artifacts/layer-23-integration/initial-guard.stdout.log`，197 个拒绝为对应 stderr。

逐路径复算 bytes/SHA-256，并与前序明确字节清单比较，全部匹配：

| 来源（不是从 ledger 导出授权） | 数量 / 结果 |
|---|---:|
| `.artifacts/layer-23-preflight/after.json` protected | 226/226 |
| `../b21-evidence/fingerprints.json` entries（仅两项由明确前序 mutable 末态替代；原历史值保留） | 72/72 |
| `.artifacts/b23/delivery-fingerprints.json` | 20/20 |
| `../b25-evidence/fingerprints.json` | 39/39 |
| `../b33-evidence/fingerprints.json` newFiles/candidateFiles/evidence | 53/53 |
| `.artifacts/b15-local/fingerprints.json` | 36/36 |
| `.artifacts/b16-local/delivery-1.json` | 4/4 |

计数之间有重叠，不相加作为唯一路径数。精确当前字节与预检文件在 `.artifacts/layer-23-integration/before.json` 和上表各原始清单；`registration-plan.json` 对每个可登记项目记录字面路径、预期/实测相同的 bytes/SHA、ticket、来源及现行独立 guard 分类。`classify.mjs` 只交叉核对清单中的逐路径记录与 guard 实测库存，不从目录批量纳入路径；首次执行在候选目录名拼接处 ENOENT、exit 1，登记计划已完整写入忽略目录但未触碰 ledger；改用精确候选索引路径后再核对原计划等值、实际候选，exit 0。未改历史清单或策略。

关键保护路径实际复算如下（完整其余保护路径见快照）：

| 路径 | bytes | SHA-256 |
|---|---:|---|
| `packages/coding-agent/test/harness-ask-user.test.ts` | 6492 | `aa801abe16eb6b501c259dda3af744a720560fd0442d5585613dfa8d0f2f8fee` |
| `packages/coding-agent/test/harness-extension.test.ts` | 3426 | `9bf25a1cbc8fcba8a9d2732c3457f1fb3ed577ef6ce896f37ee61fb48882eec0` |
| `packages/coding-agent/src/extensions/harness/downstream/index.ts` | 7329 | `4dee137f67eecb67d992c4400ed3cd7f81cc0b54e19d0d05337952cd178ef7c8` |
| `packages/coding-agent/src/extensions/harness/b21-skills/manifest.ts` | 6638 | `e0559074322f50c375e59666869c9ccafd9347c61ec9f938a9c36ce153c8a1a4` |
| `packages/coding-agent/src/extensions/harness/b21-skills/manifest.test.mjs` | 8398 | `b1d5b480929dc90057c2fe48690d1997b5ad67076a13177595c200ec9d915bbe` |
| `.artifacts/b13-review-2/biome.json` | 144 | `f9e78f872e15530ad298906dbb5b19aee848c4965a4a8debe3bf488e046d430e` |
| `docs/downstream/patch-ledger.md`（开工） | 206012 | `fe1b32743be89b99655a1894d2eb7ca3efe8ac657aa7894d478c8d91f3b0b790` |
| `docs/downstream/plan-b-status.md`（开工） | 8485 | `916508787471b7151b18bf22a9cebc2fb56c8f88bbbdf630d72f8b1ddc74fa6b` |
| `docs/downstream/gap-register-2026-12-03.md`（开工） | 13644 | `2cd27d5d3d4d25c6f15778dd4c2e67dfce6105c3acee442a03ff3853cd74273c` |

九冻结文件依原独立固定映射校验，v1/v2 各 10/5 条目保持现字节；v3 3476B 历史绑定保留，不冒称现文件仍是 v3；v4 只覆盖已授权两个测试文件。PATCH-352 的 v4 当前沿革非新例外，也未变。G1/G2/G3 已有独立 PASS、历史 18/18 联合测试沿用而不重放，G2 只对应 B-13 历史那次结构性登记。

## 2. 本轮真实检查 / 构建

证据目录 `E=.artifacts/layer-23-integration/`（已确认 Git ignore），每次实际命令的 JSON 元数据、stdout/stderr 原始日志分别为 `<label>.json`、`<label>.stdout.log`、`<label>.stderr.log`。`run.mjs` 使用真实 Node/npm CLI、生产 cwd、临时独立 HOME/TEMP、离线 npm（无新依赖或外部下载）；不改变脚本参数或真实配置。无新证据名 `biome.json`/`biome.jsonc`。

| 标签 | 实际命令 | exit | 结果 |
|---|---|---:|---|
| initial-guard | `node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain` | 1 | 606/409，197 未登记，unknown/forbidden 0/0 |
| readonly | `node scripts/biome-check.mjs` | 1 | 配置反序列化失败，5 个未知键；没有进入格式化扫描 |
| check | `npm run check` | 1 | 原样带 `--write`；同一配置错误，后八个阶段未执行 |
| build | `npm run build:offline` | 0 | 固定官方 catalog integrity 通过、真实 11 workspace、89 bundle files、9.7 MiB，Harness inlined |
| tsc-root | `node node_modules/typescript/bin/tsc --noEmit` | 0 | 独立补诊断，无错误，不替代完整 check |
| tsc-examples | `node node_modules/typescript/bin/tsc --noEmit -p packages/coding-agent/examples/tsconfig.json` | 0 | 独立补诊断，无错误，不替代完整 check |

完整 check 之前先执行真实根只读 Biome。它在目录配置发现时即 fatal abort，未进入检查/写修复；据此执行原样命令，并立即比对 `before.json`、`after-check.json`：5847 Git 可见路径、另 129 个已知保护/历史路径（含两项不存在的路径标记）合计 5976 项全部相同，HEAD/index 字节不变。本次未观察到自动修复；不能称成功的 `No fixes applied`。不存在 `.artifacts/biome.json`，唯一实测诊断是 `.artifacts/b13-review-2/biome.json` 的 command、args、startedAt、exit、signal。完整链中 pinned/runtime deps、TS imports、entry graphs、install-lock、两个 tsc、browser-smoke 八阶段均没有由该次 check 执行。随后两个 tsc 命令为独立补测，未将其算作完整链通过。

生产离线构建在 check 失败后独立实际运行，固定 `@earendil-works/pi-ai@1.7.0` catalog SHA `85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21` 通过；telemetry、schema、chord、tui、codemode、mcp、ai（provider data 生成校验通过）、durable、env、agent、coding-agent 构建均成功，最后真实 unbundled tsc、copy-assets、esbuild bundle。实际 bundle 目录 89 普通文件（逐文件指纹 `E/bundle-fingerprints.json`）、CLI launcher 160B / `e79626f2dd6f94aa45d30f3fa63cd84319a6eefcd150b353cfaf274366926774`。`after-build.json` 与开工快照全部相同（不含正常忽略构建产物）；不把构建成功当已安装或未接入模块已经装配。未对源码、测试做任何本轮修正。前序 B-21 五处 TS18046 修复得到本轮根 tsc 与实际生产 build 补证。

## 3. 合法路径登记，拒绝者精确决策包

原 409 条 id/顺序/status/其它字段及旧 v4 修订块保留；追加 191 条已在前序逐路径清单核对成功的 A 项、1 条本任务明确的新报告（B-03 治理证据）。仅为现行字节证据更新状态板/缺口两文档的指纹沿革，不原位刷新历史值，不再次利用 G2。新增条目逐路径完整清单（ticket/path/type/reason/test/removal/upstream/authorization/bytes/SHA-256）为 `../patch-ledger.md` PATCH-410–601 以及 `E/new-entries-final.json`（`new-entries.json` 为首次落盘时的草案字节证据）；原记录为 `E/ledger-before.md`。不以 ledger 当独立权限来源。

| 票 | 登记数 | 先前证据来源及界限 |
|---|---:|---|
| B-15 | 12 | 11 个私有模块/脚本文件与历史阻塞报告，21/21 局部测试非本轮复跑 |
| B-16 | 5 | 4 个 UI 文件与历史阻塞报告，22/22 及两组 ConPTY 16/16 各为先前实测 |
| B-21 | 95 | 72 个交付含 seed，23 个前序历史证据；两份修复以预检后精确现值登记 |
| B-23 | 4 | 三个脚本及独立报告；25/25、正式 6/6 为既有实测 |
| B-25 | 40 | 39 项逐文件清单与报告；25/25 局部测试为既有实测 |
| B-33 | 35 | 17 项新文件、18 项历史证据；35/35、隔离候选安装为既有实测 |
| B-03 | 1 | 本报告，不为其他路径授权 |
| 合计 | 192 | 原 409→601；不表示票级放行 |

实际 197 个开工欠登记路径中尚有六个（均为 A/addition；无 unknown/forbidden）。其中 B-14 超出本轮指定六票登记范围；其他五条虽为允许类型并可测量，但前序任务清单缺少独立完整字节对，不能用本轮自测数值补造授权清单。未修改其内容，需 owner 明确补齐以下精确登记范围/指纹（无额外例外、无 glob；确认后只追加原路径）：

| 拟登记 ticket | 精确路径 | bytes | 当前 SHA-256 |
|---|---|---:|---|
| B-14 | `docs/downstream/b14-implementation-report.md` | 6836 | `be8731f1792f2858548a4439c65cee12e586701726f54715bc9938435b902e98` |
| B-15 | `docs/downstream/b15-local-increment.md` | 10794 | `46b8fe0115c80eb1b9a975cf5cabcd821b79e846fee2363d5453b0863452df6b` |
| B-16 | `docs/downstream/b16-local-increment.md` | 15874 | `0d0b14494c22f81240dc7e18f5ec704f39bf6291f6447721b363944c0383ce4e` |
| B-25 | `docs/downstream/b25-evidence/fingerprints.json` | 6762 | `1056631bf5386b29f35ad632a95ec1662697a50e5a6237cea4480b2d69c50b2a` |
| B-33 | `docs/downstream/b33-evidence/fingerprints.json` | 10592 | `f6cc849863c83b2b107c25ca9aff07d219a13aadf8b59d5a69d138c89cf07cef` |
| B-03（治理） | `docs/downstream/layers/layer-23-preflight.md` | 18089 | `8237db3165b216b7d9fc4f8651c91a7aa93eb1eb324ddf1a47762fed9d461038` |

本报告、状态板、缺口及 ledger 首次完整落盘后，顺序实跑 `node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain` 与 `npm run check:patch-ledger`：均 **exit 1**（`E/guard-before-final.*`、`E/ledger-before-final.*`），各 607/601，594 addition、4 small、9 exception、0 unknown、0 forbidden；仅六条上述未登记拒绝，无其它 FAIL。文档记录这些结果与指纹沿革后再顺序复跑双 guard，以 `E/final-guard.*`、`E/final-ledger.*` 为最终原码；不将白名单合法分类等同完整登记通过。未修改 guard、check、Biome、tsc、九冻结或 v1–v4 文件。

### 3.1 本轮 fail-closed 回归

真实执行 `node --test scripts/downstream/verify-patch-ledger.test.mjs`，exit 0（`E/guard-negatives.*`）；原测试以隔离真实 baseline clone 和 ledger 内 601 个已登记路径构造完整允许的夹具，不包含生产树尚未登记的六条。1/1 test、fail/cancelled/skipped 0。实际 91 次门禁子调用：88 个拒绝场景均 exit 1，3 个正常/恢复场景均 exit 0。每个 CASE 及实际退出码在原始 stdout、`E/guard-cases.json`；覆盖缺失、错误 schema、畸形 JSON、多块、增键、越界路径/类型、固定 bytes/SHA 变化、index/worktree 不一致、未登记、禁止路径以及 ledger 自授权等拒绝。夹具恢复及生产 601 条指纹全部相同，Git status 相同（原始 RESTORATION 日志）。此次未修改测试、门禁或绑定；隔离通过不能替代生产双 guard 结果。

## 4. 未应用候选、依赖及权限判断

现有候选只核对字节证据，不合并、不批准、不重新生成。`E/candidates.json` 含实际 10 个候选的 **完整字面 base 路径、candidate 文件路径、diff 路径及三方 bytes/SHA-256**；base/candidate 全部与原索引匹配，B-15/B-25 diff 与其原索引匹配，B-33 diff 与先前清单匹配。下表列出当前实测字节与各 diff 的引用；完整哈希以该 JSON 为逐项可复算决策包（仅为现态记录，不代表新绑定获批）。

| B票 / 目标 | base→candidate bytes / diff bytes | 权限及未完成依赖 |
|---|---:|---|
| B-21 `packages/coding-agent/src/extensions/harness/downstream/index.ts` | 7329→9159 / 3589 | PATCH-352 v4 现字节固定；与 M2/B-25 合并后需新精确决策，未有统一结果 |
| B-21 `scripts/build-coding-agent-bundle.mjs` | 10227→10767 / 1653 | M 为既有 small，但现任务保护；需集成审批；B-21 asset helper 与实际静态资源布局尚缺，B-22 等 B-21 |
| B-25 同一 shared index.ts | 7329→7413 / 1283 | 同一固定入口，需统一方案/精确决策，真实会话与批准的正常网络互操作待补 |
| B-15 同一 shared index.ts | 7329→7468 / 1805 | 同一固定入口，候选骨架；B-14 归档、生命周期/reset、取消接线未完成，不作批准 |
| B-33 `packages/coding-agent/src/package-manager-cli.ts` | 43184→44919 / 2950 | 现行 M unknown，需 owner 独立精确范围决策 |
| B-33 `packages/coding-agent/src/utils/version-check.ts` | 3567→3995 / 1139 | 现行 M unknown，需 owner 独立精确范围决策 |
| B-33 `packages/coding-agent/src/config.ts` | 25306→25313 / 812 | 现行 M unknown，需 owner 独立精确范围决策；与 B-21 资产 helper 最终内容也尚缺 |
| B-33 `packages/coding-agent/package.json` | 3969→1491 / 3727 | 现行 M unknown，owner 决策；此为暂存 manifest，不能直接替换 workspace manifest |
| B-33 `packages/coding-agent/install-lock/package.json` | 317→333 / 692 | 现行 small；仍需 B-34 发布及锁步审批 |
| B-33 `packages/coding-agent/install-lock/package-lock.json` | 52151→52199 / 3414 | 现行 small；仍需 B-34 生成器、兼容性和锁步审批 |

B-21 的 config helper、B-14 完整选择/读取正文及 B-16 正式入口均尚无最终合并内容，本轮不给它们假定 hash 或批准。B-16 已报告没有共享入口 patch。B-33 的 install-lock 生成器、下游托管根、workspace 改名或 npm alias 方案待 B-34 决策；隔离候选真实安装不等于生产发行。所有变更前须用最终一次合并内容重算 exact paths/bytes/SHA、按现行边界授权、review 后重跑门禁；不能用旧 diff 作为新合并授权。

B-23 依赖 B-08，前序报告说明原 B-04 历史 tar 缺失；本轮不重取、不宣称再次核验 tar。沿用已登记 L3 真实固定副本 417/417 核验以及三层隔离恢复、原正式 6/6 的既有证据；B-37 自动备份挂钩、实际停写根、权限/容量/加密策略仍待正式实施，不对真实数据运行。

## 5. 残余风险及解除条件

1. 历史配置名冲突 C1：只允许 owner 批准 `layer-23-preflight.md` §2.3 的精确 144B/SHA 文件 `.artifacts/b13-review-2/biome.json` → `.artifacts/b13-review-2/biome-command.json`，保持原始字节和旧路径索引，允许后续固定消费者用映射读取；新名须不存在。当前保留原路径，不搬移旧证据。原样完整 check exit 0 后才进入 B-13 独立核定，不重放 G3，不签 owner。
2. 六条待登记范围/指纹按 §3 独立确认后再追加，不能依据台账给权限；最终双 guard 须退出 0。现行白名单和绑定没有变化，未知候选未应用。
3. B-14 依赖 B-12/13；B-15/B-16 已有独立局部增量，正式装配依赖完整 M2 接线；B-17 依赖 B-14/15/16。其余票的真实直接前置见 `../plan-b-status.md` 第23层当前表，不提前放行。
4. 最终发行 pack/install/start、真实交互与故障恢复未在本轮执行；用户提供合规真实 LLM 通道和预算后再做真实推理，不能用局部 faux 或已有候选安装证据升级为最终运行。Linux/macOS 待补，Windows 当前实测不降门槛。
5. 历史 REVISE/FAILED/no-go、旧时点状态与旧日志原样保留，不重写失败。最终旧条目字节重建、全部现行 ledger 指纹、四个预期变更和候选完整性以 `E/final-integrity.json`、`E/current-ledger-fingerprints.json` 和前后快照为复算证据。仅 `patch-ledger.md`、`plan-b-status.md`、`gap-register-2026-12-03.md` 与本报告为本轮 Git 可见交付，其余为忽略证据、正常生成的 dist/catalog。未操作本地凭据/真实用户数据，未联网获取源、commit/push/发布或终止其他进程。
