# B-23 三层备份与数据根隔离：独立实施报告

日期：2026-12-03。**本票允许新增面实施完成，Windows 隔离验收实测通过；待统一登记和集成验收，不标 DONE。跨平台待补。**

## 1. 约束与实现范围

对应 `docs/plan-b-tickets.md` B-23、§4.3；依赖 B-08，采用已登记的 `docs/downstream/decisions/B-08.md` 决策 D1。不依赖 B-13 功能。B-13 仍有历史完整 check 阻断，本工作不处置该证据或更改历史判词。

Pi 基线 HEAD 和 `baseline/v1.7.0` 均为 `fb0fe823539f6d04850f6e34748c01f01f212e1f`。沿用实际 Pi 构建的 `SessionManager` 与 B-04 固定 L3 0.1.10 安装副本，不使用 L3 原型、替代运行时或模拟仓库。L3 固定 commit `a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23`。本轮逐文件核对 B-04 清单 417/417；正式测试、CLI 与相关 build 文件另留指纹。本地已无 B-04 tar 原文件，只核对其历史登记值 `e789dda61e9515ddce488b3ba1b7631cda46da76d883ffabf255b4e8ef5e045c` 并实测安装副本字节，不宣称重新核验 tar。

新增交付路径均在 §4.3 允许新增面：

| 文件 | 分类 / 职责 | 字节数 | SHA-256 |
|---|---|---:|---|
| `scripts/downstream/backup.mjs` | A / offline backup、verify、restore、B-37 hook | 16635 | `32695658f764487c783efd25dda67da628a8c358090c77eabd4f9c7c47281b31` |
| `scripts/downstream/backup.test.mjs` | A / 25 项独立测试 | 16512 | `a3d7208a1bd8b5f505e933c970a57b2a9ddf2cd3a97152a586dcf22205dfd880` |
| `scripts/downstream/b23-drill.mjs` | A / 真实 Pi SDK + L3 CLI + 正式恢复测试驱动 | 12159 | `35b4154b9c3b5a25a080847d9bb58f8791f4b5f0dfd0cc7c6c9fa1f50f88b234` |
| `docs/downstream/b23-implementation-report.md` | A / 本报告、重现与回滚说明 | 见独立指纹 | 见独立指纹 |

最终四文件及选定证据的独立逐路径字节数/SHA-256 记录：`.artifacts/b23/delivery-fingerprints.json`。本报告不自签自身哈希。未申请或使用额外既存文件例外。无新依赖，无 package/lock/index/guard/CI/ledger/状态板改动；不修改 Pi 或 L3 上游既有文件。所有运行证据和临时夹具只在忽略的 `.artifacts/b23/`。

## 2. 备份/恢复设计

### 2.1 数据分责与一致性

同一份经确认停写的备份分为三个独立子树，各自逐文件、逐路径校验，不将三层历史合并为一个 DB：

| 输入 | 备份/恢复路径 | 保留范围 |
|---|---|---|
| 显式 `sessions` 根 | `sessions/` | JSONL 文件原始字节及目录结构（含空目录、分支和 custom entries），拒绝非 JSONL 文件，不复制整个 Pi agent 配置根 |
| 显式项目 `.harness` 根 | `.harness/` | 项目知识文件、model、evidence/aliases/project 元数据，不重写知识内容；根外项目文档、Git 元数据或外部技能根不隐式收集 |
| 显式 L3 机器根 | `l3/` | registry、format marker、archive、current-state、已有 index、持久技能及其他符合路径规则的持久数据；保留字节与内根 skills 链接关系 |

L3 以 `registry.json` 与 `runtime-format.json` 决策：packed 必须是 schema 2 registry、`packed-sqlite/1` marker（schema 1）、`runtime-archive.sqlite` 三者齐备；loose 必须是 schema 1 registry、无 packed marker/库。保留 loose journal/snapshots/skill-blobs 文件，不执行迁移。`current-state.format` 与 `current-state.sqlite` 必须成对；数据库缺失或未知 marker 拒绝。权威库至少核验 SQLite 文件头；完整内容有效性在真实恢复演练由 L3 audit、handoff、sync 验证。`index.sqlite` 存在即备份，缺失可重建；脚本不把 index 的策略施加到前两者。

调用方必须先停止 Pi、项目写入和 L3 服务并保持停写，`--quiesced` 是明确的调用前提，不是自动停服或全局写锁。存在 `service.json`、`service.lock`、迁移状态、种子锁、SQLite WAL/SHM/journal 边车文件时拒绝（即使疑似过期也不自行移除）。L3 `service.log` 和 `web-access.json` 不进入清单、哈希或备份；后者包含服务签名密钥，应由新服务生成。运行器仅对其新建 data root 执行显式 `serve stop`，确认 descriptor/lock 已消失。

### 2.2 路径与完整性门禁

- 必须显式传入一个规范、普通的 boundary 目录；每个源/目标必须是它的严格后裔。拒绝根重叠、现有目标（包括空目录）、跨边界路径、源/目标父目录 junction 或别名。
- 仅复制普通单链接文件；拒绝 hardlink、通用 symlink、非便携路径名、大小写碰撞、设备名及凭据类文件名。L3 官方 seeder 创建的 `skills -> .skills-library-<UUID>` 是唯一允许的目录链接，先复制普通实体再将链接指向目标根内对应实体，不遍历链接、拒绝外部或链式目标。
- 备份以 `COPYFILE_EXCL` 写入独立新目录；源复制前后、目标复制后均重新扫描并比对完整清单。目录、文件字节数/ SHA-256、链接归一目标均计入层摘要。文件 SHA 以流计算，层摘要为有序 entries JSON 的 SHA-256。全部一致后才独占创建 `manifest.json`。
- verify/restore 必须提供独立留存的 manifest SHA-256。遍历实际备份树、与解析清单结构比较，不用 manifest 中的路径决定文件 IO。拒绝改字节、丢文件、额外文件、改清单、不完整根等。restore 完成并再次确认备份未变后才生成 `restore-receipt.json`。失败不自动清理、覆盖或接管任何根；无有效 manifest/receipt 的输出不得使用。
- `backupBeforeChange(options, action)` 是 B-37 可直接调用的自动备份钩子：完成 create+verify 后才执行 action；失败不进入升级/回滚动作。未接入 B-37 现有发行入口，也不自动运行用户命令。

取舍：本轮选择停写后字节备份，而非在活动 DB 上发起热快照。脚本从不直接写 L3 DB，避免在单写服务之外制造新状态。停写及受控 boundary 是一致性/路径安全的必要前置条件；多次哈希发现常见并发变化，但不提供跨进程事务锁，不保证遭恶意进程瞬时替换目录的对抗安全。未备份 ACL/NTFS ADS 或保证断电事务/磁盘容量；生产调用需另行处理权限、加密、容量、静态数据保护和持久性。文件名过滤不等于内容级脱敏，调用者须限定无凭据的获准数据范围；本轮所有数据为合成夹具，未复制真实用户根、凭据或会话。

## 3. 逐项票面验收（实际执行）

环境：Windows、Node v24.22.3；Pi 工作区已有真实 dist；L3 `.artifacts/b04/dist/source` 的真实已安装构建副本。通过 `tools/l3/environment.mjs` 创建本 Work 独立 HOME/USERPROFILE/APPDATA/LOCALAPPDATA/TEMP/TMP、HARNESSL3_HOME、配置/cache/Git 配置等，不继承模型凭据。正式测试内置的临时夹具也只落于本 Work TEMP。

最终运行根：`.artifacts/b23/drill-9gEDbf/`，以下日志均以此为根。命令 `node .artifacts/b23/run.mjs drill-final scripts/downstream/b23-drill.mjs` 实际退出 0，外层日志 `.artifacts/b23/drill-final.{json,log}` 保存命令与结果。

| 票面/本 Work 要求 | 实测结论 | 证据（`logs/` 除另标外） |
|---|---|---|
| B-08 决策、固定真实 L3 副本 | 417/417 已登记源文件哈希匹配；8 项运行/测试文件前后匹配 | `pinned-source.json`、`summary.json`，其中 archiveVerified=false 明示 tar 缺失 |
| Pi JSONL 层 | 真实 SessionManager 创建 3 条 entries（两条分支），恢复后真实 open，entries/tree 与原始文件字节均相同 | `summary.json`、`backup/manifest.json`、`restored/restore-receipt.json` |
| 知识层 | L3 正式 init 生成 4 个 `.harness` 文件，原→备份→恢复逐文件哈希相等 | `init.{json,log}`、`manifest-digest.json`、`backup/manifest.json` |
| L3 机器层 | 正式 CLI init/start/select/sync/list/audit 成功，停服后备份 61 个普通文件，另含目录/内部 skills 链接；marker/DB/index 分责 | `init`、`start-task`、`select-task`、`before-sync`、`before-index`、`before-audit`、`source-stop`、`create-backup` 各 `.json/.log` |
| 三层恢复到全新隔离根 | backup/verify/restore 三命令均退出 0，三层完整清单相同，独立 receipt 留证 | `create-backup`、`verify-backup`、`restore-backup` 对应 `.json/.log` |
| 恢复历史及同步 | 恢复后 handoff 的 target/packet 深比较与原结果一致、audit/sync 成功，恢复服务停止成功 | `restored-handoff`、`restored-audit`、`restored-sync`、`restored-stop` |
| index 可重建 | 第二独立恢复根 `index-drill`：把派生 index 移到本 Work logs，真实 `task list` 找回相同 task，index 重建；archive、current-state、marker 的 SHA-256 全部不变 | `restore-index-drill`、`index-rebuild`、`index-stop`、`summary.json` |
| current-state 不可丢 | 第三独立恢复根 `marker-drill`：仅将本夹具 DB 移入 logs，真实 `sync status` 退出 1 / `ARCHIVE_CORRUPT`；未再生成 DB；服务停止 | `restore-marker-drill`、`marker-negative`、`marker-stop`、`summary.json` |
| B-37 backup hook | 单测断言无停写确认/目标已存在时 callback 不运行；实际钩子生成第二份备份，pin 等于原始备份，callback 运行 | `.artifacts/b23/unit-final.log`、`summary.json`、`before-change/manifest.json` |
| 恢复后正式 history-recovery | `tests/v1/history-recovery.test.mjs` 6/6，fail 0、skip 0、exit 0（23.58 秒） | `formal-history-recovery.{json,log}` |
| 路径边界、覆写、完整性及 loose 分支 | Node test 25/25，fail 0、skip 0、exit 0 | `.artifacts/b23/unit-final.{json,log}`（5.19 秒） |
| 目标 JS 静态检查 | 3 个最终文件字节相同副本，Biome 2.3.5 check exit 0，0 警告/错误/info、无修复 | `.artifacts/b23/scoped-final.{json,log}`、`.artifacts/b23/lint-ckuNE9/result.json` |

说明：正式 history-recovery 在完成上述实际恢复后运行，使用未修改的 L3 正式测试文件以及其自建/清理夹具；不声称该测试文件直接接受已恢复根参数。另外的实际 CLI 验证使用真实恢复后的独立 L3 数据根，保留原注册 projectId/worktreeId 和同一合成 worktree 路径。备份脚本不重写 registry 中的绝对工作区路径，也不自动迁移项目身份。原 worktree、原机器根和备份均保留不变：最终在停写源再次生成完整备份 pin 与初次相等，同时重新验证原备份通过。恢复首次 seal 后正式 CLI 可正常写入该新根；校验摘要绑定 seal 时刻，而非承诺运行中的恢复根永久不变。

单测同时覆盖：非 JSONL、根/父目录别名、重叠/越界、已有空目标、hardlink/外部链接、凭据类路径及错放服务元数据、活动/迁移/seed 锁和三种 SQLite 边车文件、packed/loose 分支、权威库头/marker 破损、缺 index、清单 pin 错误、同尺寸改字节、丢失/新增文件、不完整备份、恶意 manifest 路径不作为 IO 输入、CLI 参数、before-change hook。单测 SQLite 是新建合成库，不将其冒称 L3 正式库；真实语义验证见上表。

## 4. 三层哈希留存

最终备份绝对位置：`I:/AI/Joi-pi/.artifacts/b23/drill-9gEDbf/backup`。首次恢复位置：同级 `restored`。所有 SHA-256 均以实际原始字节/完整 entries 计算，不是规划值。

| 层 | 普通文件数 | 层 SHA-256（源、备份、刚恢复一致） |
|---|---:|---|
| sessions | 1 | `86494e840cc02039844ab8761ba2ec97451fbb97fab0d5f0d14b9d1ad650fd71` |
| .harness | 4 | `318548c2b2c635bfb9bf76d1612de4ec679670fe1fdf2a2173bad08f91a3544a` |
| l3 | 61 | `53a06fdec94f0ee43b7f92e3f7e40957a3fa7e1feceed34a56ef92fcb7a7a41f` |

`manifest.json` SHA-256（独立 pin）：`eb2a09acc29d2ee034a43f16e5eafbe993613e31195ce758e8bad3a84afb5df5`。详见 `backup/manifest.json`、`logs/manifest-digest.json`、`restored/restore-receipt.json`。

index-only 恢复演练前后，下列权威文件 SHA-256 保持相同（worktree id `b9354916-1e78-4f5c-adfb-204b452ebe53`）：

- `runtime-archive.sqlite`: `9b1a8c15bba8386d2774c7b303a3702a924ed94fd724b1ea4f294f7c8af25d89`
- `worktrees/<id>/current-state.sqlite`: `d08864b66115824c06c6bf39a68bc5ea4bc55a8fc9d058a5446aed6a4537bf00`
- `worktrees/<id>/current-state.format`: `b42e17338e2c81dad3a8dd62e12cbfe0199d2b63d82b0f62c19ed8f3487decea`

## 5. 重现与回滚

从仓库根执行以下命令。前提是已有 Pi dist 和 B-04 固定副本安装/构建产物，Node 24.12–24.x；本轮未改生产构建流程。

```sh
node .artifacts/b23/run.mjs unit-repeat --test --test-reporter=tap scripts/downstream/backup.test.mjs
node .artifacts/b23/run.mjs drill-repeat scripts/downstream/b23-drill.mjs
```

外层运行器创建新的环境根（label 应唯一）；真实驱动使用 `mkdtemp` 新建 drill root，打印路径，执行 pin 核验、实际 CLI、备份/恢复/负例、正式测试。不会重放到既有夹具，不需要真实 API。忽略证据运行器缺失时，先按 `tools/l3/environment.mjs` 的 `layout/initialize/isolatedEnvironment` 为 Node 子进程创建新隔离环境，再以该环境运行上述两个 scripts/downstream 入口；真实驱动内部会再次隔离 L3 子进程。不要从生产服务当前根或凭据目录运行此演练。

手工操作示例（仅本次隔离演练，以下验证已封存备份并恢复到 **尚不存在的新目标** `restored-repeat`；不要对现有 `restored` 重放）：

```sh
node scripts/downstream/backup.mjs verify --boundary .artifacts/b23/drill-9gEDbf --from backup --sha256 eb2a09acc29d2ee034a43f16e5eafbe993613e31195ce758e8bad3a84afb5df5
node scripts/downstream/backup.mjs restore --boundary .artifacts/b23/drill-9gEDbf --from backup --to restored-repeat --sha256 eb2a09acc29d2ee034a43f16e5eafbe993613e31195ce758e8bad3a84afb5df5
```

备份入口形态：`backup --boundary <批准的隔离根> --sessions <该根下的 sessions> --knowledge <该根下的 .harness> --machine <该根下的 L3 data> --to <该根下不存在的目标> --quiesced`，所有相对路径以 boundary 为基准；保留成功返回的 `manifestSha256` 在独立可信位置，不从未知备份本身推定期望 pin。备份失败：不执行升级/回滚，查明并解除停写/路径/空间问题，再以新目标重试。未完成的目标保留供诊断，不能通过继续写入或覆盖当作成功。

数据回滚：停止隔离目标服务；保留新格式根与历史；从升级前的 verified 备份恢复到 **另一个新根**，用与该格式相容的真实 Pi/L3 版本验证 session、marker、handoff/audit/sync 后再由后续 B-37 决定切换。不得删 archive/current-state 或更改 marker 修复，也不得自动降级、覆盖源数据、重绑项目或删用户技能；本轮没有生产切换。代码回滚只需撤回本票四新增交付（待统一合并后 revert 对应提交），不改既有根和忽略证据。

## 6. 失败、门禁、边界与待办

历史运行记录未覆盖：

- `drill-1` exit 1：不存在 B-04 历史 tar，未进入任何 L3 运行步骤。改为核验全部 417 个已登记源文件指纹（若 tar 存在依然验证），`drill-2` exit 0；新增边界测试/格式整理后 `drill-final` 再次 exit 0。原始 `drill-1/-2/final.{json,log}` 保留。
- 初次目标 Biome 直接检查 0 files、exit 1：生产 Biome includes 主要覆盖 TS，不含本票 `.mjs`。不修改生产配置。显式临时配置在根执行的 `scoped-format` exit 1（嵌套 root 冲突），随后在独立 evidence 目录对三份精确 JS 字节副本检查/格式化，`scoped-format-2` exit 0 有 3 infos；`scoped-format-3` exit 1（finally 不安全 throw）；修复后 `scoped-format-4` exit 0；最终 `scoped-final` exit 0 无修复、无 infos。所有有标签原始日志保留，最终副本 SHA 与三交付脚本一致。该 scoped 检查只验证新增 JS，不替代全量 check。
- 25/25 单测和正式 6/6 测试最终通过；marker 负例 exit 1 是预期拒绝，不计为成功调用。未将历史失败抹作 PASS。

保护路径指纹：`.artifacts/b23/audit.mjs` 以 41 个已知共享路径做前后字节数、SHA-256 对照；`before.json` / `after.json` 全部一致（41/41，含九冻结例外文件、v4 两测试文件、共用入口、package/lock、ledger、guard、状态板、B-04/B-08 证据、B-13/B-14~16 与其他独立票报告、历史 Biome 证据）。HEAD 不变；staged diff SHA 为零字节摘要，index 条目数 5244 前后相同。未 stage、commit、push、发布；未联网访问供应商或 LLM；正式 L3 测试只用本机隔离服务和其自建夹具。未读取、打印、哈希、移动或删除本地凭据文件；未发现/复制真实根或真实会话；运行证据根由 Git ignore 排除。L3 源码、历史证据、真实用户数据未改。测试用服务源根、恢复根、index-drill、marker-drill 均已显式停止；正式测试自身清理其临时夹具。

**留待统一闭环**：新文件精确 ledger 登记及双 guard、真实 `npm run build:offline`、完整 `npm run check`、安装和启动验证。按独立泳道限定本轮不动共享 ledger/status/guard/package/index；不执行可能写共享源码的全量 check，不用目标检查替代全量验收。B-13 历史完整 check 阻断未处理；B-23 功能不依赖该票。B-37 调用钩子、凭据/加密/权限/空间策略、真实活动根确认和生产切换另待明确授权；本轮仅验证隔离脚本，不推定生产根可备份。legacy loose 的脚本路径单测通过且未转换格式，未另作真实用户 loose 数据迁移。Linux/macOS **跨平台待补**。

结论：B-23 票面要求在本 Work 限定隔离范围内有实际可重现证据，交付独立增量；仍需统一集成门禁与独立验收，不标 DONE。
