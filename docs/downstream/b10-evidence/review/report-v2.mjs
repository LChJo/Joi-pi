// Produce the independent review from measured records, without changing reviewed artifacts.
import {readFileSync,writeFileSync} from 'node:fs';
const d='docs/downstream/b10-evidence/review/';const j=p=>JSON.parse(readFileSync(d+p,'utf8'));
const rows=j('inventory-original.json'), frozen=j('frozen-final.json'), a=j('analysis.json');
const text=`# B-10 独立实施复核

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
${frozen.map(f=>`| ${f.path} | ${f.bytes} | ${f.sha256} | PASS |`).join('\n')}

## guard 精确归因与全路径库存

原始输入库存为264路径：addition 250、small 4、exception 9、forbidden 0、unknown 1。ledger233，未登记31。分类直接以 vm 执行已读 guard 的 classify 函数，非凭主观归类；固定映射由各原JSON绑定供给。全部 literal path、类型、SHA-256、字节数、登记状态和修法见附表；机器版 inventory-original.json / inventory-original.tsv。

(a0) 已登记233条：保留既有登记/固定绑定；(a1) 未登记且策略允许30条：精确 ledger 登记可消除库存错误；(b) unknown 1条：追加 ledger 无法消除独立路径错误。

源码位置 scripts/downstream/verify-patch-ledger.mjs:145–155：forbidden 优先，九保护项 exception，v1/v2精确清单优先；153行只允许新 scripts/downstream、docs/downstream、src/extensions/harness 路径；154行限定 small 修改接缝；155行 return unknown。测试路径既不在上述新增目录，也不在两个精确PoC集合。115行无条件拒绝 unknown，117行另报未登记，两项独立；jsonBlock:139–143 要求恰一块JSON；ledger绝不是授权来源。diff-guard.mjs只是导入单一 verifier。

具体输出：guard.txt:1143 为 FAIL unknown path: packages/coding-agent/test/harness-extension.test.ts; stop and obtain independent scope approval, ledger cannot authorize it；1144为同一路径 Unregistered change。697–698为注册文件/bundle脚本未登记；1140–1146为三下游文件、测试及两个辅助脚本。diff-guard.txt:1143重复同一unknown拒绝。

复跑计数682、684包含我方隔离 npm 缓存/日志及取证文件（非产品新增功能），不能与作者较早计数直接相减推导篡改。所有这些路径仍需按现行规则登记；不豁免复核产物。final-inventory.tsv 在收尾时列出其全部 literal paths/bytes/hash/category；该时点库存不包含随后写出的该清单自身和 final-integrity.json，避免自哈希悖论；两文件属于同一允许新增证据目录，未注册，不声称最终 guard 已通过。

### v3 提案（只提案，不修改）

建议版本化记录路径 docs/downstream/b03-harness-test-exception-v3.md；仅以下一个A类常规文件绑定，拒绝glob/目录前缀/自动接纳ledger新键：

\
\
\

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
${rows.map(r=>`| ${r.path} | ${r.type} | ${r.bytes} | ${r.sha256} | ${r.category} | ${r.resolution.split(':')[0]} |`).join('\n')}
`;
const proposal=JSON.stringify({'packages/coding-agent/test/harness-extension.test.ts':{sha256:'fae4f5dbf87b9222b19ae44dbbe765087afed68e206b07cd8dcf2cc3b430c597',bytes:3476,ticket:'B-10',type:'A'}},null,2);
const marker='\n\n\n\nauthorization';
let final=text.replace('authorization 应','```json\n'+proposal+'\n```\n\nauthorization 应');
if(!final.includes('```json'))throw Error('Proposal marker absent');
writeFileSync('docs/downstream/reviews/B-10-implementation-review.md',final,{flag:'wx'});
console.log('report written',Buffer.byteLength(final));
