# B-13 最终治理收口报告

日期：2026-12-03；生产根 `I:/AI/Joi-pi`，Windows / Node v24.22.3。范围仅 B-13 增量治理，不重放整票、不实施 B-14+。状态 **IN_REVIEW**，独立收口复核后方可按任务治理口径登记 DONE；本报告不构成 owner 票级签署、M2 放行或全项目验收。

## 1. 本次授权与历史判词对账

本次 owner 明确原话：

> 批准上述 B-13 v4 双路径版本化精确例外，按现有约束完成 B-13 收口，并继续执行 Plan B 剩余全部票据。

依据 REQ-CON-B13-V4-EXCEPTION（requirementsRevision=10），仅允许以下两条字面绑定，均相对官方基线为 B-13 / A：

| 路径 | bytes | SHA-256 |
|---|---:|---|
| packages/coding-agent/test/harness-ask-user.test.ts | 6492 | aa801abe16eb6b501c259dda3af744a720560fd0442d5585613dfa8d0f2f8fee |
| packages/coding-agent/test/harness-extension.test.ts | 3426 | 9bf25a1cbc8fcba8a9d2732c3457f1fb3ed577ef6ce896f37ee61fb48882eec0 |

无 glob、目录前缀或 ledger 自授权。未修改现有策略；v1/v2/v3、禁改优先、九冻结文件与 fail-closed 判定保留。旧 B-10 v3 3476B 绑定仍是历史批准。现行 v4 文档修正授权来源，不倒签。PATCH-352 属既有 addition 谓词，不是本次新例外。

| 本次治理项 | 前次独立复核 `.artifacts/b13-review-2/review.md` | 本次对账与处置 |
|---|---|---|
| G1 | F1：OWNER_GATE_REQUIRED | 本次明确授权与实际两文件及 guard 常量一致；更新 v4 记录和对应 ledger 授权引用，范围不扩大 |
| G2 | F2：非整文件纯追加 | REQ-CON-B13-STRUCTURAL-REG 已接受该次结构性登记；旧385条内容可重建，不重新登记、不冒称字节前缀相同 |
| G3 | F3：该复核因夹具及写入边界未复跑 | 已有随后真实固定 L3 夹具补跑 18/18、exit 0；负责人已核对，沿用有效动态证据，不将旧复核执行0项改为通过 |

`docs/downstream/reviews/B-13-review.md` 的原 G1（旧 v3 字节）、G2（新测试 unknown）、G3（欠登记和两处指纹）分别由本次授权、既有 v4 策略及结构性登记/版本沿革处理。原 REVISE、原 guard exit 1 和两次 FAILED（verification_artifact_missing）均保留；没有缺失路径清单，不能倒推旧失败根因。既有 B-02/B-07/B-08 状态板 DONE 与历史“不代表 DONE”差异亦不追认。

## 2. 开工核验与 24 路径比对

实际执行 `node .artifacts/b13-closure/audit.mjs before`，退出 0。逐文件 SHA-256、字节数及期待值记录于 `.artifacts/b13-closure/before.json` 的 `checks` 数组；参考 `.artifacts/b13-review-2/measurements.json`（与 owner 决策包 24 项一致）。此外前次复核库存全部 408 个文件内容 SHA-256 与现存字节一致。九冻结文件与记录、独立 guard 固定常量一致。

下表缩写仅便于展示，实际核验使用完整路径：D=`docs/downstream/`，S=`packages/coding-agent/src/extensions/harness/downstream/`，T=`packages/coding-agent/test/`，E=`docs/downstream/b13-recovery-evidence/`。

| 路径 | bytes | 开工 SHA-256/bytes |
|---|---:|---|
| D/b13-implementation-report.md | 16883 | PASS |
| D/reviews/B-13-review.md | 19640 | PASS |
| S/ask-user.ts | 3446 | PASS |
| T/harness-ask-user.test.ts | 6492 | PASS |
| T/harness-extension.test.ts | 3426 | PASS |
| S/index.ts | 7329 | PASS |
| E/after.json | 3896 | PASS |
| E/before.json | 4322 | PASS |
| E/build.json | 81 | PASS |
| E/build.txt | 2691 | PASS |
| E/bundle-smoke.json | 146 | PASS |
| E/bundle-smoke.txt | 100 | PASS |
| E/check.json | 73 | PASS |
| E/check.txt | 1070 | PASS |
| E/guard.json | 176 | PASS |
| E/guard.txt | 29016 | PASS |
| E/ledger.json | 113 | PASS |
| E/ledger.txt | 29080 | PASS |
| E/precheck.json | 112 | PASS |
| E/precheck.txt | 112 | PASS |
| E/smoke.json | 139 | PASS |
| E/smoke.txt | 93 | PASS |
| E/tests.json | 377 | PASS |
| E/tests.txt | 1930 | PASS |

开工双 guard exit 0/0，CHANGES / LEDGER 408/408，addition395/small4/exception9/unknown0/forbidden0。两入口同一 verifier，不是两个独立判定器。历史指纹差异四处：PATCH-092、093、352、359；见 `ledger-drift-before.json`。352/359 已有 v4 固定沿革；092/093 追加当前指纹沿革，不改 guard 或测试、不给新权限。

旧台账证明：当前前194228字节 SHA-256 为 `5a011298ca9a71ba8ef06e3b1330598e17955ff6b0952a756960671b041fc23b`，不能声称是旧文件。仅在内存去掉从 PATCH-386 开始的新增登记、恢复旧 JSON 结尾，重建194228字节 / `e4edcb5d6f128a1818a81b342d7743bb03de39da16718146d9b36a331eacf46a`，与原385条文件指纹一致。保留旧385条原字节和全部408条 id/顺序/status，更新 PATCH-408 授权来源、追加 PATCH-409 本报告及当前指纹沿革；旧文档/门禁指纹留作历史，不以登记自授权。

## 3. 已有动态证据（非本轮重跑）

- `.artifacts/b13-rerun/summary.json`、`tests.txt`、`tests.exit.txt`、`files.json`：联合真实执行18/18（B-13 9 + 装配4 + B-12 5），fail/cancelled/skipped均0，exit 0；两 v4 测试文件指纹与当前一致，HEAD/index/status 前后一致。
- `.artifacts/b13-rerun/fixture.txt`、`build.txt`、`cleanup.txt`：真实 HarnessL3 固定 commit `a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23` / 0.1.10，git archive 导出，实际 CLI/Web 构建 exit 0，记录仅清理自身测试目录，无进程终止。初次 tar 提取失败保留，不冒称一次全过。自动化覆盖 confirm/select/input、取消、超时、无 UI、print/json/rpc 降级，肯定/否定答复均不绕过执行闸门。
- `.artifacts/b13-final/check.log`、`check-code.txt`：前驱完整 check exit 0，2724 files、No fixes applied，两 tsc 和 browser-smoke 全链。`guard.log`、`patch-ledger.log`：408/408，前次独立报告已核对。历史 v4 guard 负例 88 拒绝、3 合法场景通过；本轮不重跑、不改历史数字。
- 既有当前树 Windows pack/install/start 记录：Workbench `work_0af7451e-0681-461b-aecb-4ad69ecd0313` / `work_result:partner_run:action_54850f8b-f871-4f71-aa52-febfb25cb73b:COMPLETED`，8/8 包打包，隔离安装 exit 0、新增130包，约35.383秒，bundle 4/4、安装后 CLI 4/4，RPC get_state 正常、版本1.7.0。沿用既有真实当前树证据，非本轮新安装、非最终发行证明。

## 4. 本轮最终执行

本轮使用 `.artifacts/b13-closure/run.mjs` 单进程顺序执行，cwd 均为生产根；完整 stdout/stderr、开始/结束时间、退出码分别保存在对应 `.log`、`.json`、`.exit.txt`。实际结果：

| 命令 | 本轮退出码 | 实测 |
|---|---:|---|
| `npm run build:offline` | 0 | 固定官方 catalog SHA-256 `85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21` 验证，11 workspace 构建，Harness 内联，89 bundle files、9.7 MiB |
| `npm run check` | 1 | Biome 读取历史证据 `.artifacts/b13-review-2/biome.json` 并报配置未知键 command、args、startedAt、exit、signal；后续各阶段未执行 |
| `node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0` | 0 | 409/409，unknown=0、forbidden=0 |
| `npm run check:patch-ledger` | 0 | 409/409，unknown=0、forbidden=0 |

`postcheck.json` 与 `postcheck-diff.json`：24 路径和九冻结文件全部匹配，旧385条完整重建，原408条 id、顺序、status 保留（仅 PATCH-408 更正授权引用），HEAD 与基线同为 `fb0fe823539f6d04850f6e34748c01f01f212e1f`，index 未变。Git 可见文件 5649→5650，除预定五个交付路径外内容无差异，未观察到自动修复。完整 check 未完成，不能据此声称 No fixes applied 的成功判词。最终文档定稿及 fingerprint 附录后再次核验双 guard 与文件边界，证据见 `guard.*`、`ledger.*`、`final.json`、`final-diff.json`。

不以历史 check exit 0 代替本轮失败，不调整配置、检查脚本或旧证据。最小处置：另获精确授权后，以保留原始字节和索引的方式消除该历史证据的文件名冲突，再原样复跑完整 check（不放宽任何阶段）。本轮状态保留 IN_REVIEW。

## 5. 边界及后续最小处置

本轮主动交付仅 v4 记录、ledger、状态板、当前 gap 快照及本报告；日志放隔离目录。无源码、测试、依赖、旧例外或历史报告修改，不操作其他进程、不清理历史材料、不操作本地凭据，不 commit/push/publish。构建正常生成忽略的产物。

跨平台待补；仅 Windows 实测，不降低 build/check/guard/install/start 要求。真实 LLM 待合规测试通道，人工 TUI、RPC 子进程业务交互未由本轮验证。最终发行验收仍须重新验证安装与启动。当前 B-13 尚待完整 check 补证及独立增量收口复核；两项齐备后，如接受，可按本任务治理口径登记 DONE，不是 owner 签署或 M2 放行。B-14–B-38 未开工，按依赖推进，不在本轮实施。
