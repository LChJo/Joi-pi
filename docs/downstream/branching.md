# 下游分支与上游同步规则

## 引用职责

- `upstream`：官方 `https://github.com/earendil-works/pi.git`，仅用于取源。
- `origin`：现有 `git@github.com:LChJo/Joi-pi.git`；B-01 不推送任何引用。
- `baseline/v1.7.0`：不可移动基线 tag，固定 `fb0fe823539f6d04850f6e34748c01f01f212e1f`；不强制覆盖、不用于下游提交。
- `plan-b`：本次检出的实施分支，B-01 保持 HEAD 为基线 SHA，不提交新增文档。
- `downstream/main`：本地发布线，创建时同基线；仅合入通过相应票据验收的改动。
- `feat/B-xx-<topic>`：后续每票由下游工作线创建的短期分支；一票一组可回滚改动，不混入无关重构。
- 原 `main`：保留原项目历史，不重置或删除；不作为新的官方源码基线。

## 合并与上游重放约定

1. 后续开发开始前先将当前未跟踪的 Plan B 资产显式纳入版本控制；切换/重放前确认工作树干净，勿使用 `clean -fd` 删除未提交资产。
2. 以新增 Harness 扩展和文档为主，修改官方代码须按 B-03 的 ledger/diff guard 登记并校验；分支命名不代替门禁。
3. 每票在 feature 分支开发、验证、评审后合入工作线；仅在里程碑门禁通过后将验证过的提交合入发布线。B-01 本身不执行上述合并。
4. 后续上游更新通过 `git fetch upstream --tags` 获取；固定候选 tag 和 SHA，在独立的 `upgrade/<tag>` 分支重放下游补丁，保留已发布历史，不强推发布线。
5. B-35 负责真实候选版本重放及契约回归；必须在完整构建、测试和冒烟验证后才可推进发布线。`baseline/v1.7.0` 始终保留，新的基线使用新 tag，不移动旧 tag。
6. 上游重放冲突按票处理，失败可中止 cherry-pick/rebase；发布回滚使用已验证旧发布引用或显式 revert，不覆盖用户数据，不直接 reset 已共享发布线。

## B-01 恢复边界

原 `main` 与远端 `origin` 未改写，原 LICENSE 和 `.gitignore` 保存在 `original-root/`，原票据哈希见 `baseline-before.json`。恢复原工作树前须先备份当前全部未跟踪文档。后续下游提交完成后，HEAD 自然不再等于上游 SHA；固定基线仍通过 `baseline/v1.7.0` 复现。
