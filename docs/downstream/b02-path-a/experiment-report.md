# B-02 路径 A0 隔离副本实验

## 结论

**A0 实验通过（仅限隔离副本）。固定官方 pi-ai@1.7.0 数据后，S5 根 `npm run check` 实际退出 0；S6 指定六个测试文件全部通过，139 tests passed、1 E2E skipped。** 不宣称 B-02 DONE，不是生产接入批准。

日期：2026-12-02。Windows x64 / Git Bash；Node v24.22.3、npm 11.19.1；I: 可用约 1.4 TiB。源码 HEAD：`fb0fe823539f6d04850f6e34748c01f01f212e1f`。

## 实验隔离

在 `.scratch/b02-path-a/repo` shared clone 官方真实对象并 detached checkout 同一 HEAD，再逐字复制主检出全部 tracked 与未忽略 untracked 下游文件（不含本次证据）；复制既有 packages/*/dist 与忽略的模型数据用于 S2 原现场对照。`npm ci --ignore-scripts` 独立安装，没有复用主检出 node_modules，没有执行安装生命周期脚本。复制文件字节一致性已校验。S4 由真实源码重新编译全部构建包；npm 归档只作数据源，未使用其中可执行代码。

所有 build/check/test 均在副本执行。主检出仅新增本目录证据、按授权追加 ledger、在 `.git/info/exclude` 添加 `.scratch/`。无 stage、commit、push；无 packages/**、冻结文件或生产脚本修改。

## 阶段与退出码

完整命令、逐文件错误计数、全部 provider 哈希见 `evidence/summary.json`；原始输出见 `evidence/logs/`。

| 阶段 | 命令/检查 | 退出码与结果 |
|---|---|---|
| S0 | 预检、主检出 guard | 1：新建 summary 与预检日志未登记；无冻结哈希失败，原始记录保留 |
| S1 | shared clone、checkout、文件复制；npm ci --ignore-scripts | 0；同 HEAD、复制字节一致 |
| S2 | npm run check | 1；56 TS2345 / 34 文件，根 tsc 停止 |
| S2b | npm run build（仅在线对照） | 0 |
| S2b | npm run check | 1；56 TS2345 / 34 文件 |
| S3 | 下载、sha512 integrity、provider 哈希、布局转换 | 0；43 providers / 1858 entries；5 个历史模型存在 |
| S4 | hydrate 两次、check:model-data、build:offline | 均 0；两次全部 JSON 与 manifest 字节一致 |
| S5 | npm run check | **0；0 TS2345 / 0 文件** |
| S6 | AI 五文件 scoped tests | 0；45 passed、1 skipped |
| S6 | coding-agent args.test.ts | 0；94 passed |
| 辅助 | bundle/cli.js 存在性与 --version | 0；1.7.0 |
| 辅助 | guard 隔离七场景测试 | 0 |
| S7 | 证据与数据归档、ledger 登记 | 本目录逐文件登记，不以 ledger 授予新路径权限 |
| S8 | 删除隔离副本、主检出 guard 与状态复核 | 见 logs/08-cleanup.txt 与 summary.cleanup |

S5 的原样 `&&` 检查链完成全部九阶段：Biome、pinned-deps、runtime-deps、ts-imports、entry-graphs、install-lock、根 tsc、examples tsc、browser-smoke。没有拆掉、跳过或放宽任何阶段。Biome 输出 `No fixes applied`；S5 前后 tracked diff 相同，仅保留开工时 package.json 的 check:patch-ledger 单行新增。所有 tracked 文件与主检出逐字一致。

browser-smoke 是上游 esbuild 浏览器打包与依赖图检查，不是真浏览器启动或页面 E2E，本实验无需 Chromium。

## 数据身份与转换

来源、完整 integrity、发布 manifest、转换版本见 `catalog/lock.json`。下载归档实测 sha512 与指定 registry integrity 一致。只通过 tar 读取 `package/dist/providers/data/*.json` 与 `.manifest.json`，未执行发布包 JS。

每个 provider 的 JSON 先核对 manifest SHA-256；再将 API groups 展平为 provider 数组。逐项检查 provider、type:id 唯一性，重组后用 deepStrictEqual 验证全部字段与原 groups 一致（包括 ID、API、价格、能力）。没有只修五个样本或手动补模型。

输入 SHA-256：`85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21`。公开布局输入已归档 `catalog/models.all.json`；水合输出属于忽略生成物，不提交、不 stage、不查其 Git 历史。固定时间戳为 `1970-01-01T00:00:00.000Z`。两次水合及 S5 后全部数据哈希一致。

## Google 现场差异：已验证与未解释部分

开工 google.json SHA-256 为 `59c2f9af0e4f2e6d79c3dd1c555cf16311f5ca7b1b539984f812288539961e30`，与 manifest 一致；确实含 `google-generative-ai/chat:gemini-2.5-flash`，其模型 type=chat。所有 provider 文件哈希均与 manifest 相符，未发现文件损坏或 manifest 漂移。

S2b 在线生成时间更新，但 google.json 哈希未变，check 仍报告该模型的 TS2345。因此不能简单归因为“此前读取错误”或“今天在线已恢复”；本次复现了**文件中存在该键而编译报错仍列旧 ID 缺失**的差异。具体编译输入/类型推导原因未定位，不把它伪称为已解释的时点漂移。固定发布数据后 google.json SHA-256 为 `7df2bed015e7f5d882ab06c3e685eab1b2a71fadefcf4a297706e1efbd52d6dc`，S5 全绿。上述差异不影响 S5 的实测结论，但对单个 Google 错误的因果解释仍有缺口。

## 辅助工具失败（保留，不掩盖）

- S3 首次临时转换脚本将按 provider stem 排序的文件名与按完整文件名排序的 manifest 比较，排序顺序不同导致断言失败。修正临时脚本排序后重新校验完整归档通过；未改变任何模型值。首次日志 `03-catalog-attempt1.txt` 保留。
- 首次 bundle 存在性误用 `dist/bundle/entry.js`，退出 1。检查 sibling 下游 build.mjs 后确认真实路径为 `dist/bundle/cli.js`；正确路径检查与 CLI --version 均退出 0。构建自身始终退出 0。
- S0 guard 创建日志时已将未登记文件暴露给门禁，故退出 1；不声称原样 S0 已通过。S8 在逐文件登记后重新验证。
- Anthropic 无凭证 E2E 跳过 1 项，不计作真实推理。未传入 provider API key/access token/endpoint 环境变量。

## 复现与回滚

从真实同版本仓库建立独立副本，保留现有下游文件；不要在主检出执行以下写入命令：

```sh
npm ci --ignore-scripts
# catalog/models.all.json 为本报告归档输入，先按 lock.json 验证 SHA-256
node packages/ai/scripts/hydrate-model-catalog.ts /absolute/path/to/catalog/models.all.json
npm run check:model-data
npm run build:offline
npm run check
# packages/ai 下：
node ../../node_modules/vitest/dist/cli.js --run test/model-data-validation.test.ts test/model-catalog-types.test.ts test/baseten-models.test.ts test/zai-coding-plan-models.test.ts test/anthropic-thinking-disable.test.ts
# packages/coding-agent 下：
node ../../node_modules/vitest/dist/cli.js --run test/args.test.ts
```

归档临时脚本源码在 logs/*.mjs.txt，仅为审计记录，不是生产构建入口。不要把普通 build 接在固定水合后；普通 build 会重新在线生成。水合需要独占数据目录，不保证并发读写事务安全。

回滚本次交付只移除本目录与本次 ledger 追加条目，按需移除本次 exclude 行；不回滚他人文件，不使用 reset/clean。实验副本在 S8 删除。

## B-02 裁定边界与剩余阻塞

本机隔离副本证明 A0 可以令完整根 check 退出 0，满足本实验判定规则；**B-02 不能据此直接 DONE**：生产接缝 A0 等价性或 A1 package script 尚未批准/接入；三平台 CI、双独立副本断网安装与构建复现未执行。此次仅同副本双水合，不宣称完整构建离线、双副本复现或 bundle 字节可复现。旧模型存在于历史 catalog 不代表今天可真实推理；真实推理和 TUI 非本实验范围。
