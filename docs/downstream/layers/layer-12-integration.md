# 第 12 层 ledger 整合

日期：2026-12-03；Windows 基准，跨平台待补。不实施 B-10–B-38，不签署票级 DONE 或里程碑放行。

## 范围与结论

B-06 最终为 go（附装配约束），独立证据复核 ACCEPT：10/10 屏幕逐字匹配、源码 7/7，CLI 正常退出有原始记录；驱动自身退出码缺独立外层日志，仍不作为独立证实事实。B-09 DTO 评审 ACCEPT，阻断 0、建议 5；available 不等于已验证可调用，后续设计须吸收 stale/epoch/seq、非聊天类型等建议。原 no-go、失败尝试及历史限制不改判。

## 清单与守恒

- 开工实测：变更 229 / ledger 209，20 未登记，unknown 5，guard 退出 1。
- 本次新增登记 PATCH-210–233 共 24 条，ledger 209 → 233；既有 209 条字段、顺序、id、status 全部保留。PATCH-195/196 的旧轮措辞保留历史身份，以本报告及新评审说明当前增量。
- 新增路径：13 份 `docs/downstream/b06-evidence/real-*`、两份 `reviews/B-06-evidence-review.md` / `B-09-dto-review.md`、五个 PTY PoC 文件、v2 清单、本层 baseline/evidence/integration 三文件。逐路径见 PATCH-210–233。
- 既有路径的本层变化：B-06 决策和五份组件快照来自 PTY Work；本整合修改 ledger、状态板、guard 与其隔离测试；不改其余 PoC、生产源码、根依赖或锁文件。
- v2 五文件在实施前逐一对照保存的 additions：5/5 SHA-256 与字节数匹配，不重算后自我授权。授权为本轮任务 v9，非技术 ACCEPT 或 ledger 自签。v1 十文件与九冻结保护项不移除。
- 分类键仍为 addition / small / exception / forbidden / unknown，id 与顺序不变。reasonCode/mechanicalStatus 原输入不存在，以 null 标明不适用，不捏造状态。
- 施工前完整账本、脚本大小/SHA-256、冻结绑定与未登记路径：`layer-12-baseline.json`；原脚本字节副本保存在 `.artifacts/layer12-preflight/*.before`。

## 执行证据

完整输出（不截断）及命令/退出码见 `layer-12-evidence.txt`。

| 实际命令（仓库根） | 退出码 | 关键结果 |
|---|---:|---|
| `node scripts/downstream/verify-patch-ledger.mjs --base fb0fe823539f6d04850f6e34748c01f01f212e1f --explain` | 0 | CHANGES 233 / LEDGER 233；addition 222、small 2、exception 9、forbidden/unknown 0 |
| `node --test scripts/downstream/verify-patch-ledger.test.mjs` | 0 | 16/16 负例退出 1；clean/restored 退出 0；233 个 fixture 与主树逐文件哈希一致、status 相同，临时副本已删除 |
| `npm run build:offline` | 0 | 固定 catalog SHA-256 核验，模型数据有效，完整上游顺序构建，bundle 89 files |
| `npm run check` | 0 | Checked 2717 files；No fixes applied；所有既有子检查和两个 tsc 均执行 |
| `node .artifacts/layer12-invariants.mjs` | 0 | 原判据行按序保留；分类键/顺序不变；209/209 原 ledger 条目字段完全一致；冻结 9/9；v2 5/5 |
| `node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0` | 0 | 构建/check 后复跑仍为 233/233，v1 10、v2 5、冻结 9 项核验 |

对原始 229 路径逐项比较：224 项 type/category 完全相同，仅获授权的五项 unknown → addition；这是明确授权增量，不是全树无变化声明，也不是历史判词升格。未授权路径、清单外路径、缺失/畸形清单均在独立副本阻断。分类键集合不增加；ledger 库存条目按任务增加，两者不能混同。

九冻结文件本层未修改，构建/check 后仍与原绑定 9/9 一致，未触发恢复。v1 原十文件及记录未修改。Windows 临时命令记录器的 npm 包装调用发出 Node DEP0190 警告（shell 参数形式）；原始警告保留，不冒充无警告。它不是 check 检查项报错或类型检查放宽；正式项目入口未改。ad-hoc 脚本源码保留于证据日志以供重建，执行用副本结束后清理，开工字节基线作为证据保留。

## 剩余缺口

B-10–B-38 尚未实施；B-06/B-09 票级裁定待 owner 核定。真实 LLM 推理未验证，符合凭据边界的通道待用户提供。跨平台待补。真实 PTY 仅 dark/80×30/fullscreen，不扩张为 light/窄屏/IME/流式模型等通过。安装与发行启动沿用既有有效 Windows 证据，本层不重装、不新增依赖；本层构建/check 与 guard 单独留证。无 commit/push/tag/publish，不处理本地凭据，不清理他人文件。
