# B-08 票面验收补证报告

日期：2026-12-02。结论：运行证据已补齐；活动根仍未确定，交付路径的自动检查元数据需更新。不自行标 DONE，不代表 Plan B 全项目验收。

## 逐项核对

| 票面/本次要求 | 判定 | 运行证据（b08-evidence/） |
|---|---|---|
| 固定 B-04 真实源码副本与测试方式 | 通过 | source-verify.txt：0.1.10，固定 commit；退出 0；沿用已有安装构建 |
| 新根 packed、旧根 loose 分别初始化 | 通过 | packed-init.txt、legacy-init.txt 均退出 0；legacy 使用显式 v1 registry；新根真实 CLI 调用官方初始化 |
| 正式 packed-storage/history-recovery 在副本通过 | 通过 | formal-tests.txt：14/14，fail 0、skip 0、退出 0；不是全 L3 测试套件 |
| marker 在而 current-state DB 丢失时拒绝恢复 | 通过 | marker-negative.txt：退出 1、ARCHIVE_CORRUPT、明确 issued verification bindings cannot be recovered safely；drill-summary.json 断言 DB 未重建 |
| 整根一致性备份与新根恢复 | 通过 | checkpoint-stop.txt 退出 0；backup-manifest.json 63 清单项，文件 SHA-256/内部链接归一目标相等；drill-summary.json copiesEqual=true |
| registry/marker/archive/current-state 可读且不误绑 | 通过 | 运行脚本 marker/registry 断言；restored-handoff.txt、restored-audit.txt、restored-sync.txt 全退出 0；target/packet 恢复前后深比较相等 |
| 迁移审计、独立迁移演练结论 | 通过 | 官方脚本全文审计见决策；migration-dry.txt、migration-apply.txt 退出 0、verified-copy；migrated-handoff/audit 退出 0；源清单不变 |
| 真实根脱敏 marker 与计数 | 通过 | real-root-observation.json：两根 packed-sqlite/1；各 archive 1、current-state/marker 8、index 2、journal 0 |
| 活动根确认 | 未确定，按要求显式保留 | HARNESSL3_HOME unset，两根 descriptor 同一存活 PID，不能区分根身份；无真实根服务命令 |
| 默认兜底、备份/迁移/回滚策略 | 已记录 | decisions/B-08.md；真实根只读、新根 packed、迁移不默认执行、三种 SQLite 分责 |
| 决策文档与 ledger | 新路径已交付；最终 guard 见下节 | 用户批准 docs/downstream/decisions/B-08.md；不创建 research 旧路径 |

## 命令与日志

所有 CLI 子命令均使用固定副本 `.artifacts/b04/dist/source/bin/harnessl3.mjs`，显式 `--data-dir <隔离根> --json --quiet-progress`；cwd 为 `.artifacts/b08/sandbox/worktree`。完整命令、stdout、stderr、退出码各在同名日志。

```sh
# cwd=.artifacts/b04/dist/source；环境按 tools/l3/environment.mjs 隔离
node --test --test-reporter=tap tests/v1/packed-storage.test.mjs tests/v1/history-recovery.test.mjs
# 以下均显式传独立数据根；服务停止成功后才复制
node bin/harnessl3.mjs init --data-dir <packed-root> --json
node bin/harnessl3.mjs sync status --data-dir <packed-root> --json
node bin/harnessl3.mjs serve stop --data-dir <packed-root> --json
# 整根复制、内部 junction 重映射和文件/链接清单比较，见 run.mjs.txt
node bin/harnessl3.mjs task handoff <task-id> --data-dir <restored-root> --json
node bin/harnessl3.mjs archive audit --data-dir <restored-root> --json
node bin/harnessl3.mjs sync status --data-dir <restored-root> --json
node scripts/v1/migrate-packed-storage.mjs --source <legacy-root> --target <new-target>
node scripts/v1/migrate-packed-storage.mjs --source <legacy-root> --target <new-target> --apply
```

执行记录：`b08-evidence/run.mjs.txt`、`observe.mjs.txt`；并非新增生产功能。重现时更换唯一 sandbox/out 路径，不重放到既有目标。所有备份与运行数据保留在忽略的 `.artifacts/b08/sandbox`；官方测试自己的夹具已清理；各副本服务已停止。

两次辅助执行失败如实保留于 `attempts.txt`：第一次拒绝未处理 junction；第二次发现 snapshot 模式未产生 current-state。正式测试成功未重跑；读取已保存收据继续，sync 物化后改用全新 v2 目标完成。未修改 L3/Pi 源码。

## 门禁与改动边界

登记前 guard：同 Work 暂停检查点实测退出 0，133/133，9 个冻结文件字节哈希通过，详见 attempts.txt。

登记后 guard：实测退出 0，166/166；addition 155、small 2、exception 9、unknown/forbidden 0；九冻结文件字节哈希通过。完整输出见 b08-evidence/guard.txt。guard 本身、谓词、既有 ledger 键集合保持不变；追加 PATCH-134–166 共 33 个精确路径记录。

本次只新增决策、报告、执行证据，追加 ledger；临时实验脚本位于忽略目录。不修改九冻结文件、packages 上游源码；不 commit/push。复用 B-04 安装/构建和已有生产 check 证据，不重跑无关项目构建或 npm test；不将历史 check 记录冒充本次执行。

## 未完成与验收边界

1. 活动根仍未确定：证据无法区分两份相同 descriptor。生产备份/迁移前需额外确认，不能猜测；本次隔离演练不依赖活动根选择。
2. 用户已批准新路径，但任务尾部 FILE_EXISTS 仍要求 `research/decisions/B-08.md`。此旧检查按事实不满足，需要 Joi 同步验收元数据；本次不绕过 guard 创建旧文件。
3. 未执行生产备份/恢复/迁移、完整 L3 全套测试或跨平台测试；本票证据不等于 B-23 实施或全项目放行。

产出：`docs/downstream/decisions/B-08.md`、本报告、`docs/downstream/b08-evidence/`；B-08 是否最终通过由 Joi 按证据裁定。
