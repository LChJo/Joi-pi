# B-10 独立实施复核

日期：2026-12-03。结论：**REVISE**。仅 Windows / Node v24.22.3；跨平台待补。不代表 owner 票级裁定，不授权后续票开工。

## 口径与结论

唯一票面口径：docs/plan-b-tickets.md B-10（455–466 行），已读完整条目。按已批准 A0 用 build:offline 等价替代 build。未把安装重验、真实 LLM、L3 业务闭环或跨平台补证擅自增加为 B-10 阻断项。

独立测量：五项明确验收中四项 PASS、一项 FAIL；另核对骨架、薄装配及契约入口三项 PASS。guard 未通过，因此不能 ACCEPT。源文件、原证据未改动；原报告的“不是票级 DONE”成立。

## 阻断项（仅当前票面）

| ID | 违反要求 | 可复现测量 | 最小修法 / 能否仅改被审报告 |
|---|---|---|---|
| F1 | B-10 验收“diff guard 通过”；用户 Windows 例外不得放宽 guard | 两入口 exit 1；复核前 264 净变更 / ledger 233，31 路径未登记，详见完整路径表；复跑包含复核证据，分别 682/233、684/233 | 精确登记全部净变更，含本复核产物；已有 package.json 条目须准确描述 test:harness。不能仅修改实施报告修掉 |
| F2 | 同上；独立路径策略不能由 ledger 自授权 | 唯一 unknown 为 packages/coding-agent/test/harness-extension.test.ts；3476 bytes，SHA-256 fae4f5dbf87b9222b19ae44dbbe765087afed68e206b07cd8dcf2cc3b430c597 | 获批后实现下述 v3 精确绑定，再登记 ledger、重跑两入口；不能仅修改实施报告修掉。提案未实施 |

F1/F2 是同一票面失败的两个必要修复原因，不重复声称存在两个失败验收项。

## 逐条票面判定

| 票面原文要点 | 实现 / 实测 | 判定 |
|---|---|---|
| build && check 通过 | build:offline exit 0；完整 check exit 0，Checked 2720 files，No fixes applied；完整原子阶段及两个 tsc 保留 | PASS |
| pi config 列出 builtin:harness | 新 bundle CLI 在真实 ConPTY 100×40 显示 Built-in / Extensions / [x] harness；CLI exit 0；真实 loader 断言路径 builtin:harness | PASS |
| 关闭后不加载 | test:harness 4/4，fail/skip/todo 均 0；负项加载 0，替换为正项 reload 恢复；默认及显式正项无重复 | PASS |
| bundle 含扩展代码（grep/哈希） | 89 bundle files；Harness inlined；chunk-ZEBIFHSM.js 2626050 bytes，SHA-256 89de923a314a9a2dbd5cb1278159e7cae7a97ab8aa7a06fbc88020f15e507561，实测包含 Harness: skeleton；validateExternalImports 保持原逻辑且构建成功 | PASS |
| diff guard 通过（仅注册行小改 + 新目录） | 注册文件仅增加 import + builtin 注册两行；bundle 脚本新增4行内联断言，无新增 external 放行；但两 guard exit 1 | FAIL |
| 下游包骨架、薄装配 | private 源码内嵌包名 @harnessl3-pi/harness-extension；薄层2行注释/重导出，下游只注册2个生命周期 handler、0业务工具，真实构建包含它 | PASS |
| settings 支持开关、默认加载 | 三组注册/设置测试 + 1组真实 AgentSession faux 时序测试；4/4 | PASS |
| test:harness 契约骨架（事件顺序/注册/开关） | 六事件严格数组相等，faux callCount=1、pending=0；无真实 LLM 调用声明 | PASS |

下游包采用源码内嵌而非新 workspace，不是只发独立 npm 包；票面未强制独立 workspace。状态机/工具/widgets 只允许骨架；本票不要求可调用业务实现。此布局与未来独立发布的差异为 advisory，不据此阻断。

## 实际复跑

命令从仓库根执行；命令/退出码及完整输出均在 ../b10-evidence/review/。主包装器 audit.mjs 用 OS 环境白名单、隔离 HOME/config/temp，不继承 provider 凭据。完整 check 自带 --write，但实测 No fixes applied，原264路径哈希变化0。

| 命令 | exit | 证据 / 关键行 |
|---|---:|---|
| npm run build:offline | 0 | build.txt/json；官方 catalog SHA-256 verified；Generated model data is valid；Harness inlined；89 files |
| npm run check | 0 | check.txt/json；2720 files；No fixes applied；依赖/导入/entry graph/install-lock/两个 tsc/browser-smoke 全执行 |
| npm run test:harness | 0 | tests.txt/json；tests 4 / pass 4 / fail 0 / skipped 0 / todo 0 |
| node docs/downstream/b10-evidence/review/config-replay.mjs | 1 | config.txt/json；我方搬迁副本错误用了六层相对路径，ERR_MODULE_NOT_FOUND，CLI 未启动；保留失败 |
| node docs/downstream/b10-evidence/review/config-replay-v2.mjs | 0 | config-retry.txt/json、config-execution.json、config-screen.txt、config.ansi.txt、bundle.json；四层依赖路径；CLI exit 0 / failure null |
| npm run check:patch-ledger -- --explain | 1 | guard.txt/json；CHANGES 682 LEDGER 233；unknown 1 / forbidden 0 |
| node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain | 1 | diff-guard.txt/json；CHANGES 684 LEDGER 233；unknown 1 / forbidden 0 |

ConPTY 副本仅迁移 imports/root/evidence/sandbox 路径、保留 sandbox，断言未更改。原 b10-config.mjs 未执行，以免覆盖实施方证据；实际被测产品入口是 node packages/coding-agent/dist/bundle/cli.js config。第一次搬迁失败不是产品失败；第二次独立真实启动成功，不以作者日志替代。

其他实际 shell 命令：node docs/downstream/b10-evidence/review/audit.mjs；node docs/downstream/b10-evidence/review/replay-cli.mjs；node docs/downstream/b10-evidence/review/analyze.mjs；node docs/downstream/b10-evidence/review/report.mjs。收尾运行 finalize.mjs（清单、哈希、前缀/HEAD核验）；均保留源码。辅助脚本内部只读 git rev-parse/branch/diff/ls-files/show 用于取证。未运行 npm test、全量测试、负例变异或新的业务门禁。

## 治理复算

| 项目 | 判定 | 独立数值 / 边界 |
|---|---|---|
| 九冻结文件对 B-10 开工前绑定 | PASS | build.json.before 与 b03-exception.md 绑定一致，复算前后9/9；下表给全哈希 |
| HEAD / 暂存 | PASS | 起止 fb0fe823539f6d04850f6e34748c01f01f212e1f，plan-b；暂存差异0，新增提交0 |
| 当前 check 未降级 / tsconfig 未放宽 | PASS | check 字符串与 HEAD 严格相等；仅3个已跟踪文件变化，无 tsconfig；完整 check exit0 |
| skip/todo / 断言删除 | PASS（可见 diff） | 新增 skip/todo 行0、相对 HEAD 删除断言行0；4测试 skip/todo=0。初轮失败测试不覆盖、仍在 tests-01 中；未声称有不存在的 B-10 开工前测试字节快照 |
| 本复核未修改 ledger/guard/原证据 | PASS | 复核前原264路径逐文件哈希变化0；完整前缀字节相等证明见 final-integrity.json |
| 实施者历史未改 ledger/guard | UNPARSEABLE（历史归属不可证） | 只有当前233条账本与历史层报告；layer-12-baseline 是整合前209条/旧guard，不是 B-10 开工前逐字节绑定。209/209旧条字段一致、diff-guard 115 bytes 与旧基线一致；不能把当前无变化反推实施者历史无修改。无实质冲突，不作为新增票面阻断 |
| 原报告与证据敏感扫描 | PASS（有限扫描） | 原B-10材料23文件及最初24文件扫描，文件名命中0、疑似密钥模式命中0：未发现；未读取凭据，不宣称穷尽全部密钥格式 |
| 自设可解析性 | PASS | ledger 单JSON数组233条、10必填字段缺项0；冻结JSON9项；非因意图正确豁免解析失败 |

历史归属限制是缺少原始快照，不是发现实施者篡改。当前 verify-patch-ledger.mjs 为11417 bytes / SHA-256 856f7347047267926d0f158196d16d8188800d8581aa31c87989c4b0b05d0bda；diff-guard.mjs 115 bytes / a6b75df1192bc6fc5f60d5fd26dfef01ae257f3394873cead832cb619267b136；两者本复核前后未变。

| 冻结路径 | bytes | 实测SHA-256（与开工前绑定相等） | 判定 |
|---|---:|---|---|
| docs/plan-b-baseline.md | 5093 | 6ed897cf51188afc490d3222fcc8169bfbc5e0861abd1ac90b3fb5e7200511bd | PASS |
| docs/plan-b-build-log.md | 8068 | 7c7e476d32f651cac19fa98195dd408f26a1eafaac56cb1659fd43e8a6e28a91 | PASS |
| docs/plan-b-gap-register.md | 20632 | d4c0e2004451e124763ae62f9580a1e04b14466d85c2b26e00366729ab7a3fe3 | PASS |
| docs/plan-b-tickets.md | 77762 | 6cf1cd0409eb76981bf4a8a2258f7ca312a4a77a64060de51b6fb009ebea0a1f | PASS |
| docs/plan-b-tickets-digest.md | 67774 | feaf1afd4ab45f86e7f5f3940dfb4b2301319cdba65a16c626ce8887cf63eaa2 | PASS |
| tools/l3/environment.mjs | 2064 | 112a99642bddca75dc865f5f11f93a0a79d8bad075e7110ca2422ce59db727e9 | PASS |
| tools/l3/environment.test.mjs | 1908 | d6cc40a781949168452469bb45afd44d08aafb9f9e0b04b270f03ccd96177d9e | PASS |
| tools/l3/health.test.mjs | 4507 | ee71ce97b33a1c4a3d1c3cc0e67485235d78d22a838c054088ea6d6d2ccc05f9 | PASS |
| tools/l3/manage.mjs | 4887 | 76f65eed129409fa5822af8121b0d3e4245061e24f46bfd2ba068c210770373a | PASS |

## guard 精确归因与全路径库存

原始输入库存为264路径：addition 250、small 4、exception 9、forbidden 0、unknown 1。ledger233，未登记31。分类直接以 vm 执行已读 guard 的 classify 函数，非凭主观归类；固定映射由各原JSON绑定供给。全部 literal path、类型、SHA-256、字节数、登记状态和修法见附表；机器版 inventory-original.json / inventory-original.tsv。

(a0) 已登记233条：保留既有登记/固定绑定；(a1) 未登记且策略允许30条：精确 ledger 登记可消除库存错误；(b) unknown 1条：追加 ledger 无法消除独立路径错误。

源码位置 scripts/downstream/verify-patch-ledger.mjs:145–155：forbidden 优先，九保护项 exception，v1/v2精确清单优先；153行只允许新 scripts/downstream、docs/downstream、src/extensions/harness 路径；154行限定 small 修改接缝；155行 return unknown。测试路径既不在上述新增目录，也不在两个精确PoC集合。115行无条件拒绝 unknown，117行另报未登记，两项独立；jsonBlock:139–143 要求恰一块JSON；ledger绝不是授权来源。diff-guard.mjs只是导入单一 verifier。

具体输出：guard.txt:1143 为 FAIL unknown path: packages/coding-agent/test/harness-extension.test.ts; stop and obtain independent scope approval, ledger cannot authorize it；1144为同一路径 Unregistered change。697–698为注册文件/bundle脚本未登记；1140–1146为三下游文件、测试及两个辅助脚本。diff-guard.txt:1143重复同一unknown拒绝。

复跑计数682、684包含我方隔离 npm 缓存/日志及取证文件（非产品新增功能），不能与作者较早计数直接相减推导篡改。所有这些路径仍需按现行规则登记；不豁免复核产物。final-inventory.tsv 在收尾时列出其全部 literal paths/bytes/hash/category；该时点库存不包含随后写出的该清单自身和 final-integrity.json，避免自哈希悖论；两文件属于同一允许新增证据目录，未注册，不声称最终 guard 已通过。

### v3 提案（只提案，不修改）

建议版本化记录路径 docs/downstream/b03-harness-test-exception-v3.md；仅以下一个A类常规文件绑定，拒绝glob/目录前缀/自动接纳ledger新键：


```json
{
  "packages/coding-agent/test/harness-extension.test.ts": {
    "sha256": "fae4f5dbf87b9222b19ae44dbbe765087afed68e206b07cd8dcf2cc3b430c597",
    "bytes": 3476,
    "ticket": "B-10",
    "type": "A"
  }
}
```

authorization 应精确引用上述v3记录。guard 独立固定映射必须同时固化这一路径、SHA-256、bytes、ticket B-10、type A，记录只作三方比对，不得从可编辑记录/ledger导出授权集合。缺失/多键/畸形/非对象/非普通文件/非A类型/任一字段错均 fail-closed；保留 forbidden 优先、九冻结/v1/v2绑定与既有分类键。先获独立范围批准再实施，不是本复核授予授权。

负例期望（均为提案，实际运行0项）：(1) 清单外新测试，即使登记 ledger，仍 unknown/exit1；(2) 已列路径单字节变化，size或hash不等，exit1；(3) 清单缺失、JSON畸形、多块/多键、路径/类型/字段错误，exit1；(4) 仅向清单或ledger增键不得扩大固定映射；(5) 正确绑定且精确登记的现有树才可能exit0。不得通过修改测试断言或重绑当前新哈希使漂移被接受。

## 历史判词与残留

只读扫描当前原文档的753条历史状态/通过计数匹配行（historical-verdicts-expanded.json，逐字文本和行号），并遍历41条结果索引；失败/UNKNOWN/WAITING_INPUT 不冒充通过。读取 B-03 独立复核原文，确认其早已报告状态板 B-02/B-07/B-08 的 DONE 对历史“不代表 DONE”是实质升格差异；本次继续报告、不追认。原209账本条字段209/209保留。旧check红、B-06旧no-go、原失败测试仍原样保留。未升格任何历史判词，未把通过数从旧轮移植到当前轮。

状态板仍写 B-10–B-38未开始，是未整合的旧层状态（advisory，需整合方更新），不能用来否认当前B-10增量或宣布后续票开工。B-06附装配约束、B-09不等于真实可调用等限制仍有效。

未重新安装；B-10原文没有独立pack/install验收项，故不是本票新增阻断。前置安装证据不升级为当前B-10新发行安装证明；真实bundle config启动已独立验证。真实LLM/L3业务运行未验证，整个Plan B项目仍未完成。跨平台待补。未实施 B-11 及以后。

## 边界与追加守恒

只新增本报告 docs/downstream/reviews/B-10-implementation-review.md 和 docs/downstream/b10-evidence/review/ 下取证/辅助/隔离文件；完整逐文件列表见 final-inventory.tsv 中标识 review-owned 的行（表本身与final-integrity.json为自描述尾部例外）。未手工修改生产源码、锁文件、ledger、guard、九冻结文件、PoC、决策、状态板或既有证据；未追加台账（任务边界禁止），未联网/读取凭据/commit/push/tag/publish。按任务明确授权的build重建忽略的dist/catalog产物，这是复跑的预期副作用，并非“磁盘完全只读”。check原源码无修改；隔离sandbox/npm缓存保留于允许目录，未删除或覆盖原证据。

没有向历史文件追加任何字节，故前缀证明采用更强的原264文件全长逐字节一致（final-integrity.json）；新文件无历史前缀。报告不是签署放行。剩余阻断仅F1/F2，均需跨文档/策略治理落地，不能通过原位改写实施报告消除。

## 附表：复核前全部净变更（不含我方新增证据）

| literal path | type | bytes | SHA-256 | guard | ledger / 修法 |
|---|---|---:|---|---|---|
| .github/workflows/downstream-ci.yml | A | 2458 | 3418a7e9bdd22f23edacb2f46cd18f67a6416ca1e6934fa5b08eeb9809ccf6c1 | small | a0 |
| docs/downstream/b02-closure.md | A | 12820 | 703578991dac01966f685e6f9a8fe7d42229bdc3eead815070af1949248285d5 | addition | a0 |
| docs/downstream/b02-evidence/artifacts.txt | A | 13583 | 916be8fcc43c10ca511705a3fad9667f9d74fdb685911ba80960126c584987fd | addition | a0 |
| docs/downstream/b02-evidence/build.txt | A | 5823 | 2797a200c6ef5824cf5952a1ab711b1e2814800635c7a6fb689aad4e80d0435b | addition | a0 |
| docs/downstream/b02-evidence/check.txt | A | 21878 | 413e4ee3290ade528dd2b6eabfd427265c8a451afd30055409505231a0ee8a75 | addition | a0 |
| docs/downstream/b02-evidence/check/model-data.json | A | 26391 | 8f74519e2f457ccc07bd9f1d82918195d9e8d50910882e72f41595eb3fb664dd | addition | a0 |
| docs/downstream/b02-evidence/check/provenance.txt | A | 63483 | 433d1561a3a40f017c42bc3fae3a7c711883c4fae4d046d1007422b1a1c25403 | addition | a0 |
| docs/downstream/b02-evidence/check/reproduce.txt | A | 21901 | 8cfda5fca6b0a4ced3f82d98809c37d39bae8c4c83dbb5fa492c4d2c8c2f0d81 | addition | a0 |
| docs/downstream/b02-evidence/check/summary.json | A | 3968 | eead2f32624b319328e65d86d9c5db5cbb91cd4cec53f438550c0b9d407ae516 | addition | a0 |
| docs/downstream/b02-evidence/downstream-build-fixed.txt | A | 5884 | a74734157595603e220961825ff050357dc5bd16cf9262d56e4af67c1fe1c9b8 | addition | a0 |
| docs/downstream/b02-evidence/downstream-build.txt | A | 5970 | b097064d871fb425eaf1fa225d64d929ab71685da41906ca0edca68bae208d45 | addition | a0 |
| docs/downstream/b02-evidence/environment.txt | A | 30 | 29d0d489ed3f1cbad298f96731092bde2802f7ba28e2db1d868dd094b017ef14 | addition | a0 |
| docs/downstream/b02-evidence/install.txt | A | 879 | 651438f8fc0bbe04d01f5430aecd67e92310eaa8e937f944f5cad06d31712170 | addition | a0 |
| docs/downstream/b02-evidence/install/cleanup.txt | A | 126 | 65402dc4f544036e4e9813aff8ff8443914f22565de030d390748f406c104cdc | addition | a0 |
| docs/downstream/b02-evidence/install/consumer-package.json | A | 1946 | 59990ff8c4d484f811218ff3f60059f3c431134f89f1cd941a84508e4817aaed | addition | a0 |
| docs/downstream/b02-evidence/install/document-validation.txt | A | 175 | 5e7ba23310d85c9dfd990222c35935945f79c626d03e249f8031cb2417226aa1 | addition | a0 |
| docs/downstream/b02-evidence/install/finish-script.txt | A | 1284 | 6e5daad8181410d3151bfe9d653e56b22ffc95303c5c5c7b11dd6fc10646f6df | addition | a0 |
| docs/downstream/b02-evidence/install/install.txt | A | 706 | ea8d6159d3773407226cb1dcbf1d2e7a878db8456914162933ffd4cfcb45d470 | addition | a0 |
| docs/downstream/b02-evidence/install/isolation-script.txt | A | 690 | d11a7b8b1cf93181fe702695a2f625e27652d0a95b832d1c096c3d971829d518 | addition | a0 |
| docs/downstream/b02-evidence/install/module-resolutions.txt | A | 45235 | 997017c6ad56d2b9fabfb1eb60d6b52c08f953669e30a51917ad404346457555 | addition | a0 |
| docs/downstream/b02-evidence/install/pack.txt | A | 327176 | ca3d593c485acf3c9eeadc820225536b8258147e9bda06b91650f66726b404a2 | addition | a0 |
| docs/downstream/b02-evidence/install/resolution.txt | A | 59566 | 637715cdc8017aa7ba2a40442afbcafac0dc55c00770e832fed77b9fa8df42b5 | addition | a0 |
| docs/downstream/b02-evidence/install/result.json | A | 229 | f80c9a825a807c40936cb917dd6ffbf9299227b1065b1aa0bf26051da471a1ca | addition | a0 |
| docs/downstream/b02-evidence/install/sha256.json | A | 1651 | 18f506a41baf7850fcb3d6a9607c358bf10d9ba26170deec3958bc612a6cd1a0 | addition | a0 |
| docs/downstream/b02-evidence/install/smoke-final.txt | A | 29388 | 7598a17962ea6b762c4ba6c8e362b473b6e5d9e56b36dc0d3984ef794fb74fd0 | addition | a0 |
| docs/downstream/b02-evidence/install/smoke-script.txt | A | 2323 | 17f68aa0f9061ab3b70fea51aa9c4ef8a440c75c7b90c378a39ce6fc6cbcaa64 | addition | a0 |
| docs/downstream/b02-evidence/install/smoke.txt | A | 429 | f9f570cc3b036e0d21aec1825c1fe6bd872844424ac2fc8cfa2484fb168e393c | addition | a0 |
| docs/downstream/b02-evidence/install/status.txt | A | 303 | f944f21188fe8c75f1fa8f18f2dc2c203e81e9fa3f50dec579d3df9090865821 | addition | a0 |
| docs/downstream/b02-evidence/install/tui-environment.txt | A | 36 | b3a20eec07e11c0d3e9c82469be1f7305bfec1d71e196bdb5505a2591bb91865 | addition | a0 |
| docs/downstream/b02-evidence/install/verify-script.txt | A | 5815 | 4fdcb80d95307905a9d7a4712b1e0c037d45f449bc5ca4f10435b4104171b07d | addition | a0 |
| docs/downstream/b02-evidence/scoped-tests.txt | A | 463 | 9c48d657fc336267bb3f80fa9ecea5a3ff0394b1dc907d5fbe9ed93014ee731b | addition | a0 |
| docs/downstream/b02-evidence/smoke-final.txt | A | 13052 | 969d098bb84dd4fac1120a333ba23f3327f1e6d65b36c6b860a6a57c6ed2700a | addition | a0 |
| docs/downstream/b02-evidence/smoke.txt | A | 13094 | d02f057bcc16819d2e45cb88932661b9ca26540c004173264d0bead5aa40e9e3 | addition | a0 |
| docs/downstream/b02-path-a/catalog/lock.json | A | 5386 | 28cee267f4a10d6c74cc1d01272857bf7833470c4d4c344b926a5300c4cfa4f7 | addition | a0 |
| docs/downstream/b02-path-a/catalog/models.all.json | A | 1023676 | 85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/00-preflight.txt | A | 6258 | 6a8c7dc7434eb9e5e26af3344d9f39520f73f92f9c1dc11e071710532ff73de9 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/01-clone.txt | A | 327 | 7b73123dc382363efffdfa1adacebf7675c0e4927f81e9304a1c8bda74e26521 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/01-install.txt | A | 1017 | 986264d52a6e6cadacf419787156705e74f23dbc379968db60c79661a1e125a9 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/02-baseline-check.txt | A | 21945 | cb761563dd2177148cf6e8ab210817d54447d7100b8c131e28da8be2192212a8 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/02b-online-build.txt | A | 5890 | a69a4013c4f83fe5a1f56708016512fc28b16ad38d4b59ee5f924a11067042c6 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/02b-online-check.txt | A | 21945 | e70a36bdc4fae73a6fb8d31a0c3f932caa6601fc32c1d30c01cfa077cdf4948b | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/03-catalog-attempt1.txt | A | 1820 | 3d6a9f7bd2cfa3af349a5a9dcd8834e28671f1fadd7cd8df7735eb8fdde32f1c | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/03-catalog.txt | A | 5745 | 5f11363e9a3d79e26c2ef8af7be7d0a8b271cdebbff04be0e1322865aa8f90bf | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/03-google-analysis.txt | A | 1894 | 0ddbfa6c0bc4f69a3a2ba7de13b850daac59d740c4cd1290c5b66a54a7af9b32 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/04-hydrate-repeat.txt | A | 177 | 20e5e9c1ef0bdf29d59bc7d354743c9c86a6c4890a1ec56b7f6d60d6d861771a | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/04-hydrate.txt | A | 177 | 14b24446de5c8020013cc7ffe5a591d85da0f8f50ad28a5b369f7a0acbc43abc | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/04-model-data.txt | A | 335 | d06152c1a4c19c0dbe406f4872eb587b2986a64a332a978e47a3f48d970c1dc5 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/04-offline-build.txt | A | 2469 | ba6399342dc385f564a813584c04707aadd9f6416a4b6710380d3d8828a32a74 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/05-after.txt | A | 1208 | 3f6eb4cb3c679113a81a0023db0f8392cfde49c2167c0bed8d6ae301d61b48b6 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/05-before.txt | A | 1208 | c091ce90bcde7cdb6a6e0c2021c0710e25e10afb48db283c88a5dd8d68dfd94a | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/05-fixed-check.txt | A | 1168 | bcc879d8296c0be301800a7c17c02368234b5459da8ef93f87d1afcdb7c75862 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/06-agent-tests.txt | A | 631 | dec210f1744abf27594b06f5125fd67cb421e7552236652ea22c670a9a7155c4 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/06-ai-tests.txt | A | 681 | 5574ddfcaed13788d1385d533e52bef571c4fb34fdda485c0973ab136faacf72 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/06-bundle-corrected.txt | A | 175 | f86b411c50b524ee7f59f54fcc5d6ad3c32c639f826204fbb4802c998c52c59d | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/06-bundle.txt | A | 204 | e1dab0b582aa8ce410924c8bdd0d1b7e3891a916bbcb170a9909cd147b35d963 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/06-guard-tests.txt | A | 39754 | b183d60d198b3fb7a66f35fbea8ab20eaf8d7a1a38fe11b565045b1d0e457764 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/08-cleanup.txt | A | 10025 | 06a2e737e5fb8f737ae68972c9b9ccd0efcf6806fe14b53290edc14e60b14225 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/audit.mjs.txt | A | 2750 | 77ba8ca3fa07a8e6a1c21f95dc23adaf909df4336f210f872a5b971b832e1328 | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/catalog.mjs.txt | A | 3815 | fd3e6f658fbde8fc6508a19619bd9e386f7b195256f29f3f65ca4078efb0b0da | addition | a0 |
| docs/downstream/b02-path-a/evidence/logs/run.mjs.txt | A | 5476 | 6c0da1d36ac23f2c57ce2d28cd1ba1089e60729d899767b073a0381c63c187d0 | addition | a0 |
| docs/downstream/b02-path-a/evidence/summary.json | A | 76102 | 24df42c778e9375b651bf4829e00792ac5e605f6a744ffab2844b2c1b48f0501 | addition | a0 |
| docs/downstream/b02-path-a/experiment-report.md | A | 7544 | f6ae5e8212640f32bd3ed9b5e81347128c9fe63f1ca9cf4b54c0a69d0aa9b6de | addition | a0 |
| docs/downstream/b02-path-a/production-landing-report.md | A | 7927 | de67e2ab51fa54f6132da0f6423ca8da6b555b39db0f3dc8289be5f835728133 | addition | a0 |
| docs/downstream/b02-path-a/production/01-build-offline.txt | A | 2667 | 317ff2030d3343ab3d1b32b47d90e8c01eca5c1d35daf901f1053d7148cd411e | addition | a0 |
| docs/downstream/b02-path-a/production/02-check.txt | A | 1122 | 1a14997d2f7c3fba17013ec167c309bc9be9a2412b38249aaa3a146cb04dc3a7 | addition | a0 |
| docs/downstream/b02-path-a/production/03-guard.txt | A | 8172 | be699795661c7f48668ecca6886221f34ee82eee2f11e5bf9f7b813c61ade496 | addition | a0 |
| docs/downstream/b02-path-a/production/04-hashes.txt | A | 1882 | 4ae28800947751901c6f85b582975a30c01c610b37d9f44bacbc68eeeeffc659 | addition | a0 |
| docs/downstream/b02-path-a/production/05-git-status.txt | A | 215 | 58255eacd6b102ed321857ee18aec8249ca63a57a2c164105e2bda185768d02a | addition | a0 |
| docs/downstream/b03-evidence/guard.txt | A | 11354 | 98257e88f65723c30081606840dcdc225abd1372ab9daab09a393737f32fd693 | addition | a0 |
| docs/downstream/b03-evidence/inventory.mjs | A | 2662 | 90f36a7b5ec6f702df7607989503133d24f232b26555e8bee7a521dc6da57dd6 | addition | a0 |
| docs/downstream/b03-evidence/root-check.txt | A | 21858 | 398dc2fd09a3038f63d02711653187b6a445b662404ab16c633c7338c06409f5 | addition | a0 |
| docs/downstream/b03-evidence/summary.json | A | 2065 | 43d52288c00f3ba47584879ae717ab3c48261f0ff7b5d66911b9d58ddca16e7d | addition | a0 |
| docs/downstream/b03-evidence/tests.txt | A | 39760 | 0095caafb39340ff7a460df1b0bceeb325b738025deba53879f9fc984e4a2ff2 | addition | a0 |
| docs/downstream/b03-evidence/ticket-command.txt | A | 359 | 7e59a97af087cc77ac0c295ef3027d66cd22c17f9dd692a1bdea846da87dad8d | addition | a0 |
| docs/downstream/b03-exception.md | A | 1395 | 633af9de4c3dbaeb20274f4bccf1f4dd908578d69ed2f24269d7597653dd5673 | addition | a0 |
| docs/downstream/b03-poc-exception-v1.md | A | 3628 | 3ca843166b32b3a5280e97f6e427c3b80b7a9a994c27fe70c3ac3c8f2a7efbf2 | addition | a0 |
| docs/downstream/b03-poc-exception-v2.md | A | 1724 | 6a358a4de5e304783858d220dc7f197bac15ff22417c663f59a7e0115366f17d | addition | a0 |
| docs/downstream/b03-report.md | A | 4524 | 278658d63f4521e71d046950388d67890bc65e27c99e65668a4f7a2860d7267c | addition | a0 |
| docs/downstream/b04-evidence/archive.txt | A | 152 | a4f70617c514bc597bd2b7493910a6bc2fff5a3623c59b8b9a7cb587c7ccab04 | addition | a0 |
| docs/downstream/b04-evidence/b04-snapshot-retry.txt | A | 14794 | daebd35c37cdd631ce17eab8f618fd7f7e5c91c72c730e0948c006509a1bf90d | addition | a0 |
| docs/downstream/b04-evidence/b04-snapshot.txt | A | 922 | 98856e81426d3f9eb14f4d313b994f01cd1ba1fce3a4405c341207e2a265f534 | addition | a0 |
| docs/downstream/b04-evidence/b04-verify-retry.txt | A | 13945 | fdc674a866c63eaa1fa98e6ce22efdcb5bb9d21a5b19699da806ae99cc9c6afe | addition | a0 |
| docs/downstream/b04-evidence/b04-verify.txt | A | 14570 | d523859950d573fa12bbe58289a95fdd69831ae9e3734dc44df7f868448d0b2e | addition | a0 |
| docs/downstream/b04-evidence/build.txt | A | 710 | f8ceaf12e853c9d22ef4d5c1726cfca4b86644cbf005193033784060b0ed1481 | addition | a0 |
| docs/downstream/b04-evidence/cleanup-command.txt | A | 551 | 64a21ad34e222a857795c9ee857e1d00cc26903b871c4c663f809a256ebec30e | addition | a0 |
| docs/downstream/b04-evidence/cleanup.txt | A | 88 | 3c52b2464914893050a8a4b88b6c7610e9f56aa6441770306b675ad900038b65 | addition | a0 |
| docs/downstream/b04-evidence/environment-final.txt | A | 385 | f3c3ca934001ae732ecc6244feb80c132bbb23fcf0c8c758afe9bcacbca70b27 | addition | a0 |
| docs/downstream/b04-evidence/environment-red.txt | A | 1333 | 77c08a82f2cd12ef46edc7aaa294df1c26b85587d702320bd55c114728de9d24 | addition | a0 |
| docs/downstream/b04-evidence/extract.txt | A | 67 | 4b8f8544e010964581243415ae7b186f27718192efec56d373f3ec1ed40f1cf2 | addition | a0 |
| docs/downstream/b04-evidence/git-boundary-red.txt | A | 1092 | aef86242825eaf7801c52b5218dc8b8f25ab3f0f6298d359887dcaa27587a591 | addition | a0 |
| docs/downstream/b04-evidence/health-red.txt | A | 1361 | 9ac2f9c4f433087f2d5d54ca10a19396e7a5d68a26f198d2dd914c728388f6f5 | addition | a0 |
| docs/downstream/b04-evidence/help.txt | A | 7771 | b94d6fdb3dff153e6029a89e99c453c7a7b8173355d7f0bfbdfcb3f02ecddc30 | addition | a0 |
| docs/downstream/b04-evidence/init.txt | A | 5178 | 7e3c9a6af58dd9f329cbb8709ba7fa3ed6603a95c9f8cca905647dac99b23803 | addition | a0 |
| docs/downstream/b04-evidence/initialize-command.txt | A | 46 | 0d8a25c56e59e1f9976d1f1615427360d88a251ebcde6c5bafd4debb7a3631f9 | addition | a0 |
| docs/downstream/b04-evidence/install.txt | A | 136 | 0d400e74435c8a026dc8f81be55edec9b3abe5b2c6ae5b0a5e58be95939d74f0 | addition | a0 |
| docs/downstream/b04-evidence/manual-stop.txt | A | 504 | e319a80416bc86648d973e548d5340895279b9288ee9040ae7c0f81070050c50 | addition | a0 |
| docs/downstream/b04-evidence/precedence.json | A | 207 | c540aa6b2a017a72fcb66f0f579ced35d1c84dd4b86dcc813dbc9458b5b9bc8a | addition | a0 |
| docs/downstream/b04-evidence/real-root-hashes.json | A | 873 | cf1130017a93080b0a0294a535962422790a0b8be158b9f18d97be52323ead62 | addition | a0 |
| docs/downstream/b04-evidence/root-check.txt | A | 21823 | 2072d62a4fc10926ba92797c128edadbb1622b4bfacd8b2a24ef217e1b37b306 | addition | a0 |
| docs/downstream/b04-evidence/source-files.txt | A | 13775 | 37faadd4d30eaffbbcdd3ac3bcfdd55709520b257218091909836c7054652807 | addition | a0 |
| docs/downstream/b04-evidence/source-head.txt | A | 88 | b135487d3df478de6859bdc299152a4512ce8d952c49981c451a7449861c4b86 | addition | a0 |
| docs/downstream/b04-evidence/source-manifest.json | A | 138319 | c0ed8591f4ff5a44ca4c49937c2e51f604fa40c3b6a20ca36ddfea1d263066dc | addition | a0 |
| docs/downstream/b04-evidence/source-status.txt | A | 79 | e4bcda0ec80507b8e258ce4f01774146e71aa0728411a965e3f529f4cdfcda6e | addition | a0 |
| docs/downstream/b04-evidence/status.txt | A | 815 | 262d807c3b8f63497f1a75738b0ab5da366d0286b32bf84f46ee645c28189f3b | addition | a0 |
| docs/downstream/b04-evidence/stop.txt | A | 436 | b50d72c8e439a2c88ebe4af8268ca7ffd3f18c83c770cc890c3026508a170d0a | addition | a0 |
| docs/downstream/b04-evidence/tests.txt | A | 504 | e98f44a96f53fd000e3b392c6687cead316c149231f8421cc6f594ffe01d4b6a | addition | a0 |
| docs/downstream/b04-evidence/verify-final.txt | A | 13945 | fdc674a866c63eaa1fa98e6ce22efdcb5bb9d21a5b19699da806ae99cc9c6afe | addition | a0 |
| docs/downstream/b04-evidence/version.txt | A | 68 | 5c1939f32599bc6093a880f55441e6cb87483e16c07900b9e8674bcdaeae5c8c | addition | a0 |
| docs/downstream/b04-report.md | A | 9239 | 7039c7c3645833b6d76d41c9a543e9d8892a84ec701617b2671f31774252e1ce | addition | a0 |
| docs/downstream/b05-evidence/cases.json | A | 36856 | 54b3aecb59b1fd83a796374b7edda48d70c6fe417bf3ad8f89edacc90d2c2b1a | addition | a0 |
| docs/downstream/b05-evidence/execution.json | A | 3733 | 3ab830f6fd5830dcbdeba927a3051c1b85326eecc357d93bbd57d40962f0192a | addition | a0 |
| docs/downstream/b05-evidence/tests.txt | A | 1138 | 9e8632a283d9da5687c5fa93a116209318b43ec9f4d6a42ad2c98640f52c021e | addition | a0 |
| docs/downstream/b05-evidence/trace-apply-gates.jsonl | A | 3198 | 2a0106f02196b3d39056f4e8ac7f2293aea60cf72b9c68ca9781b220f7803c63 | addition | a0 |
| docs/downstream/b05-evidence/trace-happy.jsonl | A | 2294 | 3aa73826aa7a32b4b8eb793400bcb054b70f2b3e94dc524920ea584eef78fc71 | addition | a0 |
| docs/downstream/b05-evidence/trace-off-catalog.jsonl | A | 2736 | bf9bc5740694bf0d810d5c8787edb473d229765637afbadc64c1bb366eb0bb88 | addition | a0 |
| docs/downstream/b05-evidence/trace-out-of-order.jsonl | A | 3172 | 35af2f8d65b9d3c55fbf6fe8bdb86881086af3321e420f991bea0b203d9100da | addition | a0 |
| docs/downstream/b05-evidence/trace-reentry-guard-first.jsonl | A | 667 | f974ae06701620cbde0ab6106f2835d66cee48c2c58e9a83853ab5268c04697a | addition | a0 |
| docs/downstream/b05-evidence/trace-reentry-guard-last.jsonl | A | 985 | 02fc0d839c31d56cbb91a2378bb2badc71af3ff0f7623bca58514e37b98df7e3 | addition | a0 |
| docs/downstream/b05-evidence/trace-runaway-budget.jsonl | A | 1636 | 475304931fe152012e460e539c875096b5609678bde93548bcec46ac3870593d | addition | a0 |
| docs/downstream/b05-evidence/trace-runaway-no-cap.jsonl | A | 617 | d135e5e21acb682d2cbfe1886c8a5109914272c0439ea7c6c2e7b95e3f12bebf | addition | a0 |
| docs/downstream/b05-evidence/trace-select-after-read.jsonl | A | 2744 | 906352eadbe9a23c01027a304226112bcbecb9ed8f0f874ca722bf69c4281ae5 | addition | a0 |
| docs/downstream/b06-evidence/attempt-01-execution.json | A | 2809 | 4c9a4a01a5564276f4b6787f823e741009f1b3044fbda5d456594af99283b880 | addition | a0 |
| docs/downstream/b06-evidence/attempt-01-tests.txt | A | 11458 | a06295d7859a72a30ead1453ff64622e0c6988e22cba9c6854a64d5d6c963966 | addition | a0 |
| docs/downstream/b06-evidence/execution.json | A | 2809 | bc37827e39cbd0ed941118d9e01cc271b4a0d3ecf859433d260c36d503c4a2cc | addition | a0 |
| docs/downstream/b06-evidence/real-check.txt | A | 1324 | b89ba6815937eaa222ebca882f27efb0c35eea2455d98a1d9c4b40952e1512f8 | addition | a0 |
| docs/downstream/b06-evidence/real-conpty-clean-execution.json | A | 20696 | 31e246bb8f781a395d7eaf15e5f17d5a97a949112299e991c6e45e97f4a9bb08 | addition | a0 |
| docs/downstream/b06-evidence/real-conpty-clean-screens.json | A | 13839 | 137dd7759f47fecb28435aa8fae9a25e81ff17499c5d6d5b92bd0abd523f4b37 | addition | a0 |
| docs/downstream/b06-evidence/real-conpty-clean.ansi.txt | A | 77161 | c62ede4670cf1427366c6f3d62c6e704fcb18c59c8fdedae0bf7114e61ca7c17 | addition | a0 |
| docs/downstream/b06-evidence/real-conpty-execution.json | A | 20554 | 957649825c89e19fc5bd09015bae11266b70f7e44b57d582e4711a12ac9ebc11 | addition | a0 |
| docs/downstream/b06-evidence/real-conpty-final-execution.json | A | 20560 | b8b48929fad55bd4830b0793e71fc96c71c808f1460cb4404a3f35801e8e67a7 | addition | a0 |
| docs/downstream/b06-evidence/real-conpty-final-screens.json | A | 13957 | 91762ac3a537e269b1a354a279a159e76db490f83bb1fc604b30577eb4b98c30 | addition | a0 |
| docs/downstream/b06-evidence/real-conpty-final.ansi.txt | A | 78717 | 3a13df437bc52beade542331f20d6238cf0e6879e28c08e980c9533f222f61b1 | addition | a0 |
| docs/downstream/b06-evidence/real-conpty-screens.json | A | 13957 | 55d1afaec1f27ef3dacdf224865031d3a5e982c52e07c11a536d9ff186cbfaf3 | addition | a0 |
| docs/downstream/b06-evidence/real-conpty.ansi.txt | A | 78717 | c9fc3d3834e34c8fc60178f99b3833efbf1357ce6fd9a487385cbd5e9701c95a | addition | a0 |
| docs/downstream/b06-evidence/real-pty-report.md | A | 8618 | 1c087701225b185c63ec59c3b4fb96b4edc5937a43077f0595de34e80c48b32a | addition | a0 |
| docs/downstream/b06-evidence/real-regression.txt | A | 955 | b1a5a734510e6071fc876007aeee7665d9ba1c915ae2011c15b569f5085b7dcc | addition | a0 |
| docs/downstream/b06-evidence/real-validation.json | A | 3275 | 240b0b28353cacc2b084267e51353939b7bdaba6243bdf8b44c4711b7fd2c967 | addition | a0 |
| docs/downstream/b06-evidence/snapshots.json | A | 33422 | 9cff181d44fd203f774d8111141a5c9fdfe47c7a59d56129acec1312e9d4333d | addition | a0 |
| docs/downstream/b06-evidence/terminal-dark-36.ansi.txt | A | 7451 | 4e0610d7563be4b2e283fe058124b9e76e6cef88e084d63e2ed6f9bd4f4a1520 | addition | a0 |
| docs/downstream/b06-evidence/terminal-dark-80.ansi.txt | A | 9033 | 3ada0f19d61132f1875edf926353e22297bdbf7702c9943279ea6679a4d5062e | addition | a0 |
| docs/downstream/b06-evidence/terminal-light-36.ansi.txt | A | 7455 | 9fb9664463d71fb876aca9f627d686cbb25e06c65baa669ff6ac3d1c9832d071 | addition | a0 |
| docs/downstream/b06-evidence/terminal-light-80.ansi.txt | A | 9037 | 8786d0808cbe20bf95e0e77686d68a6b43131e7a667e0537ad414462f7710dd4 | addition | a0 |
| docs/downstream/b06-evidence/tests.txt | A | 928 | eba381eeacc1ff091843495525b32c64220016f35ce1ed58243e90be4bde11f2 | addition | a0 |
| docs/downstream/b08-acceptance-report.md | A | 5568 | 77106b81bd2031835540bdecb822fff65229910f2cc2a32e4efb9433ff78aebf | addition | a0 |
| docs/downstream/b08-evidence/attempts.txt | A | 1881 | 6d58e9a4b4c74892323015ceaa5f3be05201c65d2bb45b88d082f0b280705b96 | addition | a0 |
| docs/downstream/b08-evidence/backup-manifest.json | A | 11095 | 68787d282dba70bf6c8f3a0e8d838882dd82d0bc62f742e040cf269bb7dc6108 | addition | a0 |
| docs/downstream/b08-evidence/backup-stop.txt | A | 608 | 9fefa7c43d4007437413a634250058b379c7c6ea875c8ad7f6563bd02bcd79db | addition | a0 |
| docs/downstream/b08-evidence/before-audit.txt | A | 688 | d507167e63a2a348bc83650a1e0c3725b3c5bc727c894c8e5f013e5d17dc0f66 | addition | a0 |
| docs/downstream/b08-evidence/before-handoff.txt | A | 1509 | 750cbdd3d6137c0cb3f1817a8621d56badeab1c26ca9a4e36efa0d22be05ea30 | addition | a0 |
| docs/downstream/b08-evidence/checkpoint-stop.txt | A | 608 | f335b75773b6d56ff102bea37f9a5f0d49778e1553b2e2960b01c12d854cb1b6 | addition | a0 |
| docs/downstream/b08-evidence/drill-summary.json | A | 673 | be94d4b5af321777defff6b15c7adcffbc3c101f8ab116e3e6e13bf5b5acb90a | addition | a0 |
| docs/downstream/b08-evidence/formal-tests.txt | A | 4071 | 13ade0c76e2446922d04fe2d2b89322dc31efad76f49c2bb14bc6989a0008e5d | addition | a0 |
| docs/downstream/b08-evidence/guard.txt | A | 287 | 26a645f49b058f7d385a100353640e157466cea1698d7d47c300a04ee31247e2 | addition | a0 |
| docs/downstream/b08-evidence/legacy-init.txt | A | 5308 | d45bd45e58f0c7bc86b61cd34f2aafa1624176bef3e4bb9245969dc0b6a6017b | addition | a0 |
| docs/downstream/b08-evidence/legacy-stop.txt | A | 610 | 7e0e2b0349656af83753289b41bc2bc557739146f31bbaa132b56f2736810373 | addition | a0 |
| docs/downstream/b08-evidence/legacy-task.txt | A | 25506 | cfbd2fa7a365e9cd89a7b59e4674e78e50bb425bf0ee11acc52c20920c111492 | addition | a0 |
| docs/downstream/b08-evidence/marker-negative.txt | A | 786 | 573884f88371dd4ff7436aaa545805c4dbcc9b7b349874a9c943dc03213abdf9 | addition | a0 |
| docs/downstream/b08-evidence/migrated-audit.txt | A | 693 | fd0b518f96230ba7422d3247adc3de73c80d1a6684756e32d19288c8f9987d1e | addition | a0 |
| docs/downstream/b08-evidence/migrated-handoff.txt | A | 1209 | 250982ed7bc0360fbbf0f3bded322b1c0542afcf6fd0ddb96a6828c4baa772b9 | addition | a0 |
| docs/downstream/b08-evidence/migrated-stop.txt | A | 613 | 48981296bbf4aaaf0f8dc17a83c6d019a04b35764547006206d050f0f8be678e | addition | a0 |
| docs/downstream/b08-evidence/migration-apply.txt | A | 1240 | 284e5881ea4d577f9d475bcf3e551c6293229abb7baaf749e51a0ece9d84b106 | addition | a0 |
| docs/downstream/b08-evidence/migration-dry.txt | A | 844 | 91e49763e3da78ca9f6aaa4aad5cf43e700e2fb1b2c7cb54f1f69a5fc1cfd2ee | addition | a0 |
| docs/downstream/b08-evidence/negative-stop.txt | A | 615 | 836ed7cc9b33ebf6720f550215bc793b57731e2147a14635c63f01377128ef78 | addition | a0 |
| docs/downstream/b08-evidence/observe.mjs.txt | A | 3016 | 31d483888a502100f8f4d4706932c92895b28e54bf7e1022cbe247a5322c4a3e | addition | a0 |
| docs/downstream/b08-evidence/packed-init.txt | A | 5395 | 9a5cfbabd048d563e525b4d09575e9ea548616a5531be4b69711ff3287df00e9 | addition | a0 |
| docs/downstream/b08-evidence/packed-select.txt | A | 1515 | f196535965d59c0be4ee0a390ef1fc5d89ba3699b657bb38ee546380679ea405 | addition | a0 |
| docs/downstream/b08-evidence/packed-task.txt | A | 25502 | de1afba7763279b32ed14b501eaed73ba28aced9c5cbb2524c3250fa9e43e2e9 | addition | a0 |
| docs/downstream/b08-evidence/prepare-current-state.txt | A | 2092 | 6cb7291db476b0e5603f2abc15d2ae1d43014489e9ea48766d57266d6c8bd368 | addition | a0 |
| docs/downstream/b08-evidence/real-root-observation.json | A | 2226 | 79c31cabac1b2dedda54c78db50c89f7f2e6b7dbcb175ece4f0b662466dd1971 | addition | a0 |
| docs/downstream/b08-evidence/restored-audit.txt | A | 695 | 3122445443057160bb5938d74711942cec408147e3dea9f75e54914510b78636 | addition | a0 |
| docs/downstream/b08-evidence/restored-handoff.txt | A | 1516 | 1c8401e3b969ded979468cb187d5e3de7905e0628e447d789f1560e213e1fba9 | addition | a0 |
| docs/downstream/b08-evidence/restored-stop.txt | A | 615 | 6f84116d2840e67939e5704db7aa27765227dde7501c088965d5976f1ea74cf3 | addition | a0 |
| docs/downstream/b08-evidence/restored-sync.txt | A | 2099 | cb7a93f93f4fe75b26d2de1d0461611229b028a9201d6c04565d61ce3504085c | addition | a0 |
| docs/downstream/b08-evidence/run.mjs.txt | A | 7917 | 0aadb78abd3f776211df6de04d64208757601122c28d344c3b5d8062820aceac | addition | a0 |
| docs/downstream/b08-evidence/source-verify.txt | A | 14066 | 8718e9de6318935df953c7037e1630890293e25d8ec81edb48bcb3fef4447261 | addition | a0 |
| docs/downstream/b09-evidence/attempt-02-execution.json | A | 2928 | 3245923cdf296e4908d64c369d96f0218b110fb4b2b49725d566d8f121e17d89 | addition | a0 |
| docs/downstream/b09-evidence/attempt-02-tests.txt | A | 2046 | 1a181ea6907dbd577b00c641c71c2620a9eba68fbb930a6cfc5960a884014c59 | addition | a0 |
| docs/downstream/b09-evidence/cases.json | A | 5789 | 8258f43c34d2511579e2f30352590a55e7b84135545967d69d4c955fd3a2d3c6 | addition | a0 |
| docs/downstream/b09-evidence/execution.json | A | 2928 | b9878a1253c32b28f7c1fa2880152ed17267e3855056ad1498cf181ef924cd98 | addition | a0 |
| docs/downstream/b09-evidence/tests.txt | A | 1238 | 8b983a3fc83fbadcee0a665e673ddf6f985962c9ca9e6734a4e1380dfc84cc60 | addition | a0 |
| docs/downstream/b10-evidence/build.json | A | 1993 | dc25668077a56be998ee310584d309edd7419fbde222757b1c211dfd40bf3a00 | addition | a1 |
| docs/downstream/b10-evidence/build.txt | A | 2772 | 2cdae3d88663dae2484cd6eabfaaf278c2ed8e2225db1d15e34eedbcdaa524d4 | addition | a1 |
| docs/downstream/b10-evidence/bundle.json | A | 188 | 75fcdb123ae2a290854881848862661319cf29b12ad56b1fbfb5ef0d77702b27 | addition | a1 |
| docs/downstream/b10-evidence/check-final.json | A | 1985 | 5439cad5444af7021b013023971a6f699b4090214f55d19158285e408c175364 | addition | a1 |
| docs/downstream/b10-evidence/check-final.txt | A | 1151 | f086e80100505d02796f720333cb66f5fda264d8fc5d2274cd9e4a3227292ee5 | addition | a1 |
| docs/downstream/b10-evidence/check.json | A | 1985 | 5439cad5444af7021b013023971a6f699b4090214f55d19158285e408c175364 | addition | a1 |
| docs/downstream/b10-evidence/check.txt | A | 1147 | ade9d124c2293a345579fa0610082c07ebc86a86c433e2df49fd2407453e9cc3 | addition | a1 |
| docs/downstream/b10-evidence/config-execution.json | A | 330 | c7236460be39e2d59a46d7d7da3558269cbe21ea9237ecd5e0b1832a2e78d1e0 | addition | a1 |
| docs/downstream/b10-evidence/config-screen.txt | A | 881 | 00225b70e2399543c4147a1af581fee832f8230229b9576bf1c40dbb18a78877 | addition | a1 |
| docs/downstream/b10-evidence/config.ansi.txt | A | 1149 | 32d982a79b3af4063f90cd7148eaf115948731b2337742780c92de8c240c6ce2 | addition | a1 |
| docs/downstream/b10-evidence/config.json | A | 2010 | 14fbd8e22cffcc9c4e75b3d0ded9a255e4181f2479c3c6dac86b3b20b90ea213 | addition | a1 |
| docs/downstream/b10-evidence/config.txt | A | 1123 | 9df218e7211bbdc7ff72f94dc34342614765765cf64781a918bab483bd105f04 | addition | a1 |
| docs/downstream/b10-evidence/diff-guard.json | A | 2033 | c9c8758d49ac9c951dc5f90cfe05d99d6998ad5c1112398f6a2e084dac936bb6 | addition | a1 |
| docs/downstream/b10-evidence/diff-guard.txt | A | 4405 | 24c3a823aa3a2d5db132cd96a5eca8f056e98e418f9b9a5cb921c57dc57affb1 | addition | a1 |
| docs/downstream/b10-evidence/guard.json | A | 2011 | bc83e892822ea03145d9afa9a75c8cc2e09e1b342596ead2d632d8cf58ee6f7b | addition | a1 |
| docs/downstream/b10-evidence/guard.txt | A | 18476 | 775d3da6a64aa10b0ce942f9b0735c52692811d61c30db550b8f6dcca7d26f3a | addition | a1 |
| docs/downstream/b10-evidence/tests-01.json | A | 1992 | da477d5efe2085b19ce4a811f2b4a28d85f8da9c89a187a63752905e39f1f876 | addition | a1 |
| docs/downstream/b10-evidence/tests-01.txt | A | 1454 | b930f9072a059de5233e097eb28b1ad9ebef4b25ed9d2fe4739055d062ed43f2 | addition | a1 |
| docs/downstream/b10-evidence/tests-02.json | A | 1992 | db0049bfc286b4e207bf982199af13acd69c7b656dfde97ecb4905306a355f48 | addition | a1 |
| docs/downstream/b10-evidence/tests-02.txt | A | 693 | b845a918aad684be55483c26df60b53843e48f2190945a6eed2b01f7ae65cf06 | addition | a1 |
| docs/downstream/b10-evidence/tests-final.json | A | 1992 | db0049bfc286b4e207bf982199af13acd69c7b656dfde97ecb4905306a355f48 | addition | a1 |
| docs/downstream/b10-evidence/tests-final.txt | A | 693 | 8f3c7ca409e62cb84a8906cc430e575d41fed55b2b5704bfd48dcae50b70264e | addition | a1 |
| docs/downstream/b10-implementation-report.md | A | 9619 | a5f347dafafb553c3c70cb6f075bcaa533f9c1930f863ccd6fec489ba43497a6 | addition | a1 |
| docs/downstream/baseline-before.json | A | 518 | da7e372a209684bd848a2c767ace9a64bc11c843cb540bdbb285eb972da54dc1 | addition | a0 |
| docs/downstream/baseline-release-check.json | A | 371 | 56924c4199451d0aa403e87e7df29a1134763bca8747ac6279bd552d62bbbc52 | addition | a0 |
| docs/downstream/baseline-release-page-check.json | A | 132 | 58b77c845b3b436b49132820bfa74ec9db25584caab29637d26f919b89245662 | addition | a0 |
| docs/downstream/baseline.md | A | 1050 | c15f15fa9bd705b330d61b5901ad00295b08fd3ecb207ea2b4280718624816bf | addition | a0 |
| docs/downstream/branching.md | A | 2283 | 6495b5c672bdb4060a341e892a07761e2ffcb3b4f24f8b8aa7fee4d60174ca43 | addition | a0 |
| docs/downstream/decisions/B-05.md | A | 13132 | 117e47d99cb8e98ea506bb6b7bcee3f2096e208735e9fcfd36890b51dc446122 | addition | a0 |
| docs/downstream/decisions/B-06.md | A | 13798 | 7c35b78c9faba41ff6f5e77e9c710d2df6348badae1c360e36b2e5f6b8c98982 | addition | a0 |
| docs/downstream/decisions/B-07.md | A | 16710 | 3b1b252d1dadb034dffc3ee699cfb53d8d3b0e39eb45dee73413001c38fc06a2 | addition | a0 |
| docs/downstream/decisions/B-08.md | A | 6618 | 463cd4857d7028f5ac942c0286c42aae8968e9fbf81e1364272ad5b5f5867db7 | addition | a0 |
| docs/downstream/decisions/B-09.md | A | 15187 | 995f12d637307737aed71d53b4ef582968d222eb128b90566c416a8a585af838 | addition | a0 |
| docs/downstream/gap-register-2026-12-02.md | A | 11959 | 5c91d52bde9a3998fa6947fb05d555a57bf072835b3d6e3c4b3ba5d949dcfa5c | addition | a0 |
| docs/downstream/l3-baseline.md | A | 1945 | db5ee8e83076eda400ce7af490e4792f24b4cc1622329d97eb51525d8d08150a | addition | a0 |
| docs/downstream/layers/layer-12-baseline.json | A | 151353 | 5607f6b8f06010148384473e0671cb0954dfee5382ca198224f0f563c53e34cc | addition | a0 |
| docs/downstream/layers/layer-12-evidence.txt | A | 216885 | 4f50a618a9eea93b7de44f7369de0e9b71153aaf1908d67df6ced9b3f55992a9 | addition | a0 |
| docs/downstream/layers/layer-12-integration.md | A | 4474 | 0af53023a060fa7e8e22e4ce28c070593a43efc44036a49cfe93b3a0dad7482a | addition | a0 |
| docs/downstream/ledger-integration-evidence.txt | A | 175633 | a42dd0c8dbccad760d6e2de37adcce28f1212685dadb23d87c180111bf70bf22 | addition | a0 |
| docs/downstream/original-root/.gitignore | A | 803 | 1f0b034860f0bcca75ae7873f6f844a09d5ec55a8b848dd74b3d68f4dcf7ab6f | addition | a0 |
| docs/downstream/original-root/LICENSE | A | 11558 | 1eb85fc97224598dad1852b5d6483bbcf0aa8608790dcc657a5a2a761ae9c8c6 | addition | a0 |
| docs/downstream/patch-ledger.md | A | 100031 | a31ab27ae787981517632da1441bf2e9f88f217e71337266739dca5e4b275945 | addition | a0 |
| docs/downstream/plan-b-status.md | A | 2495 | 331695f3f3a4506daf0bcfab6bf03f0f3119f8f27207a38029949dd7efa42973 | addition | a0 |
| docs/downstream/reviews/B-06-evidence-review.md | A | 13476 | 87a28a3055e5726247b9cb022ba3e50b5a42a473ad7dcaceae40334b1e47a2e9 | addition | a0 |
| docs/downstream/reviews/B-09-dto-review.md | A | 19682 | 218c932b761bdb47f1565268e308d790e3d909445e91c86712d839905b6f0cd4 | addition | a0 |
| docs/plan-b-baseline.md | A | 5093 | 6ed897cf51188afc490d3222fcc8169bfbc5e0861abd1ac90b3fb5e7200511bd | exception | a0 |
| docs/plan-b-build-log.md | A | 8068 | 7c7e476d32f651cac19fa98195dd408f26a1eafaac56cb1659fd43e8a6e28a91 | exception | a0 |
| docs/plan-b-gap-register.md | A | 20632 | d4c0e2004451e124763ae62f9580a1e04b14466d85c2b26e00366729ab7a3fe3 | exception | a0 |
| docs/plan-b-tickets-digest.md | A | 67774 | feaf1afd4ab45f86e7f5f3940dfb4b2301319cdba65a16c626ce8887cf63eaa2 | exception | a0 |
| docs/plan-b-tickets.md | A | 77762 | 6cf1cd0409eb76981bf4a8a2258f7ca312a4a77a64060de51b6fb009ebea0a1f | exception | a0 |
| package.json | M | 5427 | 0bc06841cfd3c37a57844d79f6c868d990dacbb5856a5a2528455c91a0dca194 | small | a0 |
| packages/coding-agent/src/extensions/harness/downstream/index.ts | A | 584 | 1db1669944fe6aeb94c4b932e7b0633fc2834c8e5255754c18a4509e2be5e7e1 | addition | a1 |
| packages/coding-agent/src/extensions/harness/downstream/package.json | A | 224 | 0f01977f5db878bcac910d885bd7e188ee46b1114e4a1cad9ad5c5225ea9005a | addition | a1 |
| packages/coding-agent/src/extensions/harness/index.ts | A | 116 | 4c2d33b39dd9d921d4f52d6c9f74999305389c616acd0f9285a0fbbdf391a50b | addition | a1 |
| packages/coding-agent/src/extensions/index.ts | M | 938 | f25f770cef91c64635beea8eb143de3ff65aaed3887fd22f4ea8ef4c409534d1 | small | a1 |
| packages/coding-agent/test/harness-extension.test.ts | A | 3476 | fae4f5dbf87b9222b19ae44dbbe765087afed68e206b07cd8dcf2cc3b430c597 | unknown | b |
| poc/b05-extension-events/events.test.ts | A | 20264 | 82e78c45d3e4ee94b40ca0109147f22e4e676cac8983f4faa97363198229a9db | addition | a0 |
| poc/b05-extension-events/faults.ts | A | 1787 | bcee9fd925dd0a0d77a56c982e0348f7c1d6caff58990454813ddbd4d9140193 | addition | a0 |
| poc/b05-extension-events/harness-extension.ts | A | 9440 | 7d7967e79cc8e303d8fbf92ef5d4a9ee214398e2c1eada0378291d988fbfd88f | addition | a0 |
| poc/b05-extension-events/run.mjs | A | 3794 | 8a9cfa93e0ca7c98c17b6573602c7efd8fd4e0f2039d6bf6c08d488336e6d61e | addition | a0 |
| poc/b05-extension-events/trace.ts | A | 2758 | a64928f63aa71d1ac6f60480efd5dacfe030c77eec8fe5b6a028de9583b4a384 | addition | a0 |
| poc/b06-tui-widgets/package-lock.json | A | 1287 | d3a7ae808498729b785c270fdbc6c3422ed5f02a508a38dedcaac2262168edce | addition | a0 |
| poc/b06-tui-widgets/package.json | A | 153 | c0060c824ad1917096046c28c1bc0a512ca5e5c42bdd1e55c20c57d9367db909 | addition | a0 |
| poc/b06-tui-widgets/pty-extension.ts | A | 1170 | 4c50d5c3e07f235b59628a1eb921543dc7c622a7c65a6ef052901c0c87aa15b6 | addition | a0 |
| poc/b06-tui-widgets/real-pty.mjs | A | 6126 | 9f5b81d2d328461ff0fa7da8acf1bccf094ca4c43abc365f59339cefed42b428 | addition | a0 |
| poc/b06-tui-widgets/run.mjs | A | 3017 | 3ff9a984a0896bdffa2daf056a5bd0e11aa892ea109225a398ed455a54233ea0 | addition | a0 |
| poc/b06-tui-widgets/verify-real-pty.mjs | A | 2995 | 321e9366794d262671cdd8f9dbac39c7fabd710c50afc7f4257e7ed0644ec612 | addition | a0 |
| poc/b06-tui-widgets/widget.test.ts | A | 7850 | 6a01f07eb45c021dae50463a08d496b66f05fea15fc93a53fa963624980054c1 | addition | a0 |
| poc/b06-tui-widgets/widget.ts | A | 3433 | 395ecdbb8fd76c28c1aa48fd4e564276b8f456972531603192dd9aa3862bbdb2 | addition | a0 |
| poc/b09-model-auth/run.mjs | A | 3463 | d3893f848f451560a8c00034599652c964acb3e1b104b162b0b8d6ebab674da2 | addition | a0 |
| poc/b09-model-auth/snapshot.test.ts | A | 10020 | 8a5dd1c1e1eaf56cda2e3e22e8333e631c58e5c81bd47ac8c297039a51fe7b67 | addition | a0 |
| scripts/build-coding-agent-bundle.mjs | M | 10227 | 84892f92b8d7d2663e64f1718b85d70ff7b44e6696b8e0c1a26a12e2badbf713 | small | a1 |
| scripts/downstream/b10-config.mjs | A | 3325 | fe37b64f9bda0b591bf369f695e3da6484d6fc7017bf702dc4ffe00dc0348cdc | addition | a1 |
| scripts/downstream/b10-run.mjs | A | 2165 | 498e187a4fc6730c1fbe7fa02efdd15536872ed2bf48289c9f09fc9938d05e61 | addition | a1 |
| scripts/downstream/build.mjs | A | 943 | 4b610e629adbd90d6792f836c553fe292c65e8aa6daec541a581b4245a6de5d7 | addition | a0 |
| scripts/downstream/diff-guard.mjs | A | 115 | a6b75df1192bc6fc5f60d5fd26dfef01ae257f3394873cead832cb619267b136 | addition | a0 |
| scripts/downstream/hydrate-catalog.mjs | A | 1344 | 9c882f8e12dd0cce4a47d2690dbe9dfa31dcc36185a35e7ce0ca4bc1df9d016b | addition | a0 |
| scripts/downstream/smoke.mjs | A | 2549 | bf6e199f5bee7d0896101726675545b13dcb519f2f0b6b87a77c6f2829e6d566 | addition | a0 |
| scripts/downstream/verify-patch-ledger.mjs | A | 11417 | 856f7347047267926d0f158196d16d8188800d8581aa31c87989c4b0b05d0bda | addition | a0 |
| scripts/downstream/verify-patch-ledger.test.mjs | A | 7492 | 19183c7b37d7fd5484a6cff32a51661adcd5486831cbbbf037258c1570cda780 | addition | a0 |
| tools/l3/environment.mjs | A | 2064 | 112a99642bddca75dc865f5f11f93a0a79d8bad075e7110ca2422ce59db727e9 | exception | a0 |
| tools/l3/environment.test.mjs | A | 1908 | d6cc40a781949168452469bb45afd44d08aafb9f9e0b04b270f03ccd96177d9e | exception | a0 |
| tools/l3/health.test.mjs | A | 4507 | ee71ce97b33a1c4a3d1c3cc0e67485235d78d22a838c054088ea6d6d2ccc05f9 | exception | a0 |
| tools/l3/manage.mjs | A | 4887 | 76f65eed129409fa5822af8121b0d3e4245061e24f46bfd2ba068c210770373a | exception | a0 |

## 收尾追加澄清（不改历史正文）

原264路径的守恒证据是前后完整文件长度与SHA-256一致，并非保存了开工前原始Buffer后直接memcmp；正文“更强的全长逐字节一致”应严格按此密码学证据边界理解，未执行不存在的历史字节副本比较。本次唯一追加是本节；其追加前52570字节与追加后同长前缀实际Buffer.equals核验，结果见final-integrity.json。没有追加任何历史台账或被审文件。

报告生成器首次因JSON提案插入标记错误退出1，未写出报告；后运行 node docs/downstream/b10-evidence/review/report-retry.mjs（内部执行新副本report-v2.mjs）退出0，保留原生成器。此失败不涉及产品验证。
