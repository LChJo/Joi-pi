# B-13 独立复核

2026-12-03；生产根 `I:/AI/Joi-pi`；Windows win32 / Node v24.22.3。规格：冻结 `docs/plan-b-tickets.md:494–505`。独立复跑，不采信实施报告的通过自述。

## 结论：REVISE

票面功能强制项未满足数 **0**；但治理强制要求存在实际冲突，不能全票 ACCEPT：

| 阻断 | 判定与实测 | 违反要求 | 最小处置；能否只改被审报告修掉 |
|---|---|---|---|
| G1 既有授权字节漂移 | FAIL：Harness 装配测试实际3426 bytes，授权3476，相差−50；SHA不同 | REQ-CON-B10-V3-EXCEPTION 固定字节且fail-closed | owner 决定是否对当前确切字节另行授权；保留v3原绑定与历史身份，不能直接刷新v3冒充原批准。不允许本复核修测试；不能报告内单点修复 |
| G2 新测试越出独立路径策略 | FAIL：unknown=1，harness-ask-user.test.ts，6492 bytes | 独立路径授权、ledger不得自授权；本任务guard要求 | 建议下列两路径版本化精确决策包，先批准后有界实施；不能只登记；不能报告内单点修复 |
| G3 库存欠登记及旧指纹冲突 | FAIL：落盘前406/385，21条未登记；PATCH-352记6196 bytes，实际7329 | 双向精确库存与证据一致性；REQ-CON-PLANB-VERIFY | 后续授权治理Work登记精确路径，处理既有条目的B-13指纹沿革；本报告增加一条待登记；不能报告内单点修复 |

这不是产品功能失败，也不把工作流两次 FAILED 改为通过。没有签署放行、代替owner裁决或宣布任何票开工。

## 1. 票面逐条核对

简称 A=`packages/coding-agent/src/extensions/harness/downstream/ask-user.ts`，I=同目录`index.ts`，T=`packages/coding-agent/test/harness-ask-user.test.ts`，C=同测试目录`harness-extension.test.ts`。已全文读A/I/T/C及binding.ts，未见生产侧stub、空实现或用测试替换生产实现。faux仅驱动宿主模型，UI回调是自动化替身；真实AgentSession、loader、tool dispatch及L3副本实际运行。

| 票面条件 | 判定 | 自己测得数值及定位 |
|---|---|---|
| B-10前置、下游接缝与工具名 | PASS／满足 | 联合18/18中装配契约4/4；C的default、-builtin:harness、+builtin:harness和真实事件顺序；工具名精确harness_ask_user |
| 注册并包装confirm/select/input、结构化选择 | PASS／满足 | I registerTool与execute调用A；`normal confirm/select/input return structured explicit answers`覆盖3种原生调用，answered/answer字段精确断言 |
| 取消进入等待/失败、绝不默认同意 | PASS／满足 | `cancelled or declined dialogs never contain an answer`覆盖3类对话，waiting且无answer；I对waiting结果enqueue迁移；binding.ts所有活跃态允许waiting |
| 超时与迟到答复不授权 | PASS／满足 | `timeout aborts the dialog and a late yes cannot replace waiting`通过；测试timeoutMs=5；默认60000、schema上限300000；A Promise.race、finally清timer和监听器 |
| 无UI与print/json明确错误 | PASS／满足 | `no UI, print/json and RPC explicitly require user confirmation without opening dialogs`及真实print分派通过；A要求hasUI且mode=tui，否则waiting/ui_unavailable，含“需要用户确认”；JSON复用print模式，不宣称独立JSON子进程测试 |
| rpc桥接或明确降级 | PASS／满足 | 选择明确降级，不实现桥接；`registered tool explicitly degrades in rpc mode`通过，RPC即使有UI也不调用对话 |
| 正常/取消/超时/无UI四路径断言 | PASS／满足 | B-13独跑9/9、联合18/18，fail/skip/cancelled均0 |
| 取消不视为执行授权 | PASS／满足 | `answer=false never bypasses execution gate`及answer=true两个真实分派测试均通过；目标write文件不存在，返回Harness execution blocked；I仅豁免问询本身，不提升binding/read阶段 |
| 产出问询工具及语义测试 | PASS／满足 | A 3446 bytes、T 6492 bytes，正式树非空；未要求新配置或固定报告名 |
| 可构建、完整check及版本启动 | PASS／满足 | build/check/两种version均exit0，version均1.7.0，check2724 files无修复 |

补充：confirm false把拒绝和取消保守合并；input空字符串仍为答复，不自动等于同意。预先abort、活动abort、UI抛错、select缺options均在9项内被断言不授权。answered只是数据，未连接任何权限提升。没有执行新场景或改oracle。自动测试不是人工Esc键、真实provider或跨会话复杂交互证据。

## 2. 本轮实际命令与输出

以下cwd均为生产根。完整build/check stdout在本次工具执行记录，未覆盖作者日志。退出码由工具或spawnSync.status独立取得。没有运行npm test、联网build、门禁变异、封存或冻结窗口。

```sh
node --import ./packages/coding-agent/src/experimental/source-resolver.ts --test packages/coding-agent/test/harness-ask-user.test.ts
node --import ./packages/coding-agent/src/experimental/source-resolver.ts --test packages/coding-agent/test/harness-ask-user.test.ts packages/coding-agent/test/harness-extension.test.ts packages/coding-agent/src/extensions/harness/downstream/binding.test.mjs
node scripts/biome-check.mjs
npm run build:offline
npm run check
node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain
npm run check:patch-ledger -- --explain
node packages/coding-agent/dist/cli.js --version
node packages/coding-agent/dist/bundle/cli.js --version
```

| 命令 | exit | 关键原始输出 |
|---|---:|---|
| B-13独跑 | 0 | tests 9 / pass 9 / fail 0 / cancelled 0 / skipped 0；duration_ms 1356.8387 |
| 三文件联合 | 0 | tests 18 / pass 18 / fail 0 / cancelled 0 / skipped 0；duration_ms 21565.6325；B-13 9＋B-10 4＋B-12 5，不把18当额外回归数 |
| 无写入预检查 | 0 | Checked 2724 files in 16s. No fixes applied. |
| build:offline | 0 | Pinned @earendil-works/pi-ai@1.7.0 catalog SHA-256 verified: 85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21；Generated model data is valid.；11 workspace；Harness inlined: packages\coding-agent\dist\bundle\chunks\chunk-4Q6IMMHH.js；89 files, 9.7 MiB |
| 完整check | 0 | Checked 2724 files in 20s. No fixes applied.；pinned-deps、runtime-deps、ts-imports、entry-graphs、install-lock、两个tsc --noEmit、browser-smoke全链执行 |
| diff guard | 1 | CHANGES 406 LEDGER 385；addition392/small4/exception9/forbidden0/unknown1；九保护、PoC10、PTY5 checked |
| ledger guard | 1 | 同上，失败项同第4节；不是两个不同谓词 |
| unbundled版本 | 0 | stdout 1.7.0，stderr空 |
| bundle包装版本 | 0 | stdout 1.7.0，stderr空 |

版本入口重复用spawnSync分别记录为0/0，未用分号命令的最终退出码冒充两者分别成功。这里的bundle是当前包装构建入口，不是新发行安装；本轮没有重装旧B-02安装树。tools/l3实际只有environment.mjs、environment.test.mjs、health.test.mjs、manage.mjs，并无双guard；实际入口来自根package.json与scripts/downstream/diff-guard.mjs，后者只import同一verify脚本。

完整check原脚本自带--write，先跑无写入格式检查成功才执行，最终No fixes applied；未放宽或替换任何阶段。guard以单行node -e调用spawnSync，npm在Windows使用shell:true，包装器自身输出DEP0190弃用警告；项目check没有该警告。一个辅助哈希命令首次因双引号内Markdown反引号被bash替换而exit1（SyntaxError: Unexpected end of input），改成单引号node -e后exit0；首次不计为验证成功。其余辅助命令为readFileSync/createHash、JSON解析、readdirSync与git rev-parse HEAD；没有写辅助脚本。

## 3. Git、范围与冻结文件

status显示累计脏树：tracked M为package.json、packages/coding-agent/src/extensions/index.ts、scripts/build-coding-agent-bundle.mjs；另有CI/docs/harness/tests/poc/scripts/downstream/tools新增路径。diff逐项为既有离线脚本、ledger/test:harness入口、Harness注册及bundle内联检查，不能把这些累计改动归给B-13。staged diff为空。

相对B-12交付，B-13核心为新增A/T、变更I/C及实施报告；恢复证据另18文件。本轮重新测得其全部23路径字节。相对官方基线，这些下游文件都是A，不能把相对B-12的修改误报为官方tracked M。当前I的PATCH-352仍归B-10，6196 bytes/旧SHA，实际7329；普通ledger指纹不是guard通用强校验，未报错不代表一致。

HEAD开工与命令后均`fb0fe823539f6d04850f6e34748c01f01f212e1f`，与固定baseline相同。Git index SHA-256前后均`d91e3a9729a6eda2fe1722eb3d261bf0463a3ac1ae5969191ed187fbe108d4f4`；未commit/push。本地核对不能证明其他会话或远端从未操作。

九文件同时对guard固定常量及恢复before记录复算，**9/9 PASS**：

| 精确路径 | bytes | SHA-256 |
|---|---:|---|
| docs/plan-b-baseline.md | 5093 | 6ed897cf51188afc490d3222fcc8169bfbc5e0861abd1ac90b3fb5e7200511bd |
| docs/plan-b-build-log.md | 8068 | 7c7e476d32f651cac19fa98195dd408f26a1eafaac56cb1659fd43e8a6e28a91 |
| docs/plan-b-gap-register.md | 20632 | d4c0e2004451e124763ae62f9580a1e04b14466d85c2b26e00366729ab7a3fe3 |
| docs/plan-b-tickets.md | 77762 | 6cf1cd0409eb76981bf4a8a2258f7ca312a4a77a64060de51b6fb009ebea0a1f |
| docs/plan-b-tickets-digest.md | 67774 | feaf1afd4ab45f86e7f5f3940dfb4b2301319cdba65a16c626ce8887cf63eaa2 |
| tools/l3/environment.mjs | 2064 | 112a99642bddca75dc865f5f11f93a0a79d8bad075e7110ca2422ce59db727e9 |
| tools/l3/environment.test.mjs | 1908 | d6cc40a781949168452469bb45afd44d08aafb9f9e0b04b270f03ccd96177d9e |
| tools/l3/health.test.mjs | 4507 | ee71ce97b33a1c4a3d1c3cc0e67485235d78d22a838c054088ea6d6d2ccc05f9 |
| tools/l3/manage.mjs | 4887 | 76f65eed129409fa5822af8121b0d3e4245061e24f46bfd2ba068c210770373a |

恢复before的20文件命令前后均20/20匹配，包含源码测试、guard、package/lock、ledger及状态板。ledger 194228 bytes / e4edcb5d6f128a1818a81b342d7743bb03de39da16718146d9b36a331eacf46a；状态板7330 bytes / 24f6c0bfa78c81fb72810cbab605382735f413f9e149f9b623ddd9099f2c12d5。

## 4. guard归因与逐文件指纹

落盘前两入口各23条FAIL：21条Unregistered、1条unknown、1条Harness byte hash mismatch；unknown与未登记可以重叠，不能相加当独立路径数。forbidden=0。报告落盘新增自身一条待登记，不自行登记。

下表S=`packages/coding-agent/src/extensions/harness/downstream/`，T=`packages/coding-agent/test/`，D=`docs/downstream/`，E=`docs/downstream/b13-recovery-evidence/`。表中前缀仅用于展示精确路径，不是授权目录前缀。除I、C外21项均ledger无条目；其中新问询测试还为unknown，其余20项匹配addition但欠登记。

| 路径 | bytes | 本人SHA-256 | 对照 |
|---|---:|---|---|
| S/ask-user.ts | 3446 | 6000b455dec2b24786ca0af7578236994183201888582d59489073d4c353aea8 | 未登记 |
| S/index.ts | 7329 | 4dee137f67eecb67d992c4400ed3cd7f81cc0b54e19d0d05337952cd178ef7c8 | PATCH-352旧6196/cd04d7b1133769c7f96dae28c4f373cc4bcb774e954ad50044b91f864c704aea；FAIL指纹一致性 |
| T/harness-ask-user.test.ts | 6492 | aa801abe16eb6b501c259dda3af744a720560fd0442d5585613dfa8d0f2f8fee | unknown且未登记 |
| T/harness-extension.test.ts | 3426 | 9bf25a1cbc8fcba8a9d2732c3457f1fb3ed577ef6ce896f37ee61fb48882eec0 | PATCH-359/v3期望3476/fae4f5dbf87b9222b19ae44dbbe765087afed68e206b07cd8dcf2cc3b430c597；FAIL |
| D/b13-implementation-report.md | 16883 | d3d44fd431056b901212b2fb8254131940c88705dfc1f722486901c3028b1acb | 未登记 |
| E/after.json | 3896 | 8a0acec5c613f959dbf0d7b4b5aabeb050da0a3a71c91e1a5456036f4f9d8b6a | 未登记 |
| E/before.json | 4322 | ba681a6fa5d7be6141abac1036ec9a7ce124ead560f819f43b0c26fd602014b9 | 未登记 |
| E/build.json | 81 | a6504ad34c157d3b1b8dd1df36f416127eff3ea87ae2d57ffc7c7e3e2028e55a | 未登记 |
| E/build.txt | 2691 | eaa16b4505abfa8c16b2c4e63ba34b1bc5b56ffafe29a161aaceb406720280d8 | 未登记 |
| E/bundle-smoke.json | 146 | a17c2eeced3d640553407f10579c02f8021b0e139f88ec59f22d6c52c7ccf917 | 未登记 |
| E/bundle-smoke.txt | 100 | 0f88ca1172651ed61c2d9de1855c3386deb5dd805b51d33d0cc22eef06332c34 | 未登记 |
| E/check.json | 73 | 716d4195164b8de4198a56d551512c5334b346b9879c0b9f8041623b111fdd22 | 未登记 |
| E/check.txt | 1070 | d56eddaaa6050b51fe4b351049427688c2e88c67b5db703350a3a4a17e152d9b | 未登记 |
| E/guard.json | 176 | 59faf271003cd93e7cd3feefbd16f2a6ab2ca70173acb113dbda3c246e15fd85 | 未登记 |
| E/guard.txt | 29016 | faa74152b3b64cbd80989746b5d215175fc4adf193f5866843d8c10443a3a43c | 未登记 |
| E/ledger.json | 113 | 92487a645c8f91424496cae9a0f594786412ccc323f07b0e8fd9b0f57e59da97 | 未登记 |
| E/ledger.txt | 29080 | c2c0ab68a7cddbf0ea6a3b42be5aaffb8242c4ab20dadde0bbd0017e5de72545 | 未登记 |
| E/precheck.json | 112 | 88181f4dcd9166130591b4a5010882c1a283ebd1aa664da984c027a0aecc4d4e | 未登记 |
| E/precheck.txt | 112 | d641f0928b022a042df86aeb91cfa72366f3eef065878abfeee9ca2b9498853d | 未登记 |
| E/smoke.json | 139 | 5c510e1d018b156cdfd0adb85573495d2c987ccc7eb2d8ed106bffea1301760c | 未登记 |
| E/smoke.txt | 93 | ebdd401b350768f6b93e195c2841c4839cfd092ca6a83fa4a5553b71dcdf6101 | 未登记 |
| E/tests.json | 377 | 80fa64de294265f892e339ea186ec7301212fdb95536beda619689521b289492 | 未登记 |
| E/tests.txt | 1930 | aaeb6a880a83d267f28c0cc5f8fecbf79dc09b3c25da1d3932f03b457d583dcb | 未登记 |

这18份证据均非空，不把它们的旧exit当本轮命令输出。普通ledger JSON可解析且385条，guard自身输出而非UNPARSEABLE；本报告未自设JSON清单解析门槛，不强行将授权冲突改称解析错误。

## 5. 精确例外决策包（仅建议，未批准、未实施）

建议最小集合 **2** 路径；票号均B-13，type均A（相对官方基线）。第一项新增独立策略接纳，第二项须明确是对B-13增量的新版授权，不覆盖/伪造B-10原3476字节批准。若owner不批准，保持guard拒绝，不由本复核回退测试或减少断言。

| 精确相对路径 | SHA-256 | bytes | ticket | type |
|---|---|---:|---|---|
| packages/coding-agent/test/harness-ask-user.test.ts | aa801abe16eb6b501c259dda3af744a720560fd0442d5585613dfa8d0f2f8fee | 6492 | B-13 | A |
| packages/coding-agent/test/harness-extension.test.ts | 9bf25a1cbc8fcba8a9d2732c3457f1fb3ed577ef6ce896f37ee61fb48882eec0 | 3426 | B-13 | A |

理由：新语义测试在现行白名单外；装配测试的工具库存断言已从骨架变为问询工具，但现v3绑定不能随意变更。A/I/报告/证据已有addition谓词，不需要额外例外；只需经授权治理精确登记并保留指纹沿革。禁止glob、目录前缀、ledger自授权；清单必须精确键集、四元元数据、普通文件、type=A、SHA与字节均固定，缺失/畸形/增键/越界/类型或字节变化fail-closed。v1/v2、九冻结文件、禁改优先级、v3历史绑定和已有判定不得弱化。不得只在可编辑清单/ledger加键使之自动授权。本轮负例执行0，不声称新的授权机制已验证。

## 6. verification_artifact_missing对账

| 项 | 判定 | 实测证据 |
|---|---|---|
| 当前正式交付存在 | PASS | A/I/T/C/实施报告共5路径非空，恢复目录18/18非空；精确字节见表 |
| 两次FAILED身份 | PASS（核对身份，不代表任务成功） | work_read_result分别读取action_df73b5e1-421d-4fa7-836d-1c4ae085766c与action_2105c7b7-83e2-4758-9ac7-cd7b722a1d82，verification.status=FAILED，reasonCode=verification_artifact_missing |
| 可访问运行目录 | PASS（仅存在性扫描） | 根.joi/runs/tmp/sandbox均absent；.scratch空；.artifacts有b13-recovery.mjs、b13-report-before.md、b13-protected-before.json、b13-final-guard-console.txt、b13-final-ledger-console.txt；只列名不执行旧执行器 |
| 历史harness具体缺失清单、校验根、采集时点及规则 | UNPARSEABLE／无法验证 | 可用result仅给reasonCode，具体缺失路径0条公开；本地未找到可定位这两次内部校验的manifest，不具备重放输入 |

当前存在不能反证当时存在；不能证明“只是采集侧误判”，也不能把guard失败认定为该reasonCode根因。剩余最小资源为工作流维护者提供两次校验的必需artifact列表、实际根、采集/校验时点和失败明细（不含敏感内容）。这不是功能新增条件，不凭猜测消耗补充轮。

## 7. 历史判词与边界

只读扫描docs中md/txt/json，以`PARTIAL|DEFERRED|UNVERIFIED-ENV|NOT-CLOSED|未放行|通过数|\d+\s*/\s*\d+`匹配，报告创建前45文件/257行；该计数只是检索口径，不等同已读所有历史命令。另逐条重读旧expanded快照的753条原文，750条仍逐字存在，3条不再是独立原行：PATCH-208/PATCH-233因ledger追加字段及后续条目而改变行表示；状态板长段从“B-10–B-38尚未实施”改为引用B-10历史与B-11/B-12现状。其delivered-not-DONE及不签署等限制仍保留；本轮ledger/状态板哈希与开工一致。旧复核Markdown表的简单正则只匹配5条docs指纹且5/5一致，不谎称复算了旧报告的全部229条。

继续报告已有实质升格差异：状态板B-02/B-07/B-08 DONE与旧报告“不代表DONE”不同，前序独立复核已指出，本次不追认；B-06旧no-go与后续有约束go、B-10旧REVISE与新限定ACCEPT/DONE保留各自时点；B-11/B-12 DONE是治理口径非owner签署。状态板仍写B-13–B-38未开工，与现存B-13实施交付不同步，本次不擅改。旧通过数不替换为本轮数，18包含9不额外加算。**未升格任何历史判词**；B-13两次FAILED身份不变。

本轮唯一主动新建文件为`docs/downstream/reviews/B-13-review.md`；未编辑源码、测试、package、lock、guard、ledger、状态板、冻结票面及历史报告。无台账追加，因此追加前前缀证明不适用，未重写历史行。授权的构建/测试会生成忽略的dist/catalog/隔离夹具，不能声称磁盘零写入；未主动创建其他文件或辅助脚本。未联网、未处理任何本地凭据、未commit/push。HEAD/index核对如第3节。

**跨平台待补**；真实LLM、人工TUI、RPC子进程端到端、当前新发行pack/install均未验证，不声称项目已真实完整可安装运行。最小资源分别为Linux/macOS runner、合规provider通道、交互终端，以及另行授权的发行安装任务；这些不是B-13四路径功能的新阻断。REVISE剩余阻断G1–G3均不能只改被审文档自愈，须owner授权及后续治理Work，不在本轮实施。

## 8. 落盘后实测补记

分别以spawnSync运行`node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain`及`node scripts/downstream/verify-patch-ledger.mjs --base baseline/v1.7.0 --explain`，均exit **1**；CHANGES **407** / LEDGER **385**；addition393/small4/exception9/forbidden0/unknown1。各24条FAIL，包括22条未登记（原21条加本报告）、1条unknown、1条旧字节不匹配，无其他FAIL。落盘后20/20保护指纹、HEAD及index仍相同；git status仍为同类既有脏树。

全文重读本报告，并用程序将表内32项路径/bytes/SHA-256逐一与磁盘重算比对，32/32一致，TABLE_FAIL=0。此补记以纯追加方式写入；追加前报告18633 bytes，SHA-256 `6515d94ff5dfb8e628075b38296562e0a96b6e6514aeece5a5579ee084514a0f`；追加后以前18633 bytes重算相同哈希证明前缀逐字节未改（后续命令核对）。本报告自身哈希不作有限自引用授权。结论仍REVISE，不升格历史或当前门禁失败。
