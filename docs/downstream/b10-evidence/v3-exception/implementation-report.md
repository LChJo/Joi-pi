# B-10 v3 实施记录（待独立复核）

范围：仅 B-10 门禁。owner 授权 REQ-CON-B10-V3-EXCEPTION（revision 7），不是 ledger 或实现者自签授权。未修改产品实现、测试字节、票据、九冻结文件、v1/v2、历史复核报告；未 commit/push，未实施 B-11+，未操作凭据。

## 绑定与实现

唯一授权：`packages/coding-agent/test/harness-extension.test.ts`，type A，ticket B-10，3476 bytes，SHA-256 `fae4f5dbf87b9222b19ae44dbbe765087afed68e206b07cd8dcf2cc3b430c597`。

`diff-guard.mjs` 仅静态导入 `verify-patch-ledger.mjs`，npm 入口也调用同一校验器，故仅修改分类器一处。独立固定映射与 `b03-harness-test-exception-v3.md` 三方比对；记录只能匹配固定单条四字段，不能授予新路径。缺失、畸形、越界键、字段变化、非普通文件、非 A 或字节漂移一律退出 1。禁改先判、默认白名单、v1/v2、九哈希及 index/worktree 检查原样保留。

改动：校验器、既有隔离测试、v3 记录、状态板、当前缺口快照、ledger 和本目录证据。实际 SHA-256/字节数见 ledger PATCH-092、093、208、350、359–369；ledger 不绑定自身哈希（避免自引用）。本报告自身指纹在 PATCH-362。所有原 358 条 id/顺序/状态/元数据保留，仅四个本轮修改路径补充或更新指纹；追加 11 条。脚本不在九冻结项中。

## 真实命令与结果

下表日志均在本目录，含命令原文、exit code、完整 stdout/stderr。

| 命令 | exit | 日志 |
|---|---:|---|
| node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0 --explain | 0 | guard-diff-guard.txt |
| npm run check:patch-ledger -- --base fb0fe823539f6d04850f6e34748c01f01f212e1f --explain | 0 | guard-check-patch-ledger.txt |
| npm run build:offline | 0 | build-offline.txt |
| npm run check | 0 | full-check.txt |
| npm run test:harness | 0（4/4） | test-harness.txt |
| node --test scripts/downstream/verify-patch-ledger.test.mjs | 0 | negative-tests.txt |
| node .artifacts/b10-v3-run.mjs hashes | 0 | frozen-file-hashes.txt |

双 guard：CHANGES 369 / LEDGER 369；COUNTS `{"addition":356,"small":4,"exception":9,"forbidden":0,"unknown":0}`。完整 check 为 2720 files、No fixes applied，两个 tsc 和所有原子阶段执行，未跳过或放宽。离线构建验证官方固定 catalog SHA-256 后实际构建全部包及 89 文件 bundle。

## 基线与不削弱证明

`baseline.json` 保留施工前两入口完整命令/输出/exit 1、358 条 ledger、分类键顺序、脚本原字节（base64）及字节数/哈希、v1/v2 指纹与九文件绑定。基线 CHANGES 359 / LEDGER 358，addition 345 / small 4 / exception 9 / forbidden 0 / unknown 1。

分类键 `addition, small, exception, forbidden, unknown` 数量与顺序不变。358 个既有非授权路径分类逐项不变；唯一变化是 owner 明确批准的测试路径 unknown→addition，另有十个新增文档证据路径使用原 addition 白名单。不存在 per-key reasonCode/mechanicalStatus API，基线明确记录 null，不能伪造字段。整体 exit 1→0 是授权增量与补登记的目标，不声称所有路径判词完全相同。原校验器各行按原顺序保留；仅插入 v3 映射、校验及引用要求。复算入口 `node .artifacts/b10-v3-audit.mjs`。

九冻结文件逐项 SHA-256 与既有记录 9/9 一致，v1/v2 记录字节不变（完整值见 frozen-file-hashes.txt）。隔离副本恢复后每个 ledger 路径与生产树逐文件哈希一致、Git status 相同；finally 删除副本。没有在真实冻结文件上做变异。

## 负例矩阵

45 项预期拒绝均 exit 1；clean/restored 两个正例 exit 0。每项命令与关键错误见 negative-tests.txt 的 CASE 段。

- 保留原 16 项：v1 未授权路径/增键/哈希/畸形/缺失、未登记修改与新增、字段缺失、冻结字节、禁改已登记仍拒绝、v2 字节/畸形/缺失/增键。
- v3 单字节变化，即使同步 ledger 哈希也拒绝；ledger 非 A 拒绝；清单外测试即使已登记也拒绝。
- v3 空对象、数组、null、第二路径、越界路径，sha256/bytes/ticket/type/额外字段变化，畸形 JSON、记录缺失/目录，目标缺失/目录、staged addition 缺 worktree 均拒绝。
- index/worktree 类型冲突；九冻结文件分别追加一字节，全部拒绝并恢复。

测试使用本机真实基线 archive + 私有 clone/index，不联网、不执行 add/commit/reset/checkout。最初三次测试失败是 Windows tar 绝对路径和冲突 fixture 形态问题；原日志保存在 `.artifacts/b10-v3-negative-attempt-01.txt` 至 `03.txt`，未冒充通过。最终日志为修正 fixture 后实测。原字节备份和执行/复算脚本保存在 `.artifacts/b10-v3-*`，作为本地可复算材料，不作为授权证据。

## 遗留缺口

**B-10 v3 精确例外已实施、双 guard 退 0、待独立复核。** 不记 DONE，不签署判词或里程碑放行。跨平台待补；真实 LLM/provider 推理待验证；本轮未重做新发行安装与启动，不升级历史证据。B-11–B-38 未开工。状态板与当前快照已同步；历史 REVISE 记录保持历史身份。
