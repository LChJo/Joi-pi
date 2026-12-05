# B-03 门禁与维护流程

## 范围与状态

实现仅限 B-03，未实施 B-34/B-35。B-02 根 check 与远程三平台 CI 仍阻塞 DONE；本地实现与自证不能替代 CI 或人工模板评审。

实际校验器 `scripts/downstream/verify-patch-ledger.mjs`；原票命令 `scripts/downstream/diff-guard.mjs` 仅转入同一实现。无新依赖、无依赖重装。

## 行为与取舍

- 固定 `baseline/v1.7.0` 必须解析到 fb0fe823539f6d04850f6e34748c01f01f212e1f；引用缺失或改指其他 SHA 均失败；CI 完整获取历史与 tag，避免浅克隆缺基线。`--base` 不允许通过换基线绕过。
- 合并 Git baseline→worktree 与 baseline→index 的集合，另取未忽略 untracked，NUL 分隔避免路径空格/换行歧义；rename 按删除+新增逐文件登记。index/worktree 类型冲突要求先整理再验证。
- 全量双向登记：缺条、重复 ID/路径、虚条、类型不符、缺必填字段均失败。忽略项不纳入 untracked，但已跟踪文件即使匹配 ignore 仍检查。
- §4.3 coding-agent 相对路径映射到实际 monorepo 路径；禁改优先。未明确批准的新 mode、下游包目录与发行资源不猜测实际目录，默认拒绝，后续需独立批准具体路径。不能在 ledger 自填理由取得授权。
- 九文件字节哈希同时固定于版本化例外记录及校验器，始终检查，不仅检查变更路径。当前树与 index 不应并发写入；guard 不是文件锁或防恶意管理员的安全沙箱。CI checkout/检查期间不得另起写入源码任务。
- §6.1 临时豁免只实现已明确批准的九文件精确例外，有 B-35 首次重放前复审期限；无任意 `--allow`/ledger 自授权功能。未来例外须外部批准、精确路径及期限，再独立审查 policy 变更；禁改无豁免。
- 根 package.json 仅新增 check:patch-ledger；CI 完整取历史/tag，setup Node 后、安装与 build 前运行 guard 和隔离测试。既有上游 check 不跳过、不降级。

## 维护步骤与模板

1. 修改前确认 §4.3 授权；未知/禁改路径先停，ledger 不授予权限。
2. 每个实际文件一个条目，证据日志也登记。最小模板：
   `{id: "PATCH-NNN", ticket: "B-xx", path: "精确路径", type: "A|M|D", reason: "具体理由", status: "交付状态", test: "命令或证据路径", removal: "删除条件", upstream: "上游替代能力", authorization: "独立批准来源"}`。
3. 保留既有 ID，不用排序重排 ID。`b03-evidence/inventory.mjs` 只用于本次初始化导出，不是后续自动更新授权工具；后续手动审查并定点增删条目。
4. 运行 `npm run check:patch-ledger -- --explain`、`node --test scripts/downstream/verify-patch-ledger.test.mjs` 以及对应上游检查。输出含逐文件类别、统计和触及上游文件列表。
5. CI 使用 `npm run check:patch-ledger -- --base fb0fe823539f6d04850f6e34748c01f01f212e1f --explain` 拦截漏记/越界；本地 baseline tag 尚未发布，显式传相同固定 SHA 避免依赖该 tag。guard 仍拒绝不同 SHA。日志归档 `.artifacts/downstream-ci/patch-ledger.txt`。PR 评审 ledger/policy/例外记录，不能只看绿灯。模板尚待独立人工评审。
6. 回滚只 revert 本票自己的提交（本次未提交），不删除既存文档、不改九文件。

## B-35 接口（未执行）

保留旧基线及 ledger；候选 tag 临时分支重放时复核九文件例外、逐文件清单、上游替代能力、删除条件及基线策略。当前 guard 有意拒绝新 SHA，B-35 必须在审查授权后更新基线策略，而非传参静默改基线。记录 upstream SHA、类别数量、上游触及列表、冲突时间、契约失败及已删除补丁；不 rebase 公共发行线。

## 自证与已知限制

执行记录见 `b03-evidence/`。隔离测试用真实本机仓库的共享对象 clone，checkout 官方 baseline，再复制本次下游实际文件；不以模拟仓库替代真实实现。临时目录位于忽略的 `.artifacts/`，测试 finally 删除。无 provider 调用。

本次根 `npm run check` 实际退出 1：56 个 TS2345、34 文件，Biome 无修改；完整输出保存在 `b03-evidence/root-check.txt`。未修复 packages/ 模型类型。当前树 guard 与原票入口均退出 0，九文件 9/9 哈希匹配；隔离七场景断言全部通过，测试退出 0。汇总见 `b03-evidence/summary.json`。三平台 CI 尚无远端执行证据，不宣称全项完成。
