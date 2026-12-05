# B-11 / B-12 治理收口

2026-12-03；Windows 唯一实测基准，**跨平台待补**。官方基线 fb0fe823539f6d04850f6e34748c01f01f212e1f。

## 逐票登记与边界

- B-11：**DONE（本任务治理口径）**。独立复核 `../reviews/B-11-B-12-review.md` 为 ACCEPT（实施增量），票面阻断 0；其 client 4/4、L3 原生测试 15/15。实施报告 `../b11-implementation-report.md`。
- B-12：**DONE（本任务治理口径）**。同一独立复核为 ACCEPT（实施增量），票面阻断 0；绑定 5/5、既有 Harness 4/4。实施报告 `../b12-implementation-report.md`。

以上测试数引用独立实测，不冒充本轮重跑。本轮只治理登记，不签署技术判词、owner 票级验收或里程碑放行。未改生产源码、测试、guard、例外绑定、冻结文件、复核报告或历史判词，不开始 B-13+，未 commit/push、未联网、未操作凭据。构建生成忽略产物，完整 check 输出 No fixes applied。

## 开工基线与登记

真实入口：仓库根 `node .artifacts/b11-b12-closure.mjs baseline`，exit 0；内部两入口均 exit 1，381/372，仅 9 条 Unregistered change，unknown=0、forbidden=0。完整命令、stdout/stderr、372 条 id/顺序/status、全部 381 路径哈希、guard 原字节 base64 与哈希保存在 `.artifacts/b11-b12-closure/before.json`；ledger 原字节为同目录 ledger-before.md。reasonCode/mechanicalStatus 接口不存在，记 null，不伪造字段。分类键始终 addition、small、exception、forbidden、unknown。

ledger 372→385，新增 PATCH-373–385 共 13 条，逐字面路径、type A、真实 bytes/SHA-256（最终值见 ledger），不使用 glob 或目录授权：

| id | 路径（相对仓库根） | 所属票 |
|---|---|---|
| 373 | docs/downstream/b11-implementation-report.md | B-11 |
| 374 | docs/downstream/b12-implementation-report.md | B-12 |
| 375 | docs/downstream/reviews/B-11-B-12-review.md | B-12（共享复核） |
| 376 | packages/coding-agent/src/extensions/harness/downstream/binding.test.mjs | B-12 |
| 377 | packages/coding-agent/src/extensions/harness/downstream/binding.ts | B-12 |
| 378 | packages/coding-agent/src/extensions/harness/l3-client/README.md | B-11 |
| 379 | packages/coding-agent/src/extensions/harness/l3-client/client.test.mjs | B-11 |
| 380 | packages/coding-agent/src/extensions/harness/l3-client/index.ts | B-11 |
| 381 | packages/coding-agent/src/extensions/harness/l3-client/package.json | B-11 |
| 382 | docs/downstream/b11-b12-evidence/build-offline.txt | B-12（共享治理） |
| 383 | docs/downstream/b11-b12-evidence/full-check.txt | B-12（共享治理） |
| 384 | docs/downstream/b11-b12-evidence/closure-report.md | B-12（共享治理） |
| 385 | docs/downstream/b11-b12-evidence/closure-guards.txt | B-12（共享治理） |

仅刷新原 PATCH-208（状态板）、PATCH-350（日期快照）、PATCH-352（B-12 修改的 downstream/index.ts）的 bytes/sha256；原 372 条其余字段、id、顺序、status 均保留。PATCH-352 原 ticket B-10 保留历史身份，本次内容变化归属 B-12。index.ts 实测 6196 bytes / cd04d7b1133769c7f96dae28c4f373cc4bcb774e954ad50044b91f864c704aea。

全部新增路径已由原独立 addition 谓词覆盖；ledger 不构成授权，不扩展 v3。B-10 v3 仍只绑定既有 3476 字节单文件；v1/v2、九冻结文件与 guard 原字节均不变。未修改门禁谓词，不做策略变异或副本反例实验，不将历史负例数冒充本轮实验。

## 实测命令

所有命令 cwd 为仓库根；执行器 `node .artifacts/b11-b12-closure.mjs build` 实际串行执行完整 build/check；无 tail 截取。最终 guard 在证据落盘登记后再次执行并逐字比较输出，不用早期库存冒充最终库存。

| 命令原文 | exit | 输出/证据 |
|---|---:|---|
| npm run check:patch-ledger -- --explain | 0 | closure-guards.txt；385/385 |
| node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain | 0 | closure-guards.txt；385/385 |
| npm run build:offline | 0 | build-offline.txt；固定 catalog SHA-256 verified，11 workspace 构建，Harness inlined，89 files / 9.7 MiB |
| npm run check | 0 | full-check.txt；2722 files，No fixes applied；依赖、导入、entry graph、install-lock、两个 noEmit、browser-smoke 全执行 |
| node .artifacts/b11-b12-closure.mjs audit | 0 | `.artifacts/b11-b12-closure/audit.json`；原条目逐字段对照、381 原路径分类守恒、全部已有哈希字段复算、冻结 9/9 |

最终 COUNTS：addition=372、small=4、exception=9、forbidden=0、unknown=0。双 guard 1→0 仅因补齐登记；没有新增门禁键或升格既有路径分类。报告自身及最终日志哈希写在 ledger，不作有限自引用。基线与最终完整日志还保存在 `.artifacts/b11-b12-closure/`，执行器为 `.artifacts/b11-b12-closure.mjs`，不是授权证据。

## 九冻结文件核对

baseline 与 audit 均逐文件读取并计算 SHA-256，和独立固定绑定比较；before=after=批准值，**9/9 MATCH**，保护数量未下降。

| 路径 | SHA-256（前后相同） |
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

## 待决策项与剩余缺口

新增精确例外待决策项 **0**：新测试在原 src/extensions/harness addition 范围，不复用 B-10 v3，不需要扩大权限。

常设缺口：真实 LLM 未验证；跨平台待补；owner 票级/里程碑签署未做；B-10 后新发行包安装/启动冒烟待复跑；B-13–B-38 未开工。当前 catalog 保守阻断工具，完整技能执行、授权预算、复杂恢复等后续能力不由本轮 DONE 覆盖。交互覆盖、B-04 H 快照/发布隔离和后续装配约束仍待跟进。当前索引 `../gap-register-2026-12-03.md` 已刷新，旧记录明确保留历史身份，不修改冻结主登记，不宣称全项目可完整运行。
