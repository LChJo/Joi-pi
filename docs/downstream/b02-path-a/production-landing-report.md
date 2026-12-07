# B-02 A0 生产接缝落地报告

日期：2026-12-02。范围仅限 owner 批准的 REQ-CON-A0-OFFLINE-BUILD；B-02/B-03 均不标 DONE，不提交、不推送。

## 方案与改动

生产目录 `I:\AI\Joi-pi`，plan-b / HEAD `fb0fe823539f6d04850f6e34748c01f01f212e1f`，Windows x64，Node v24.22.3 / npm 11.19.1。依赖沿用既有安装，本次未重装。

阅读隔离报告、summary、S5 日志、lock 后确认：**官方基线已有根 build:offline**，故不重复新增脚本键，而是在其最前添加一次固定输入校验与水合。构建顺序及 AI 自带 check:model-data 均保持原样；没有改 packages/ 上游源码，没有改 check、tsconfig 或测试。

| 路径 | 改动与理由 |
|---|---|
| `package.json` | 既有 build:offline 前添加 `node scripts/downstream/hydrate-catalog.mjs &&`；保留开工前既有 check:patch-ledger |
| `scripts/downstream/hydrate-catalog.mjs` | 用 SHA-256 常量及 lock 验证归档输入，失败即中止；调用官方 hydrate-model-catalog.ts，不执行 npm 发布包代码，无新依赖 |
| `.github/workflows/downstream-ci.yml` | 安装后以 `npm run build:offline` 代替会调用在线 build 的旧包装器；水合在各包编译之前；随后完整 check 与既有 scoped test/smoke |
| `docs/downstream/patch-ledger.md` | 更新 CI/根脚本理由；新增 PATCH-127–133，逐文件覆盖辅助脚本、本报告及五日志 |
| `production/01-build-offline.txt` 至 `05-git-status.txt` | 完整执行输出、退出码、前后哈希与 Git 边界 |

正式构建直接消费原归档 `docs/downstream/b02-path-a/catalog/models.all.json` 与 `lock.json`，未复制、修改它们。水合只写入忽略的 `packages/ai/src/providers/data/`；不 stage、不查该目录 Git 历史。普通 `npm run build` 仍保留上游在线行为，不能接在 A0 后使用，否则会覆盖固定数据。

## 数据来源与 integrity

官方来源：`https://registry.npmjs.org/@earendil-works/pi-ai/-/pi-ai-1.7.0.tgz`。

- npm tarball integrity：`sha512-iKryMlUYniwWbU7YU0uS7W0+cGd9c6oJ6PzRLOn8j4+1njG4c+BQq1cNawctx/npDqGeOx8ME7Gkgl6K6arPuw==`。
- 发布归档 SHA-256：`d0dd546e7c7c1dfdab6582be8a177ed1184cc857b6a876d3ef576a1cc8088a12`。
- 构建输入 SHA-256：`85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21`，1,023,676 bytes。
- 43 providers / 1858 entries；发布 manifest schema=6，structureHash=`3ee288633d9a75c317bc3d661808279975a41591576b865c2000e09567e422ab`。

tarball sha512 与逐字段转换验证沿用已通过的隔离实验（`catalog/lock.json`、`evidence/logs/03-catalog.txt`），本次未重新下载。每次生产构建重新计算公开布局输入 SHA-256，与代码常量及 lock 比对后才水合。官方 hydrator 再校验结构。临时确定性审计实际退出 0：解析全部输入确认 43/1858；43 个水合 provider 哈希逐个等于发布 lock；含 manifest 的水合哈希逐个等于隔离实验 hydrated1 快照。固定时间戳仍为 1970-01-01。

## 实际执行证据

日志带工作目录、执行时间、完整 stdout/stderr 和命令退出码。未用 tail、skip、忽略失败或放宽类型检查。

| 命令/检查 | 退出码 | 证据 |
|---|---:|---|
| `git rev-parse HEAD; git status --porcelain; node --version; npm --version; sha256sum <九文件>` | 0 | `production/04-hashes.txt` BEFORE |
| `npm run build:offline` | **0** | `production/01-build-offline.txt` |
| `npm run check` | **0** | `production/02-check.txt` |
| 临时 Node assert 审计（数据哈希、计数、CI YAML、完整 check 字符串、源码 diff、空 index、九文件） | 0 | 本报告记录断言范围；临时脚本执行后已删除 |
| `npm run check:patch-ledger -- --base fb0fe823539f6d04850f6e34748c01f01f212e1f --explain` | **0** | `production/03-guard.txt` |

构建摘录：

```text
Pinned @earendil-works/pi-ai@1.7.0 catalog SHA-256 verified: 85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21
Generated model data is valid.
Built packages\coding-agent\dist\bundle (89 files, 9.7 MiB)
exit=0
```

check 摘录：

```text
Checked 2717 files in 20s. No fixes applied.
Public package runtime imports have declared dependencies.
Entry point graphs are within budget.
packages/coding-agent/install-lock is up to date.
> pi-monorepo@0.0.3 check:browser-smoke
> node scripts/check-browser-smoke.mjs
exit=0
```

TS2345 **56 → 0**：56 来自既有隔离 S2 红灯对照 `evidence/logs/02-baseline-check.txt`（34 文件），不是本次新增生产基线 check；生产 `02-check.txt` 的 `error TS2345` 实际计数为 0。原样 `&&` 链完成 Biome、pinned-deps、runtime-deps、ts-imports、entry-graphs、install-lock、根 tsc、examples tsc、browser-smoke 全部九阶段。审计逐字断言 check 脚本与 HEAD 相同。

## 治理与边界

开工时 ledger 已为 **126 条**（97 条原治理 + 29 条隔离证据），不是任务摘要的历史 97；本次增加 7 条，实测 **133 条**。原 ID 均保留。一次 ledger 精确编辑因匹配到两处相同授权文本被工具拒绝，未写入；缩小匹配后成功，不涉及构建/check 失败。

九文件 SHA-256 前后 **9/9 一致**，见 `production/04-hashes.txt` BEFORE/AFTER 与 MATCH 9/9。确定性审计也确认无 packages/ tracked diff、index 为空、CI YAML 能解析且 build:offline 位于 check 之前；没有 staged 数据文件。最终状态见 `production/05-git-status.txt`；工作区开工已有大量未提交下游交付，保留不动。

最终 guard 退出 **0**：`CHANGES 133 LEDGER 133`；addition=122、small=2、exception=9、forbidden=0、unknown=0，`PROTECTED_HASHES 9 checked`，`PASS exact bidirectional inventory, independent path policy and nine byte hashes`。唯一触及的上游 tracked 文件为根 package.json；CI 文件相对基线为新增。

## 与隔离实验的差异及风险

隔离实验先手动水合再运行原生离线构建；本次生产入口自动验证并水合，随后执行相同构建链和完整 check。此次实际编译生产 dist，不是使用发布包可执行代码。本次未重跑隔离 scoped tests（已有不变测试的 139 pass / 1 E2E skip 证据），不把历史测试说成本次执行。

水合替换 data 目录并非并发事务，必须独占执行；不要与在线生成或另一个构建同时运行。入口自身不联网，不等于完整依赖安装/构建已通过断网隔离验证。旧模型元数据不保证今天 provider 仍支持真实推理；Google 单项历史类型差异仍未完全归因。browser-smoke 仅为打包/依赖图检查，不是 TUI 或真实浏览器测试。

## 复现与回滚

已安装环境在根目录串行执行：

```sh
npm run build:offline
npm run check
npm run check:patch-ledger -- --base fb0fe823539f6d04850f6e34748c01f01f212e1f --explain
```

干净安装仍按项目 `npm ci --ignore-scripts` 准备依赖；本次未重新证明干净安装，已有 B-02 安装证据不被本次替代。

回滚只精确移除根 build:offline 的 helper 前缀、恢复 CI 原包装器调用及其注释，移除本次 helper、本报告、五日志与 PATCH-127–133，并恢复本次修改的两条 ledger 理由。保留原 check:patch-ledger、全部其他下游文件及 catalog 归档；不使用 reset/clean。如需恢复水合前忽略数据，应从可信原 catalog 重新生成并构建；本次未保存旧忽略目录副本，不能声称可逐字恢复旧 dist/data。生产固定输入不变时再次 A0 构建即可恢复匹配产物。

## 未完成项

- 三平台 CI 仅静态接线，未运行、未推送。
- 真实 provider 推理及 TUI 未验证；不申领相关运行验收。
- 双副本断网安装/构建、bundle 字节复现未执行。
- B-03 模板独立审查与其他既有缺口未关闭。
- **B-02/B-03 仍未 DONE，本报告只交付生产 A0 接缝与本机证据。**
