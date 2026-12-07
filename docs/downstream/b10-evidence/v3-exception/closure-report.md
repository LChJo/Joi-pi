# B-10 收口定稿记录

日期：2026-12-03。Windows 唯一实测基准，**跨平台待补**。

## 结论与边界

B-10 按本任务指定口径登记 **DONE（2026-12-03）**。独立报告 `docs/downstream/reviews/B-10-v3-exception-review.md` 的 **ACCEPT 仅限被审 v3 实施增量**；本报告不签署技术判词，不构成 owner 票级签署、里程碑放行或后续票开工许可。历史 REVISE 保留历史身份。

本轮仅定稿状态板、当前缺口快照、精确更新 ledger，并新增本报告与 closure-guards.txt。未修改生产源码、guard、测试、v1/v2/v3 清单、九冻结文件、复核报告或历史证据；未 commit/push，未联网或操作凭据。构建再生产忽略产物，不等于磁盘零写入。

## 基线、改动及精确登记

入口：仓库根 `node .artifacts/b10-closure-run.mjs baseline`，exit 0。完整基线、369 条 id/顺序/状态、每路径指纹、guard 原字节 base64/哈希及两入口原始输出保存在 `.artifacts/b10-closure/baseline.json`；ledger 原字节在 `ledger-before.md`。reasonCode/mechanicalStatus 接口不存在，记录 null，不伪造字段。

开工双 guard 均 exit 1：CHANGES 370 / LEDGER 369；COUNTS `{"addition":357,"small":4,"exception":9,"forbidden":0,"unknown":0}`，仅独立复核报告未登记。与复核报告建议第 2 项一致，无直接矛盾。

本轮原 369 条 id、顺序、status 及其他业务字段不变；仅 PATCH-208、PATCH-350 的 bytes/sha256 刷新。追加 PATCH-370–372。分类键仍为 addition、small、exception、forbidden、unknown，既有路径分类不变，新增两个证据路径采用原白名单，不新增门禁键或例外。整体 exit 1→0 来自补登记，不是修改判定。

| 条目 | 字面路径 | bytes | SHA-256 |
|---|---|---:|---|
| 更新 PATCH-208 | docs/downstream/plan-b-status.md | 5892 | fe082a506fa8b73610e763ff9786ab42f82343f4c93e0c8985d1788efb40564b |
| 更新 PATCH-350 | docs/downstream/gap-register-2026-12-03.md | 9951 | 88ab4fa5bd7cfb42f82e19c0acf2343f1b2f467f8ef49232ab7727c0bc54930d |
| 新增 PATCH-370 | docs/downstream/reviews/B-10-v3-exception-review.md | 9809 | 12f805c7e6c33fbe1f46d2d8146044270ee572a9919d07c3e91717e76927f5cb |
| 新增 PATCH-371 | docs/downstream/b10-evidence/v3-exception/closure-report.md | 见 ledger PATCH-371 最终实值 | 见 ledger PATCH-371 最终实值 |
| 新增 PATCH-372 | docs/downstream/b10-evidence/v3-exception/closure-guards.txt | 47815 | 346cf96fc82c8c7433e09c6582bc9403f05eabc9d6f6dc2c279ecba45484e7a4 |

本报告不能包含自身最终哈希而保持有限自引用，故自身最终指纹由 ledger PATCH-371 绑定，复算结果另存 `.artifacts/b10-closure/audit.json`，不是授权证据。新增三条均 ticket B-10、type A、普通文件；授权仍来自 owner 要求和既有独立策略，不来自 ledger 或本报告。状态板标注 DONE 不是将 ledger 历史 delivered-not-DONE 改签。

## 真实命令与最终库存

所有命令从仓库根运行。执行器保留完整 stdout/stderr 与 exit；最终门禁原始输出为同目录 `closure-guards.txt`。先落盘、再登记实际最终字节、最后重复门禁并逐字比对输出，不以旧轮 369/369 替代最终值。

| 命令原文 | exit | 关键输出/原始记录 |
|---|---:|---|
| node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain | 0 | CHANGES 372 LEDGER 372；closure-guards.txt |
| npm run check:patch-ledger -- --base fb0fe823539f6d04850f6e34748c01f01f212e1f --explain | 0 | CHANGES 372 LEDGER 372；closure-guards.txt |
| npm run build:offline | 0 | `.artifacts/b10-closure/build.txt`；固定 catalog SHA-256 校验、Harness inlined、89 bundle files |
| npm run check | 0 | `.artifacts/b10-closure/check.txt`；2720 files、No fixes applied；两个 tsc 与所有原子阶段执行 |
| node .artifacts/b10-closure-run.mjs audit | 0 | 原 369 条逐字段比较、全部已有指纹复算及九冻结哈希比对；audit.json |

最终两入口 COUNTS 均为 `{"addition":359,"small":4,"exception":9,"forbidden":0,"unknown":0}`。原始 build/check 输出本地保留，不覆盖既有已登记日志；本轮只改文档，复用既有独立 30 项及原 45 项负例证据，不冒充本轮新实验。未执行副本变异，无需恢复生产变异；仍逐文件验证所有原库存路径（仅排除明确编辑的 ledger 与两个文档）。

## 九冻结文件 SHA-256 对照

命令 `node .artifacts/b10-closure-run.mjs baseline` 与 `audit` 均实际重算。下列哈希为 v3 基线、本轮开工、本轮收尾相同值，9/9 MATCH；参照原 `frozen-file-hashes.txt` 和独立固定九项绑定。

| 路径 | v3 / before / after SHA-256（相同） |
|---|---|
| docs/plan-b-baseline.md | 6ed897cf51188afc490d3222fcc8169bfbc5e0861abd1ac90b3fb5e7200511bd |
| docs/plan-b-build-log.md | 7c7e476d32f651cac19fa98195dd408f26a1eafaac56cb1659fd43e8a6e28a91 |
| docs/plan-b-gap-register.md | d4c0e2004451e124763ae62f9580a1e04b14466d85c2b26e00366729ab7a3fe3 |
| docs/plan-b-tickets.md | 6cf1cd0409eb76981bf4a8a2258f7ca312a4a77a64060de51b6fb009ebea0a1f |
| docs/plan-b-tickets-digest.md | feaf1afd4ab45f86e7f5f3940dfb4b2301319cdba65a16c626ce8887cf63eaa2 |
| tools/l3/environment.mjs | 112a99642bddca75dc865f5f11f93a0a79d8bad075e7110ca2422ce59db727e9 |
| tools/l3/environment.test.mjs | d6cc40a781949168452469bb45afd44d08aafb9f9e0b04b270f03ccd96177d9e |
| tools/l3/health.test.mjs | ee71ce97b33a1c4a3d1c3cc0e67485235d78d22a838c054088ea6d6d2ccc05f9 |
| tools/l3/manage.mjs | 76f65eed129409fa5822af8121b0d3e4245061e24f46bfd2ba068c210770373a |

## 剩余缺口

- 跨平台待补：只有 Windows 实测，不推断 Linux/macOS 或三平台 CI 通过。
- 真实 LLM/provider 推理待合规凭据通道；faux 契约不是远端推理证明。
- owner 票级/里程碑签署未完成；本次技术与行政定稿不替代 owner 裁决。
- B-11–B-38 未开工，全项目目标未完成；新发行安装/启动未重验，不升级历史安装证据。
- 交互场景覆盖、B-04 H 快照及发布隔离、后续契约/预算/装配约束继续按当前缺口快照跟进。
