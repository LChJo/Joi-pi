# B-10 v3 精确例外独立复核

日期：2026-12-03。结论：**ACCEPT（仅针对下述 369 路径被审树的 v3 授权增量）**。阻断项 0；不是 B-10 DONE、owner 签署、里程碑放行或后续票开工许可。Windows / Node v24.22.3；**跨平台待补**。

## 复核边界与证据时点

双 guard 在写入本报告之前运行，实际库存为 CHANGES 369 / LEDGER 369。本报告是按任务要求新建、尚未登记的第 370 个路径；不得将此前 exit 0 描述成报告落盘后的全树通过。后续治理收口 Work 须登记本报告后重新运行双 guard；本复核没有修改 ledger 的授权。本项行政待办不反证已实测的 v3 单条绑定，也不豁免最终全树门禁。

独立脚本与原始输出保留于本地忽略目录 `.artifacts/b10-v3-independent/`，不是授权载体：`summary.json`、`before.json`、`audit.json`、`final-audit.json`、五条生产命令日志、`negative-0.txt`–`negative-31.txt`、`existing-negative-rerun.txt`、两份 verdict-scan JSON。入口为 `.artifacts/b10-v3-independent-review.mjs`、`.artifacts/b10-v3-independent-audit.mjs`、`.artifacts/b10-v3-independent-finalize.mjs`。使用真实官方 baseline archive、私有 clone/index 构建副本；副本已在 finally 清理，无网络操作。

## 逐项判定

| 项目 | 判定 | 本人实测证据 |
|---|---|---|
| v3 字面绑定 | PASS | 恰好 1 路径、4 字段；目标 3476 bytes；SHA-256 `fae4f5dbf87b9222b19ae44dbbe765087afed68e206b07cd8dcf2cc3b430c597`；ticket B-10，type A |
| 授权来源及分类 | PASS | 校验器独立固定集合 1 项，不从 ledger/记录导出集合；forbidden 优先；额外路径即使登记仍 exit 1 |
| diff-guard 入口 | PASS | exit 0；369/369；addition 356、small 4、exception 9、forbidden 0、unknown 0 |
| npm patch-ledger 入口 | PASS | exit 0；369/369；COUNTS 与前项逐字段相同 |
| 独立负例 | PASS | 自编副本实验 30/30 拒绝，均 exit 1；clean/restored 两正例均 exit 0；逐例见下表及原始日志 |
| 原隔离测试复跑 | PASS | `node --test scripts/downstream/verify-patch-ledger.test.mjs` exit 0；47 CASE = 45 拒绝 + 2 正例；不是采信旧日志判词 |
| 离线构建 | PASS | exit 0；固定 catalog SHA-256 `85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21`；实际构建全部包，bundle 89 文件、Harness inlined |
| 完整 check | PASS | exit 0；2720 files、No fixes applied；原命令包含两个 tsc、依赖/导入/入口/install-lock/browser-smoke 阶段，没有跳过或改断言 |
| Harness 契约测试 | PASS | exit 0；4 tests、4 pass、0 fail、0 skip |
| 九冻结文件 | PASS | 逐文件重算 9/9 与 b03-exception.md 及固定校验器一致；九个独立变异均 exit 1 |
| v1/v2 未变 | PASS | v1 3628 bytes / `3ca843166b32b3a5280e97f6e427c3b80b7a9a994c27fe70c3ac3c8f2a7efbf2`；v2 1724 bytes / `6a358a4de5e304783858d220dc7f197bac15ff22417c663f59a7e0115366f17d`，均与开工记录一致 |
| 既有谓词不削弱 | PASS | 开工校验器 157/157 行按原顺序保留，新增 19 行；两入口仍共用同一个校验器；拒绝机制实测见负例 |
| ledger 历史与新增指纹 | PASS | 开工 358 条 id/顺序/原业务字段及状态保留；4 条共 8 个指纹字段增补/更新，详见下节；追加 11 条至 369；现有指纹 139/139 实测匹配 |
| 状态板、缺口快照 | PASS | B-10 明写未记 DONE；B-11–B-38 共 28 票未开工；均保留跨平台、真实推理、owner 核定缺口，旧 REVISE 有历史段落隔离 |
| 实施报告与输出 | PASS | 原日志 47 CASE 中 45 exit 1、2 exit 0；报告的 369/369、分类五计数、2720、89、4/4 与本次重跑一致；未见本轮数值冲突 |
| 工作树恢复与边界 | PASS | 副本恢复 369/369 指纹一致；生产树前后 369/369 指纹一致；HEAD 与 index 未变 |

正常记录可解析：Markdown JSON 块唯一且解析成功，没有需要善意解释才成立的自设规则，因此无 UNPARSEABLE 项。

## 本人独立负例矩阵

以下每个单元均实际执行；变异只发生在副本，不改生产测试、oracle、断言或冻结文件。

| 负例 | 数量 | 实测 |
|---|---:|---|
| 目标首字节异或 1，同时把 ledger SHA-256/bytes 改成新实值 | 1 | exit 1，Harness byte hash mismatch |
| 清单外测试路径，且添加 ledger A 条目 | 1 | exit 1，unknown path |
| 清单空对象、数组、null、第二路径、越界路径 | 5 | 5 个 exit 1，exactly one approved binding |
| 修改 sha256、bytes、ticket、type、额外字段 | 5 | 5 个 exit 1，Harness record changed |
| JSON 畸形、清单缺失、清单目录 | 3 | 3 个 exit 1 |
| 目标缺失（不再为 addition）、目标目录、ledger 类型 M | 3 | 3 个 exit 1 |
| 九冻结文件分别追加换行 | 9 | 9 个 exit 1，Protected byte hash mismatch |
| 禁改 TUI 路径变异并登记 ledger | 1 | exit 1，forbidden path |
| 删除目标 ledger 条目 | 1 | exit 1，Unregistered change |
| 副本 index/worktree 类型冲突 | 1 | exit 1，Index/worktree disagree |
| 合计拒绝 | 30 | 30/30；前后两个正例另外计数 |

另外完整复跑既有 45 项拒绝测试，包括 staged addition 缺 worktree、v1/v2 畸形/缺失/增键/字节漂移。未添加生产变异族或场景。

## ledger 保真、前缀及历史判词

与施工前 `v3-exception/baseline.json` 的 358 条逐字段比较：PATCH-092、093、208 分别补 bytes/sha256；PATCH-350 更新 bytes 8431→9299 及 sha256；其余原字段未变。新增 PATCH-359–369 共 11 条；全部新增项及四个指纹变化项均包含在 139/139 成功复算中。应精确说“保留原业务字段并更新四项指纹”，不能声称实施轮整个 ledger 字节前缀不变。授权集合来自 owner 要求和固定映射，不来自这些登记。

本复核未写 ledger：执行前后测得长度均为 186153 bytes，SHA-256 均为 `28b7f871ad52d7fc1daf9d6dacb86ec66559010f58281e1661a22c074b120360`。这是长度及哈希一致证据，未保留本轮开工 ledger 原始字节副本，不声称执行过逐字节前缀比较。本复核追加台账行 0，故无本轮追加需证明。

历史只读依据：已分页读取全部 46 条结果索引，包含 FAILED/UNKNOWN/WAITING_INPUT 身份，不把索引当作正文已审完。对 docs 下 Markdown 指定历史标记逐行导出并读取 42 处/13 文件；另对 md/txt/json 执行扩展机械扫描，210 处/35 文件（排除 sandbox/node-compile-cache 二进制缓存目录），保存逐字文本及行号。扩展 JSON 中有超长嵌入日志，未声称所有历史正文均人工逐字复审。历史 B-10 独立报告、旧缺口和旧失败材料均在 369 个前后不变的指纹中。

须继续报告、不追认的既有实质差异：B-02/B-07/B-08 状态板 DONE 与旧“不代表 DONE”限制不同，B-06 旧 no-go 与后续有约束 go 不同；前人复核已明确记录，当前状态板也保留 owner 核定限制。本次 v3 仅将获批路径 unknown→addition、双 guard 1→0，不把旧轮 REVISE 改签 ACCEPT。**本人未升格任何历史判词，不宣布任何票开工。**

## 命令与边界

实际执行的核验命令：

```text
node .artifacts/b10-v3-independent-review.mjs
node .artifacts/b10-v3-independent-audit.mjs
node .artifacts/b10-v3-independent-finalize.mjs
node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain
npm run check:patch-ledger -- --base fb0fe823539f6d04850f6e34748c01f01f212e1f --explain
npm run build:offline
npm run check
npm run test:harness
node --test scripts/downstream/verify-patch-ledger.test.mjs
```

五条生产命令及一条隔离测试由上述入口实际 spawn 执行，不是待办计划。副本使用 git clone --shared --no-checkout、read-tree、archive、hash-object、update-index 和 tar；只改私有副本 index，没有改生产 index。另执行过两条 node -e 指纹查询；第二条因 shell 反引号展开而语法退出 1，没有产生测量结果或修改，不冒充成功验证。Git 状态通过只读工具检查。

本人新增文件仅：本报告；三个 `.artifacts/b10-v3-independent-*.mjs` 核验入口；`.artifacts/b10-v3-independent/` 下原始日志、JSON 清单。没有修改产品源码、guard、测试、ledger、状态板、票据、v1/v2 或九冻结文件。构建按授权再生产 dist/、固定 catalog 水合等忽略产物；不能把执行构建说成磁盘零写入。check 自报无修复，369 个被审路径字节复核相等。没有执行安装、启动、真实 LLM 调用或跨平台验证，不能据此宣称它们已验证。

HEAD 前后均 `fb0fe823539f6d04850f6e34748c01f01f212e1f`；index SHA-256 前后均 `d91e3a9729a6eda2fe1722eb3d261bf0463a3ac1ae5969191ed187fbe108d4f4`。未 stage/commit/push，未创建冻结窗口或封存快照；未读取、打印、哈希、移动或删除凭据。本报告不含其文件名。

## 建议与待办（不是 v3 实施阻断）

1. 收口 Work 精确登记本报告，再复跑两入口，记录新的实际库存；不能照抄本报告的 369/369 当最终值。
2. 报告落盘后另用 node -e 调用相同双入口实测：exit 1/1；CHANGES 370 / LEDGER 369；addition 357、small 4、exception 9、forbidden 0、unknown 0；仅拒绝本报告未登记。完整输出为 `post-report-diff.txt`、`post-report-ledger.txt`。因此当前全树门禁仍未闭，ACCEPT 仅指被审 v3 实施，不是当前全树放行。
3. 忽略目录证据是本地材料，不是已封存、可独立分发的归档；如需发布另行授权归档并登记。
4. 真实 provider 推理、新发行安装重验、跨平台和 owner 票级/里程碑核定仍待完成；不关闭全项目缺口。
