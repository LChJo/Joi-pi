# Plan B patch ledger

逐文件账本；type=A/M/D 对应相对固定基线的净变更。包含未提交与未忽略文件。
状态 delivered-not-DONE 不表示 ticket 验收通过。ledger 不是路径授权来源。
维护及模板见 [B-03 流程](b03-report.md)。唯一 JSON 块为机器输入；禁止通配路径。

```json
[
  {
    "id": "PATCH-001",
    "ticket": "B-03",
    "path": ".github/workflows/downstream-ci.yml",
    "type": "A",
    "reason": "B-03 门禁及 owner 批准的 B-02 A0 固定 catalog 构建接入；见 production-landing-report.md",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "本任务明确批准 CI 及最小 npm script"
  },
  {
    "id": "PATCH-002",
    "ticket": "B-02",
    "path": "docs/downstream/b02-closure.md",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-003",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/artifacts.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-004",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/build.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-005",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/check.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-006",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/check/model-data.json",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-007",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/check/provenance.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-008",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/check/reproduce.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-009",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/check/summary.json",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-010",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/downstream-build-fixed.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-011",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/downstream-build.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-012",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/environment.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-013",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-014",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/cleanup.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-015",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/consumer-package.json",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-016",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/document-validation.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-017",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/finish-script.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-018",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/install.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-019",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/isolation-script.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-020",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/module-resolutions.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-021",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/pack.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-022",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/resolution.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-023",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/result.json",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-024",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/sha256.json",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-025",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/smoke-final.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-026",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/smoke-script.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-027",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/smoke.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-028",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/status.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-029",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/tui-environment.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-030",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/install/verify-script.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-031",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/scoped-tests.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-032",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/smoke-final.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-033",
    "ticket": "B-02",
    "path": "docs/downstream/b02-evidence/smoke.txt",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-034",
    "ticket": "B-03",
    "path": "docs/downstream/b03-evidence/guard.txt",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-035",
    "ticket": "B-03",
    "path": "docs/downstream/b03-evidence/inventory.mjs",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-036",
    "ticket": "B-03",
    "path": "docs/downstream/b03-evidence/root-check.txt",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-037",
    "ticket": "B-03",
    "path": "docs/downstream/b03-evidence/summary.json",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-038",
    "ticket": "B-03",
    "path": "docs/downstream/b03-evidence/tests.txt",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-039",
    "ticket": "B-03",
    "path": "docs/downstream/b03-evidence/ticket-command.txt",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-040",
    "ticket": "B-03",
    "path": "docs/downstream/b03-exception.md",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-041",
    "ticket": "B-03",
    "path": "docs/downstream/b03-report.md",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-042",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/archive.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-043",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/b04-snapshot-retry.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-044",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/b04-snapshot.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-045",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/b04-verify-retry.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-046",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/b04-verify.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-047",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/build.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-048",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/cleanup-command.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-049",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/cleanup.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-050",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/environment-final.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-051",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/environment-red.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-052",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/extract.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-053",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/git-boundary-red.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-054",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/health-red.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-055",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/help.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-056",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/init.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-057",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/initialize-command.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-058",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/install.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-059",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/manual-stop.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-060",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/precedence.json",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-061",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/real-root-hashes.json",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-062",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/root-check.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-063",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/source-files.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-064",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/source-head.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-065",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/source-manifest.json",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-066",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/source-status.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-067",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/status.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-068",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/stop.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-069",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/tests.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-070",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/verify-final.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-071",
    "ticket": "B-04",
    "path": "docs/downstream/b04-evidence/version.txt",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-072",
    "ticket": "B-04",
    "path": "docs/downstream/b04-report.md",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-073",
    "ticket": "B-01",
    "path": "docs/downstream/baseline-before.json",
    "type": "A",
    "reason": "固定真实官方源码基线及取源审计",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/baseline.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-074",
    "ticket": "B-01",
    "path": "docs/downstream/baseline-release-check.json",
    "type": "A",
    "reason": "固定真实官方源码基线及取源审计",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/baseline.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-075",
    "ticket": "B-01",
    "path": "docs/downstream/baseline-release-page-check.json",
    "type": "A",
    "reason": "固定真实官方源码基线及取源审计",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/baseline.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-076",
    "ticket": "B-01",
    "path": "docs/downstream/baseline.md",
    "type": "A",
    "reason": "固定真实官方源码基线及取源审计",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/baseline.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-077",
    "ticket": "B-01",
    "path": "docs/downstream/branching.md",
    "type": "A",
    "reason": "固定真实官方源码基线及取源审计",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/baseline.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-078",
    "ticket": "B-03",
    "path": "docs/downstream/gap-register-2026-12-02.md",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-079",
    "ticket": "B-04",
    "path": "docs/downstream/l3-baseline.md",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-080",
    "ticket": "B-01",
    "path": "docs/downstream/original-root/.gitignore",
    "type": "A",
    "reason": "固定真实官方源码基线及取源审计",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/baseline.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-081",
    "ticket": "B-01",
    "path": "docs/downstream/original-root/LICENSE",
    "type": "A",
    "reason": "固定真实官方源码基线及取源审计",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/baseline.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-082",
    "ticket": "B-03",
    "path": "docs/downstream/patch-ledger.md",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-083",
    "ticket": "B-01",
    "path": "docs/plan-b-baseline.md",
    "type": "A",
    "reason": "固定真实官方源码基线及取源审计",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/baseline.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "docs/downstream/b03-exception.md"
  },
  {
    "id": "PATCH-084",
    "ticket": "B-02",
    "path": "docs/plan-b-build-log.md",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "docs/downstream/b03-exception.md"
  },
  {
    "id": "PATCH-085",
    "ticket": "B-03",
    "path": "docs/plan-b-gap-register.md",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "docs/downstream/b03-exception.md"
  },
  {
    "id": "PATCH-086",
    "ticket": "B-03",
    "path": "docs/plan-b-tickets-digest.md",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "docs/downstream/b03-exception.md"
  },
  {
    "id": "PATCH-087",
    "ticket": "B-03",
    "path": "docs/plan-b-tickets.md",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "docs/downstream/b03-exception.md"
  },
  {
    "id": "PATCH-088",
    "ticket": "B-03",
    "path": "package.json",
    "type": "M",
    "reason": "B-03 guard 入口及 owner 批准的 B-02 A0：既有 build:offline 前添加固定输入校验与水合，不改变 check。限定 Miniflare 使用已修复的 ws 8.23.2",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "本任务明确批准 CI 及最小 npm script，另批准 GHSA-37g9-w4hg-h9qr 安全修复"
  },
  {
    "id": "PATCH-089",
    "ticket": "B-02",
    "path": "scripts/downstream/build.mjs",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-090",
    "ticket": "B-03",
    "path": "scripts/downstream/diff-guard.mjs",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-091",
    "ticket": "B-02",
    "path": "scripts/downstream/smoke.mjs",
    "type": "A",
    "reason": "下游构建、安装、启动与未闭环检查证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b02-closure.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-092",
     "bytes": 13178,
     "sha256": "73cb070d72dbcd4cc3da6fbb709e9b2e7507d0376b18a26aa1c77e951893e9a9",
    "ticket": "B-03",
    "path": "scripts/downstream/verify-patch-ledger.mjs",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-093",
     "bytes": 12340,
     "sha256": "bd2c96a727800ea4b75a545b48cfe4162b06e136158bc24aca608213e98f0045",
    "ticket": "B-03",
    "path": "scripts/downstream/verify-patch-ledger.test.mjs",
    "type": "A",
    "reason": "B-03 门禁、票据与缺口审计及逐文件自证",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b03-evidence/tests.txt; npm run check:patch-ledger",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "plan-b-tickets.md §4.3 允许新增（独立 guard 分类）"
  },
  {
    "id": "PATCH-094",
    "ticket": "B-04",
    "path": "tools/l3/environment.mjs",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "docs/downstream/b03-exception.md"
  },
  {
    "id": "PATCH-095",
    "ticket": "B-04",
    "path": "tools/l3/environment.test.mjs",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "docs/downstream/b03-exception.md"
  },
  {
    "id": "PATCH-096",
    "ticket": "B-04",
    "path": "tools/l3/health.test.mjs",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "docs/downstream/b03-exception.md"
  },
  {
    "id": "PATCH-097",
    "ticket": "B-04",
    "path": "tools/l3/manage.mjs",
    "type": "A",
    "reason": "L3 固定源与隔离环境及执行证据",
    "status": "delivered-not-DONE",
    "test": "docs/downstream/b04-report.md",
    "removal": "对应能力由上游替代且审计保留策略批准后，移除补丁并同步删除本条；B-35 首次重放前复审",
    "upstream": "v1.7.0 无本下游交付；候选 tag 由 B-35 重新核查",
    "authorization": "docs/downstream/b03-exception.md"
  },
  {"id":"PATCH-098","ticket":"B-02","path":"docs/downstream/b02-path-a/experiment-report.md","type":"A","reason":"A0 隔离实验结论","status":"experiment-only-not-DONE","test":"evidence/summary.json; S8 guard","removal":"B-35 复审归档策略后","upstream":"复用官方离线 hydrator","authorization":"本任务明确批准 S7 交付路径"},
  {"id":"PATCH-099","ticket":"B-02","path":"docs/downstream/b02-path-a/catalog/lock.json","type":"A","reason":"固定官方归档数据身份","status":"experiment-only-not-DONE","test":"03-catalog.txt; S8 guard","removal":"B-35 复审归档策略后","upstream":"官方发布模型数据","authorization":"本任务明确批准 S7 交付路径"},
  {"id":"PATCH-100","ticket":"B-02","path":"docs/downstream/b02-path-a/catalog/models.all.json","type":"A","reason":"已校验发布数据的公开布局输入","status":"experiment-only-not-DONE","test":"lock.json inputSha256; S5 check","removal":"B-35 复审归档策略后","upstream":"官方发布模型数据及 hydrator","authorization":"本任务明确批准 S7 交付路径"},
  {"id":"PATCH-101","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/summary.json","type":"A","reason":"逐命令退出码与哈希","status":"experiment-only-not-DONE","test":"原始 logs; S8 guard","removal":"B-35 复审归档策略后","upstream":"无下游实验汇总","authorization":"本任务明确批准 S7 交付路径"},
  {"id":"PATCH-102","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/00-preflight.txt","type":"A","reason":"S0 原始预检输出","status":"experiment-only-not-DONE","test":"S8 guard","removal":"B-35 复审归档策略后","upstream":"无下游实验日志","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-103","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/01-clone.txt","type":"A","reason":"S1 真实副本证据","status":"experiment-only-not-DONE","test":"S8 guard","removal":"B-35 复审归档策略后","upstream":"无下游实验日志","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-104","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/01-install.txt","type":"A","reason":"S1 安装证据","status":"experiment-only-not-DONE","test":"S8 guard","removal":"B-35 复审归档策略后","upstream":"无下游实验日志","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-105","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/02-baseline-check.txt","type":"A","reason":"S2 完整失败对照","status":"experiment-only-not-DONE","test":"summary.json 逐文件计数","removal":"B-35 复审归档策略后","upstream":"原样根 check","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-106","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/02b-online-build.txt","type":"A","reason":"S2b 在线构建对照","status":"experiment-only-not-DONE","test":"S8 guard","removal":"B-35 复审归档策略后","upstream":"原样根 build","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-107","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/02b-online-check.txt","type":"A","reason":"S2b 在线数据检查对照","status":"experiment-only-not-DONE","test":"summary.json 逐文件计数","removal":"B-35 复审归档策略后","upstream":"原样根 check","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-108","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/03-catalog-attempt1.txt","type":"A","reason":"保留临时脚本排序断言失败","status":"experiment-only-not-DONE","test":"report 辅助失败归因","removal":"B-35 复审归档策略后","upstream":"无下游实验日志","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-109","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/03-catalog.txt","type":"A","reason":"归档 integrity 及转换验证","status":"experiment-only-not-DONE","test":"catalog/lock.json","removal":"B-35 复审归档策略后","upstream":"官方发布数据","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-110","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/03-google-analysis.txt","type":"A","reason":"Google 现场字段对照","status":"experiment-only-not-DONE","test":"summary.json 哈希","removal":"B-35 复审归档策略后","upstream":"官方模型字段","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-111","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/04-hydrate-repeat.txt","type":"A","reason":"重复水合原始输出","status":"experiment-only-not-DONE","test":"summary.json 两次哈希","removal":"B-35 复审归档策略后","upstream":"官方 hydrator","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-112","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/04-hydrate.txt","type":"A","reason":"首次水合原始输出","status":"experiment-only-not-DONE","test":"summary.json 两次哈希","removal":"B-35 复审归档策略后","upstream":"官方 hydrator","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-113","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/04-model-data.txt","type":"A","reason":"水合数据完整校验","status":"experiment-only-not-DONE","test":"S8 guard","removal":"B-35 复审归档策略后","upstream":"官方数据验证器","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-114","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/04-offline-build.txt","type":"A","reason":"真实离线 catalog 构建输出","status":"experiment-only-not-DONE","test":"S5 check; bundle --version","removal":"B-35 复审归档策略后","upstream":"根 build:offline","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-115","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/05-after.txt","type":"A","reason":"check 后状态及 diff","status":"experiment-only-not-DONE","test":"05-before.txt 对照","removal":"B-35 复审归档策略后","upstream":"无下游实验日志","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-116","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/05-before.txt","type":"A","reason":"check 前状态及 diff","status":"experiment-only-not-DONE","test":"05-after.txt 对照","removal":"B-35 复审归档策略后","upstream":"无下游实验日志","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-117","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/05-fixed-check.txt","type":"A","reason":"关键完整根 check 退出 0 证据","status":"experiment-only-not-DONE","test":"summary.json S5","removal":"B-35 复审归档策略后","upstream":"原样根 check","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-118","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/06-agent-tests.txt","type":"A","reason":"args scoped tests 输出","status":"experiment-only-not-DONE","test":"94 passed","removal":"B-35 复审归档策略后","upstream":"现有 scoped tests","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-119","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/06-ai-tests.txt","type":"A","reason":"AI 五文件 scoped tests 输出","status":"experiment-only-not-DONE","test":"45 passed 1 skipped","removal":"B-35 复审归档策略后","upstream":"现有 scoped tests","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-120","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/06-bundle-corrected.txt","type":"A","reason":"正确 bundle 入口存在及版本输出","status":"experiment-only-not-DONE","test":"exit 0","removal":"B-35 复审归档策略后","upstream":"官方 bundle CLI","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-121","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/06-bundle.txt","type":"A","reason":"保留辅助入口路径误判失败","status":"experiment-only-not-DONE","test":"report 失败归因","removal":"B-35 复审归档策略后","upstream":"无下游实验日志","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-122","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/06-guard-tests.txt","type":"A","reason":"副本 guard 七场景测试","status":"experiment-only-not-DONE","test":"exit 0","removal":"B-35 复审归档策略后","upstream":"无下游 guard","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-123","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/audit.mjs.txt","type":"A","reason":"临时审计脚本源码记录","status":"experiment-only-not-DONE","test":"summary.json 审计断言","removal":"B-35 复审归档策略后","upstream":"无下游实验脚本","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-124","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/catalog.mjs.txt","type":"A","reason":"临时归档转换脚本源码记录","status":"experiment-only-not-DONE","test":"03-catalog.txt","removal":"B-35 复审归档策略后","upstream":"复用 hydrator 输入布局","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-125","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/run.mjs.txt","type":"A","reason":"临时阶段执行器源码记录","status":"experiment-only-not-DONE","test":"S0–S6 原始输出","removal":"B-35 复审归档策略后","upstream":"无下游实验脚本","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-126","ticket":"B-02","path":"docs/downstream/b02-path-a/evidence/logs/08-cleanup.txt","type":"A","reason":"S8 清理与最终 guard 及文件验证","status":"experiment-only-not-DONE","test":"summary.json cleanup","removal":"B-35 复审归档策略后","upstream":"无下游实验日志","authorization":"本任务明确批准证据路径"},
  {"id":"PATCH-127","ticket":"B-02","path":"scripts/downstream/hydrate-catalog.mjs","type":"A","reason":"校验固定官方输入 SHA-256 并调用上游 hydrator","status":"delivered-not-DONE","test":"docs/downstream/b02-path-a/production/01-build-offline.txt; production/02-check.txt","removal":"上游提供等价固定输入入口后经 B-35 复审移除","upstream":"官方 hydrate-model-catalog.ts","authorization":"owner REQ-CON-A0-OFFLINE-BUILD 最小辅助脚本"},
  {"id":"PATCH-128","ticket":"B-02","path":"docs/downstream/b02-path-a/production-landing-report.md","type":"A","reason":"生产落地实证及剩余缺口","status":"delivered-not-DONE","test":"production/01-build-offline.txt; production/02-check.txt; production/03-guard.txt","removal":"B-35 复审归档策略后","upstream":"无下游生产报告","authorization":"owner 批准生产报告精确路径"},
  {"id":"PATCH-129","ticket":"B-02","path":"docs/downstream/b02-path-a/production/01-build-offline.txt","type":"A","reason":"生产完整构建输出与退出码","status":"delivered-not-DONE","test":"exit=0; production-landing-report.md","removal":"B-35 复审归档策略后","upstream":"根 build:offline","authorization":"owner 批准 production 日志"},
  {"id":"PATCH-130","ticket":"B-02","path":"docs/downstream/b02-path-a/production/02-check.txt","type":"A","reason":"生产完整 check 输出与退出码","status":"delivered-not-DONE","test":"exit=0; TS2345=0","removal":"B-35 复审归档策略后","upstream":"原样完整 check","authorization":"owner 批准 production 日志"},
  {"id":"PATCH-131","ticket":"B-02","path":"docs/downstream/b02-path-a/production/03-guard.txt","type":"A","reason":"生产落地后账本与路径门禁","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审归档策略后","upstream":"无下游 guard","authorization":"owner 批准 production 日志"},
  {"id":"PATCH-132","ticket":"B-02","path":"docs/downstream/b02-path-a/production/04-hashes.txt","type":"A","reason":"预检与冻结文件前后 SHA-256","status":"delivered-not-DONE","test":"MATCH 9/9; guard","removal":"B-35 复审归档策略后","upstream":"无下游冻结记录","authorization":"owner 批准 production 日志"},
  {"id":"PATCH-133","ticket":"B-02","path":"docs/downstream/b02-path-a/production/05-git-status.txt","type":"A","reason":"最终状态与源码及 index 边界","status":"delivered-not-DONE","test":"guard; production-landing-report.md","removal":"B-35 复审归档策略后","upstream":"无下游状态记录","authorization":"owner 批准 production 日志"},
  {"id":"PATCH-134","ticket":"B-08","path":"docs/downstream/decisions/B-08.md","type":"A","reason":"存储决策及恢复策略","status":"delivered-not-DONE","test":"b08-acceptance-report.md","removal":"B-35 复审后","upstream":"无下游决策","authorization":"用户明确批准新路径"},
  {"id":"PATCH-135","ticket":"B-08","path":"docs/downstream/b08-acceptance-report.md","type":"A","reason":"逐项验收证据","status":"delivered-not-DONE","test":"b08-evidence/guard.txt","removal":"B-35 复审后","upstream":"无下游报告","authorization":"本任务执行要求 6"},
  {"id":"PATCH-136","ticket":"B-08","path":"docs/downstream/b08-evidence/backup-manifest.json","type":"A","reason":"整根复制清单","status":"delivered-not-DONE","test":"b08-acceptance-report.md","removal":"B-35 复审后","upstream":"无下游演练证据","authorization":"本任务要求保留日志"},
  {"id":"PATCH-137","ticket":"B-08","path":"docs/downstream/b08-evidence/backup-stop.txt","type":"A","reason":"副本停服日志","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-138","ticket":"B-08","path":"docs/downstream/b08-evidence/before-audit.txt","type":"A","reason":"恢复前审计","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-139","ticket":"B-08","path":"docs/downstream/b08-evidence/before-handoff.txt","type":"A","reason":"恢复前收据","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-140","ticket":"B-08","path":"docs/downstream/b08-evidence/checkpoint-stop.txt","type":"A","reason":"复制前停服","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-141","ticket":"B-08","path":"docs/downstream/b08-evidence/drill-summary.json","type":"A","reason":"演练断言结果","status":"delivered-not-DONE","test":"run.mjs.txt","removal":"B-35 复审后","upstream":"无下游汇总","authorization":"本任务要求保留证据"},
  {"id":"PATCH-142","ticket":"B-08","path":"docs/downstream/b08-evidence/formal-tests.txt","type":"A","reason":"两个正式测试完整输出","status":"delivered-not-DONE","test":"14 pass; exit=0","removal":"B-35 复审后","upstream":"官方 L3 测试","authorization":"本任务要求保留日志"},
  {"id":"PATCH-143","ticket":"B-08","path":"docs/downstream/b08-evidence/legacy-init.txt","type":"A","reason":"旧根初始化","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-144","ticket":"B-08","path":"docs/downstream/b08-evidence/legacy-stop.txt","type":"A","reason":"旧根停服","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-145","ticket":"B-08","path":"docs/downstream/b08-evidence/legacy-task.txt","type":"A","reason":"旧根真实任务","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-146","ticket":"B-08","path":"docs/downstream/b08-evidence/marker-negative.txt","type":"A","reason":"缺库拒绝绑定负例","status":"delivered-not-DONE","test":"exit=1 ARCHIVE_CORRUPT","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-147","ticket":"B-08","path":"docs/downstream/b08-evidence/migrated-audit.txt","type":"A","reason":"迁移后审计","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-148","ticket":"B-08","path":"docs/downstream/b08-evidence/migrated-handoff.txt","type":"A","reason":"迁移后绑定","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-149","ticket":"B-08","path":"docs/downstream/b08-evidence/migrated-stop.txt","type":"A","reason":"迁移副本停服","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-150","ticket":"B-08","path":"docs/downstream/b08-evidence/migration-apply.txt","type":"A","reason":"独立迁移执行","status":"delivered-not-DONE","test":"exit=0 verified-copy","removal":"B-35 复审后","upstream":"官方迁移脚本","authorization":"本任务要求保留日志"},
  {"id":"PATCH-151","ticket":"B-08","path":"docs/downstream/b08-evidence/migration-dry.txt","type":"A","reason":"迁移预览","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方迁移脚本","authorization":"本任务要求保留日志"},
  {"id":"PATCH-152","ticket":"B-08","path":"docs/downstream/b08-evidence/negative-stop.txt","type":"A","reason":"负例副本停服","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-153","ticket":"B-08","path":"docs/downstream/b08-evidence/packed-init.txt","type":"A","reason":"packed 新根","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-154","ticket":"B-08","path":"docs/downstream/b08-evidence/packed-select.txt","type":"A","reason":"新根任务选择","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-155","ticket":"B-08","path":"docs/downstream/b08-evidence/packed-task.txt","type":"A","reason":"新根任务生成","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-156","ticket":"B-08","path":"docs/downstream/b08-evidence/prepare-current-state.txt","type":"A","reason":"物化同步状态","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-157","ticket":"B-08","path":"docs/downstream/b08-evidence/real-root-observation.json","type":"A","reason":"脱敏只读 marker 证据","status":"delivered-not-DONE","test":"observe.mjs.txt","removal":"B-35 复审后","upstream":"真实根元数据","authorization":"本任务执行要求 5"},
  {"id":"PATCH-158","ticket":"B-08","path":"docs/downstream/b08-evidence/restored-audit.txt","type":"A","reason":"恢复审计","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-159","ticket":"B-08","path":"docs/downstream/b08-evidence/restored-handoff.txt","type":"A","reason":"恢复后绑定及 packet","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-160","ticket":"B-08","path":"docs/downstream/b08-evidence/restored-stop.txt","type":"A","reason":"恢复副本停服","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-161","ticket":"B-08","path":"docs/downstream/b08-evidence/restored-sync.txt","type":"A","reason":"恢复同步值读取","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"官方 CLI","authorization":"本任务要求保留日志"},
  {"id":"PATCH-162","ticket":"B-08","path":"docs/downstream/b08-evidence/source-verify.txt","type":"A","reason":"固定源码复核","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"B-04 固定源","authorization":"本任务执行要求 1"},
  {"id":"PATCH-163","ticket":"B-08","path":"docs/downstream/b08-evidence/run.mjs.txt","type":"A","reason":"实验执行记录","status":"delivered-not-DONE","test":"drill-summary.json","removal":"B-35 复审后","upstream":"无下游实验记录","authorization":"本任务要求可复现证据"},
  {"id":"PATCH-164","ticket":"B-08","path":"docs/downstream/b08-evidence/observe.mjs.txt","type":"A","reason":"只读采样执行记录","status":"delivered-not-DONE","test":"real-root-observation.json","removal":"B-35 复审后","upstream":"无下游采样记录","authorization":"本任务要求可复现证据"},
  {"id":"PATCH-165","ticket":"B-08","path":"docs/downstream/b08-evidence/attempts.txt","type":"A","reason":"失败与续执行记录","status":"delivered-not-DONE","test":"b08-acceptance-report.md","removal":"B-35 复审后","upstream":"无下游执行记录","authorization":"本任务要求如实报告"},
  {"id":"PATCH-166","ticket":"B-08","path":"docs/downstream/b08-evidence/guard.txt","type":"A","reason":"最终门禁日志","status":"delivered-not-DONE","test":"exit=0","removal":"B-35 复审后","upstream":"既有 guard","authorization":"本任务执行要求 7"},
  {"id":"PATCH-167","ticket":"B-07","path":"docs/downstream/decisions/B-07.md","type":"A","reason":"webfetch 来源三选一、候选审查与 B-25 默认兜底决策","status":"delivered-not-DONE","test":"node scripts/downstream/verify-patch-ledger.mjs --base fb0fe823539f6d04850f6e34748c01f01f212e1f --explain; docs/downstream/decisions/B-07.md","removal":"B-35 复审后；官方提供 webfetch 或决策重开时由后续票替代","upstream":"v1.7.0 无 webfetch 实现或背书；候选 tag 由 B-35 重新核查","authorization":"本 Work 明确要求 docs/downstream/decisions/B-07.md（按 owner 已批 B-08 同规则）"},
  {"id":"PATCH-168","ticket":"B-05","path":"docs/downstream/b05-evidence/cases.json","type":"A","reason":"PoC 证据","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-169","ticket":"B-05","path":"docs/downstream/b05-evidence/execution.json","type":"A","reason":"PoC 执行证据","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-170","ticket":"B-05","path":"docs/downstream/b05-evidence/tests.txt","type":"A","reason":"PoC 测试证据","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-171","ticket":"B-05","path":"docs/downstream/b05-evidence/trace-apply-gates.jsonl","type":"A","reason":"闸门轨迹","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-172","ticket":"B-05","path":"docs/downstream/b05-evidence/trace-happy.jsonl","type":"A","reason":"主流程轨迹","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-173","ticket":"B-05","path":"docs/downstream/b05-evidence/trace-off-catalog.jsonl","type":"A","reason":"目录外轨迹","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-174","ticket":"B-05","path":"docs/downstream/b05-evidence/trace-out-of-order.jsonl","type":"A","reason":"乱序轨迹","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-175","ticket":"B-05","path":"docs/downstream/b05-evidence/trace-reentry-guard-first.jsonl","type":"A","reason":"重入守卫先加载轨迹","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-176","ticket":"B-05","path":"docs/downstream/b05-evidence/trace-reentry-guard-last.jsonl","type":"A","reason":"重入守卫后加载轨迹","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-177","ticket":"B-05","path":"docs/downstream/b05-evidence/trace-runaway-budget.jsonl","type":"A","reason":"预算轨迹","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-178","ticket":"B-05","path":"docs/downstream/b05-evidence/trace-runaway-no-cap.jsonl","type":"A","reason":"无预算事实轨迹","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-179","ticket":"B-05","path":"docs/downstream/b05-evidence/trace-select-after-read.jsonl","type":"A","reason":"重选轨迹","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-180","ticket":"B-06","path":"docs/downstream/b06-evidence/attempt-01-execution.json","type":"A","reason":"保留首次尝试","status":"delivered-not-DONE","test":"decisions/B-06.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-181","ticket":"B-06","path":"docs/downstream/b06-evidence/attempt-01-tests.txt","type":"A","reason":"保留首次尝试输出","status":"delivered-not-DONE","test":"decisions/B-06.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-182","ticket":"B-06","path":"docs/downstream/b06-evidence/execution.json","type":"A","reason":"UI 执行证据","status":"delivered-not-DONE","test":"decisions/B-06.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-183","ticket":"B-06","path":"docs/downstream/b06-evidence/snapshots.json","type":"A","reason":"UI 快照","status":"delivered-not-DONE","test":"decisions/B-06.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-184","ticket":"B-06","path":"docs/downstream/b06-evidence/terminal-dark-36.ansi.txt","type":"A","reason":"暗色窄屏证据","status":"delivered-not-DONE","test":"decisions/B-06.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-185","ticket":"B-06","path":"docs/downstream/b06-evidence/terminal-dark-80.ansi.txt","type":"A","reason":"暗色宽屏证据","status":"delivered-not-DONE","test":"decisions/B-06.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-186","ticket":"B-06","path":"docs/downstream/b06-evidence/terminal-light-36.ansi.txt","type":"A","reason":"亮色窄屏证据","status":"delivered-not-DONE","test":"decisions/B-06.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-187","ticket":"B-06","path":"docs/downstream/b06-evidence/terminal-light-80.ansi.txt","type":"A","reason":"亮色宽屏证据","status":"delivered-not-DONE","test":"decisions/B-06.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-188","ticket":"B-06","path":"docs/downstream/b06-evidence/tests.txt","type":"A","reason":"UI 测试证据","status":"delivered-not-DONE","test":"decisions/B-06.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-189","ticket":"B-09","path":"docs/downstream/b09-evidence/attempt-02-execution.json","type":"A","reason":"保留尝试记录","status":"delivered-not-DONE","test":"decisions/B-09.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-190","ticket":"B-09","path":"docs/downstream/b09-evidence/attempt-02-tests.txt","type":"A","reason":"保留尝试输出","status":"delivered-not-DONE","test":"decisions/B-09.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-191","ticket":"B-09","path":"docs/downstream/b09-evidence/cases.json","type":"A","reason":"鉴权用例证据","status":"delivered-not-DONE","test":"decisions/B-09.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-192","ticket":"B-09","path":"docs/downstream/b09-evidence/execution.json","type":"A","reason":"鉴权执行证据","status":"delivered-not-DONE","test":"decisions/B-09.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-193","ticket":"B-09","path":"docs/downstream/b09-evidence/tests.txt","type":"A","reason":"鉴权测试证据","status":"delivered-not-DONE","test":"decisions/B-09.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-194","ticket":"B-05","path":"docs/downstream/decisions/B-05.md","type":"A","reason":"事件时序决策","status":"delivered-not-DONE","test":"b05-evidence/tests.txt","removal":"B-35 复审","upstream":"无下游决策","authorization":"§4.3 新增文档"},
  {"id":"PATCH-195","ticket":"B-06","path":"docs/downstream/decisions/B-06.md","type":"A","reason":"保留 UI no-go 与缺口","status":"delivered-not-DONE","test":"b06-evidence/tests.txt","removal":"B-35 复审","upstream":"无下游决策","authorization":"§4.3 新增文档"},
  {"id":"PATCH-196","ticket":"B-09","path":"docs/downstream/decisions/B-09.md","type":"A","reason":"鉴权决策与待评审 DTO","status":"delivered-not-DONE","test":"b09-evidence/tests.txt","removal":"B-35 复审","upstream":"无下游决策","authorization":"§4.3 新增文档"},
  {"id":"PATCH-197","ticket":"B-05","path":"poc/b05-extension-events/events.test.ts","type":"A","reason":"固定字节 PoC 测试","status":"delivered-not-DONE","test":"docs/downstream/ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v1.md"},
  {"id":"PATCH-198","ticket":"B-05","path":"poc/b05-extension-events/faults.ts","type":"A","reason":"固定字节故障注入","status":"delivered-not-DONE","test":"docs/downstream/ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v1.md"},
  {"id":"PATCH-199","ticket":"B-05","path":"poc/b05-extension-events/harness-extension.ts","type":"A","reason":"固定字节 PoC 扩展","status":"delivered-not-DONE","test":"docs/downstream/ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v1.md"},
  {"id":"PATCH-200","ticket":"B-05","path":"poc/b05-extension-events/run.mjs","type":"A","reason":"固定字节 PoC runner","status":"delivered-not-DONE","test":"docs/downstream/ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v1.md"},
  {"id":"PATCH-201","ticket":"B-05","path":"poc/b05-extension-events/trace.ts","type":"A","reason":"固定字节轨迹记录","status":"delivered-not-DONE","test":"docs/downstream/ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v1.md"},
  {"id":"PATCH-202","ticket":"B-06","path":"poc/b06-tui-widgets/run.mjs","type":"A","reason":"固定字节 UI runner","status":"delivered-not-DONE","test":"docs/downstream/ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v1.md"},
  {"id":"PATCH-203","ticket":"B-06","path":"poc/b06-tui-widgets/widget.test.ts","type":"A","reason":"固定字节 UI 测试","status":"delivered-not-DONE","test":"docs/downstream/ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v1.md"},
  {"id":"PATCH-204","ticket":"B-06","path":"poc/b06-tui-widgets/widget.ts","type":"A","reason":"固定字节 UI 原型","status":"delivered-not-DONE","test":"docs/downstream/ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v1.md"},
  {"id":"PATCH-205","ticket":"B-09","path":"poc/b09-model-auth/run.mjs","type":"A","reason":"固定字节鉴权 runner","status":"delivered-not-DONE","test":"docs/downstream/ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v1.md"},
  {"id":"PATCH-206","ticket":"B-09","path":"poc/b09-model-auth/snapshot.test.ts","type":"A","reason":"固定字节鉴权用例","status":"delivered-not-DONE","test":"docs/downstream/ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v1.md"},
  {"id":"PATCH-207","ticket":"B-03","path":"docs/downstream/b03-poc-exception-v1.md","type":"A","reason":"独立复核的十文件版本化记录","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游例外","authorization":"本任务用户裁定及独立复核 work_f73f5338"},
  {"id":"PATCH-208","bytes":7330,"sha256":"24f6c0bfa78c81fb72810cbab605382735f413f9e149f9b623ddd9099f2c12d5","ticket":"B-03","path":"docs/downstream/plan-b-status.md","type":"A","reason":"按用户口径登记状态与跨平台缺口","status":"delivered-not-DONE","test":"ledger-integration-evidence.txt","removal":"B-35 复审","upstream":"无下游状态板","authorization":"本任务要求状态板"},
  {"id":"PATCH-209","ticket":"B-03","path":"docs/downstream/ledger-integration-evidence.txt","type":"A","reason":"整合命令日志与守恒证据","status":"delivered-not-DONE","test":"npm run check:patch-ledger","removal":"B-35 复审","upstream":"无下游日志","authorization":"本任务要求保存实测证据"},
  {"id":"PATCH-210","ticket":"B-06","path":"docs/downstream/b06-evidence/real-check.txt","type":"A","reason":"PTY 轮完整 check 留存","status":"delivered-not-DONE","test":"layers/layer-12-integration.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-211","ticket":"B-06","path":"docs/downstream/b06-evidence/real-conpty-clean-execution.json","type":"A","reason":"最终 PTY 轨迹","status":"delivered-not-DONE","test":"reviews/B-06-evidence-review.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-212","ticket":"B-06","path":"docs/downstream/b06-evidence/real-conpty-clean-screens.json","type":"A","reason":"最终 PTY 屏幕","status":"delivered-not-DONE","test":"reviews/B-06-evidence-review.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-213","ticket":"B-06","path":"docs/downstream/b06-evidence/real-conpty-clean.ansi.txt","type":"A","reason":"最终 PTY 原始输出","status":"delivered-not-DONE","test":"reviews/B-06-evidence-review.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-214","ticket":"B-06","path":"docs/downstream/b06-evidence/real-conpty-execution.json","type":"A","reason":"保留首次 PTY 轨迹","status":"delivered-not-DONE","test":"b06-evidence/real-pty-report.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-215","ticket":"B-06","path":"docs/downstream/b06-evidence/real-conpty-final-execution.json","type":"A","reason":"保留中间 PTY 轨迹","status":"delivered-not-DONE","test":"b06-evidence/real-pty-report.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-216","ticket":"B-06","path":"docs/downstream/b06-evidence/real-conpty-final-screens.json","type":"A","reason":"保留中间 PTY 屏幕","status":"delivered-not-DONE","test":"b06-evidence/real-pty-report.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-217","ticket":"B-06","path":"docs/downstream/b06-evidence/real-conpty-final.ansi.txt","type":"A","reason":"保留中间 PTY 输出","status":"delivered-not-DONE","test":"b06-evidence/real-pty-report.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-218","ticket":"B-06","path":"docs/downstream/b06-evidence/real-conpty-screens.json","type":"A","reason":"保留首次 PTY 屏幕","status":"delivered-not-DONE","test":"b06-evidence/real-pty-report.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-219","ticket":"B-06","path":"docs/downstream/b06-evidence/real-conpty.ansi.txt","type":"A","reason":"保留首次 PTY 输出","status":"delivered-not-DONE","test":"b06-evidence/real-pty-report.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-220","ticket":"B-06","path":"docs/downstream/b06-evidence/real-pty-report.md","type":"A","reason":"真实 PTY 增量结论","status":"delivered-not-DONE","test":"reviews/B-06-evidence-review.md","removal":"B-35 复审","upstream":"无下游报告","authorization":"§4.3 新增文档"},
  {"id":"PATCH-221","ticket":"B-06","path":"docs/downstream/b06-evidence/real-regression.txt","type":"A","reason":"组件回归留存","status":"delivered-not-DONE","test":"b06-evidence/real-pty-report.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-222","ticket":"B-06","path":"docs/downstream/b06-evidence/real-validation.json","type":"A","reason":"PTY 轮哈希与退出码","status":"delivered-not-DONE","test":"reviews/B-06-evidence-review.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-223","ticket":"B-06","path":"docs/downstream/reviews/B-06-evidence-review.md","type":"A","reason":"独立证据复核 ACCEPT","status":"delivered-not-DONE","test":"layers/layer-12-integration.md","removal":"B-35 复审","upstream":"无下游评审","authorization":"§4.3 新增文档"},
  {"id":"PATCH-224","ticket":"B-09","path":"docs/downstream/reviews/B-09-dto-review.md","type":"A","reason":"DTO 独立评审 ACCEPT","status":"delivered-not-DONE","test":"layers/layer-12-integration.md","removal":"B-35 复审","upstream":"无下游评审","authorization":"§4.3 新增文档"},
  {"id":"PATCH-225","ticket":"B-06","path":"poc/b06-tui-widgets/package-lock.json","type":"A","reason":"精确绑定 PTY 依赖锁","status":"delivered-not-DONE","test":"docs/downstream/layers/layer-12-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v2.md"},
  {"id":"PATCH-226","ticket":"B-06","path":"poc/b06-tui-widgets/package.json","type":"A","reason":"精确绑定 PTY 依赖声明","status":"delivered-not-DONE","test":"docs/downstream/layers/layer-12-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v2.md"},
  {"id":"PATCH-227","ticket":"B-06","path":"poc/b06-tui-widgets/pty-extension.ts","type":"A","reason":"精确绑定 PTY 扩展","status":"delivered-not-DONE","test":"docs/downstream/layers/layer-12-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v2.md"},
  {"id":"PATCH-228","ticket":"B-06","path":"poc/b06-tui-widgets/real-pty.mjs","type":"A","reason":"精确绑定 PTY 驱动","status":"delivered-not-DONE","test":"docs/downstream/layers/layer-12-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v2.md"},
  {"id":"PATCH-229","ticket":"B-06","path":"poc/b06-tui-widgets/verify-real-pty.mjs","type":"A","reason":"精确绑定 PTY 断言","status":"delivered-not-DONE","test":"docs/downstream/layers/layer-12-evidence.txt","removal":"B-35 复审","upstream":"无下游 PoC","authorization":"docs/downstream/b03-poc-exception-v2.md"},
  {"id":"PATCH-230","ticket":"B-03","path":"docs/downstream/b03-poc-exception-v2.md","type":"A","reason":"任务 v9 五文件增量例外","status":"delivered-not-DONE","test":"layers/layer-12-evidence.txt","removal":"B-35 复审","upstream":"无下游例外","authorization":"本轮任务 v9 精确字节例外授权"},
  {"id":"PATCH-231","ticket":"B-03","path":"docs/downstream/layers/layer-12-baseline.json","type":"A","reason":"施工前 ledger 与脚本哈希基线","status":"delivered-not-DONE","test":"layers/layer-12-evidence.txt","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-232","ticket":"B-03","path":"docs/downstream/layers/layer-12-evidence.txt","type":"A","reason":"本层原始命令与退出码","status":"delivered-not-DONE","test":"layers/layer-12-integration.md","removal":"B-35 复审","upstream":"无下游证据","authorization":"§4.3 新增文档"},
  {"id":"PATCH-233","ticket":"B-03","path":"docs/downstream/layers/layer-12-integration.md","type":"A","reason":"本层整合报告与剩余缺口","status":"delivered-not-DONE","test":"layers/layer-12-evidence.txt","removal":"B-35 复审","upstream":"无下游报告","authorization":"本任务交付要求"},
  {"id":"PATCH-234","ticket":"B-10","path":"packages/coding-agent/src/extensions/index.ts","type":"M","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:154; no new exception","bytes":938,"sha256":"f25f770cef91c64635beea8eb143de3ff65aaed3887fd22f4ea8ef4c409534d1"},
  {"id":"PATCH-235","ticket":"B-10","path":"scripts/build-coding-agent-bundle.mjs","type":"M","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:154; no new exception","bytes":10227,"sha256":"84892f92b8d7d2663e64f1718b85d70ff7b44e6696b8e0c1a26a12e2badbf713"},
  {"id":"PATCH-236","ticket":"B-10","path":"docs/downstream/b10-evidence/build.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1993,"sha256":"dc25668077a56be998ee310584d309edd7419fbde222757b1c211dfd40bf3a00"},
  {"id":"PATCH-237","ticket":"B-10","path":"docs/downstream/b10-evidence/build.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":2772,"sha256":"2cdae3d88663dae2484cd6eabfaaf278c2ed8e2225db1d15e34eedbcdaa524d4"},
  {"id":"PATCH-238","ticket":"B-10","path":"docs/downstream/b10-evidence/bundle.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":188,"sha256":"75fcdb123ae2a290854881848862661319cf29b12ad56b1fbfb5ef0d77702b27"},
  {"id":"PATCH-239","ticket":"B-10","path":"docs/downstream/b10-evidence/check-final.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1985,"sha256":"5439cad5444af7021b013023971a6f699b4090214f55d19158285e408c175364"},
  {"id":"PATCH-240","ticket":"B-10","path":"docs/downstream/b10-evidence/check-final.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1151,"sha256":"f086e80100505d02796f720333cb66f5fda264d8fc5d2274cd9e4a3227292ee5"},
  {"id":"PATCH-241","ticket":"B-10","path":"docs/downstream/b10-evidence/check.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1985,"sha256":"5439cad5444af7021b013023971a6f699b4090214f55d19158285e408c175364"},
  {"id":"PATCH-242","ticket":"B-10","path":"docs/downstream/b10-evidence/check.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1147,"sha256":"ade9d124c2293a345579fa0610082c07ebc86a86c433e2df49fd2407453e9cc3"},
  {"id":"PATCH-243","ticket":"B-10","path":"docs/downstream/b10-evidence/config-execution.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":330,"sha256":"c7236460be39e2d59a46d7d7da3558269cbe21ea9237ecd5e0b1832a2e78d1e0"},
  {"id":"PATCH-244","ticket":"B-10","path":"docs/downstream/b10-evidence/config-screen.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":881,"sha256":"00225b70e2399543c4147a1af581fee832f8230229b9576bf1c40dbb18a78877"},
  {"id":"PATCH-245","ticket":"B-10","path":"docs/downstream/b10-evidence/config.ansi.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1149,"sha256":"32d982a79b3af4063f90cd7148eaf115948731b2337742780c92de8c240c6ce2"},
  {"id":"PATCH-246","ticket":"B-10","path":"docs/downstream/b10-evidence/config.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":2010,"sha256":"14fbd8e22cffcc9c4e75b3d0ded9a255e4181f2479c3c6dac86b3b20b90ea213"},
  {"id":"PATCH-247","ticket":"B-10","path":"docs/downstream/b10-evidence/config.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1123,"sha256":"9df218e7211bbdc7ff72f94dc34342614765765cf64781a918bab483bd105f04"},
  {"id":"PATCH-248","ticket":"B-10","path":"docs/downstream/b10-evidence/diff-guard.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":2033,"sha256":"c9c8758d49ac9c951dc5f90cfe05d99d6998ad5c1112398f6a2e084dac936bb6"},
  {"id":"PATCH-249","ticket":"B-10","path":"docs/downstream/b10-evidence/diff-guard.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":4405,"sha256":"24c3a823aa3a2d5db132cd96a5eca8f056e98e418f9b9a5cb921c57dc57affb1"},
  {"id":"PATCH-250","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/after.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":51348,"sha256":"941ed2e9856640a0f1ad355e329b7bc6530111ae57b89fb97254c72eb3ec369c"},
  {"id":"PATCH-251","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/before.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":93974,"sha256":"9817c19181b97ee088e7560cc8ff200a544b1ff77c9c0b428f378571babb62eb"},
  {"id":"PATCH-252","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/build.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":188,"sha256":"fc9b3470973f9b948f590c9e2f4d54c9448f4a3097744a498dac536f4a95da2c"},
  {"id":"PATCH-253","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/build.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":3006,"sha256":"54d30c5f51a07f6dfe0c1ff9d03fa7f5d92b1f43b7617336d78af976906c0ec1"},
  {"id":"PATCH-254","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/capture.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":4068,"sha256":"3915e46e8e7ba493c22e7930f4d0e03b44a5f91468b75b43a52468405b58c382"},
  {"id":"PATCH-255","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/check.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":180,"sha256":"a7f6b18f2bef54564d40b47b941818bed1e53fd60b8551904cf3c08529e31b52"},
  {"id":"PATCH-256","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/check.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1176,"sha256":"34edae99e0275890acae07b2962368de312dda07eb6dc39c00dcf67cc3f6129e"},
  {"id":"PATCH-257","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/cleanup-baseline.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1927977,"sha256":"abc97356a8c96e6c75a70cbaab5891f44b6f41ded1eb46f84e8a356638f1442c"},
  {"id":"PATCH-258","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/cleanup-build.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":2929,"sha256":"a39394276b7554bd36326e983b01b3809b3440757279b3b84674f4f07b0c656f"},
  {"id":"PATCH-259","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/cleanup-check.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1099,"sha256":"95651f0b85272d22fc7978f408d96906afad59b6f5e1d8d8a957f2f4e38a3dfa"},
  {"id":"PATCH-260","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/cleanup-commands.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":720,"sha256":"3b9d5dfbe893324783be1e7eb0e753edc117d98cbbaea9adcc2d1c0388aaf983"},
  {"id":"PATCH-261","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/cleanup-inventory.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":346308,"sha256":"2a545232936d1d46dc41665d0d3c8a7f7f2cd4f659d3775c97669fdd4079ae7e"},
  {"id":"PATCH-262","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/cleanup-post.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":567611,"sha256":"49efd91f51aa09644318d57911995ddb41e40bad96f755714778acb575a3a703"},
  {"id":"PATCH-263","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/cleanup-run.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":12963,"sha256":"0022665594faea7ef8400c680d8749f2d60f9bdbaabd8faf6e24a56bb24462db"},
  {"id":"PATCH-264","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/diff-guard.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":243,"sha256":"475c6df09550ee261013485342cef3d9b2c6a6bd72eea838b4cc3401cef0e81e"},
  {"id":"PATCH-265","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/diff-guard.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":152331,"sha256":"a3fb4d5f25ae18612dc0351a5d83f3183938c10f4908ac1c441fa29b0fc10dcc"},
  {"id":"PATCH-266","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/final-diff-guard.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":508,"sha256":"56765c34730c7da4590d24b0d0419ad9aa4e8109fc82e3e6ab567b926b6de3ea"},
  {"id":"PATCH-267","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/final-diff-guard.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":153692,"sha256":"b835c4b0cb8745796759ff774556d1dacd22a5811db2124efa6211d1a4ad95ee"},
  {"id":"PATCH-268","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/final-guard.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":476,"sha256":"e0cb3bef0073d6467c11a791494ca743e9a4d5abd3e43de48fa5dd4d69f9a48c"},
  {"id":"PATCH-269","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/final-guard.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":153364,"sha256":"b497793fa0d9d19d0e0eb034386e5a0c00be2889a17605485231ec44279f50ff"},
  {"id":"PATCH-270","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/final-integrity.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":8285,"sha256":"d1bdc53ec1dba7686553d527eb53c0211b03d356498559ab961cedffac900464"},
  {"id":"PATCH-271","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/finalize.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":4549,"sha256":"dd54f871d8f2d2f45c35fa182dca6d007b4793382634034af5d69e995558d3cf"},
  {"id":"PATCH-272","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/guard.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":206,"sha256":"f1c54959fe20b332c62df8f512cc0bece1e2c9c1756811d636841523319b98a7"},
  {"id":"PATCH-273","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/guard.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":152027,"sha256":"fd550b33be8c6b4b0a91253323f6d7daed20d0ef8c6080a8ca24c293f1cbe555"},
  {"id":"PATCH-274","ticket":"B-10","path":"docs/downstream/b10-evidence/guard.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":2011,"sha256":"bc83e892822ea03145d9afa9a75c8cc2e09e1b342596ead2d632d8cf58ee6f7b"},
  {"id":"PATCH-275","ticket":"B-10","path":"docs/downstream/b10-evidence/guard.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":18476,"sha256":"775d3da6a64aa10b0ce942f9b0735c52692811d61c30db550b8f6dcca7d26f3a"},
  {"id":"PATCH-276","ticket":"B-10","path":"docs/downstream/b10-evidence/review/after.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":155892,"sha256":"831a68f7ba93f09b9ed9036d67b184aee05a46ca63d6306ce9cb143c20bae51b"},
  {"id":"PATCH-277","ticket":"B-10","path":"docs/downstream/b10-evidence/review/analysis.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":961,"sha256":"e07533c880387eeacb97e6f7b160f2d79770911f63c52d8fe5e83776430f4a23"},
  {"id":"PATCH-278","ticket":"B-10","path":"docs/downstream/b10-evidence/review/analyze.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":4430,"sha256":"213a0af73098bd774dc8bddb4dd36c611b187dc4150d62fb630588f31a10a2b9"},
  {"id":"PATCH-279","ticket":"B-10","path":"docs/downstream/b10-evidence/review/audit.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":4955,"sha256":"d1fcc479b16fbb902d2f882346ddaf68bf429189bf98ee7996409915c0b32c0c"},
  {"id":"PATCH-280","ticket":"B-10","path":"docs/downstream/b10-evidence/review/baseline-keys.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":156,"sha256":"8451688105ad038b83f9336bb3c96e988077bbbb964a7b02a11ea486fa83fa10"},
  {"id":"PATCH-281","ticket":"B-10","path":"docs/downstream/b10-evidence/review/before.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":52788,"sha256":"9fb52ceb8d6266bfa79401dd915de1ed071ffafebed8108a7d9a70bee5dc8fc1"},
  {"id":"PATCH-282","ticket":"B-10","path":"docs/downstream/b10-evidence/review/build.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":116,"sha256":"c05fcea536fa07ba3f6bbcd497abc7305a1d3c80b6c67a177df316a59bd15ed2"},
  {"id":"PATCH-283","ticket":"B-10","path":"docs/downstream/b10-evidence/review/build.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":2868,"sha256":"145bde7fcea6cd287718454a328e2634a901ffde7af430273e898c5b6ad60332"},
  {"id":"PATCH-284","ticket":"B-10","path":"docs/downstream/b10-evidence/review/bundle.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":188,"sha256":"75fcdb123ae2a290854881848862661319cf29b12ad56b1fbfb5ef0d77702b27"},
  {"id":"PATCH-285","ticket":"B-10","path":"docs/downstream/b10-evidence/review/check.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":108,"sha256":"c376a4e423b14d96d311087460c1d880b0ceb065212c14a03ace1fea05225982"},
  {"id":"PATCH-286","ticket":"B-10","path":"docs/downstream/b10-evidence/review/check.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1046,"sha256":"479a27c99aedfd2ff0855b295dab61bcb7448828d883753e089b91d02911d9b6"},
  {"id":"PATCH-287","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-execution.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":330,"sha256":"c7236460be39e2d59a46d7d7da3558269cbe21ea9237ecd5e0b1832a2e78d1e0"},
  {"id":"PATCH-288","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-replay-v2.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":3311,"sha256":"dca3645b6876e8ec34b692f079fb9d01d4174fe9dc4772f5a00fd03f22b42298"},
  {"id":"PATCH-289","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-replay.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":3323,"sha256":"34f3304736f0ef94a41a8a4737b36bfb9925ec65ded70fe2a28e44907641f2a5"},
  {"id":"PATCH-290","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-retry.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":93,"sha256":"3850c40c2b7fd3f1aadfbc9a45ca176d759412bfd68fc71523100c1611f7d1d7"},
  {"id":"PATCH-291","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-retry.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":993,"sha256":"395186c8ae885a5f858037c085a4b9e083d181840af7f2797d55243139b52ac5"},
  {"id":"PATCH-315","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-screen.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":881,"sha256":"00225b70e2399543c4147a1af581fee832f8230229b9576bf1c40dbb18a78877"},
  {"id":"PATCH-316","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config.ansi.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1149,"sha256":"0b72bd506427c23e65611c55c74c17afd718048055dec7bdc40e21ee00dbe275"},
  {"id":"PATCH-317","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":153,"sha256":"d22c886fe50b414ccce6e85e575b2174b4d8c70d50702b2e0b9d33ecfbe91b21"},
  {"id":"PATCH-318","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1136,"sha256":"d4a209c42c635e9c9e0bd59833f5c3ff115901729711067191cfb01f61496400"},
  {"id":"PATCH-319","ticket":"B-10","path":"docs/downstream/b10-evidence/review/diff-guard.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":166,"sha256":"e347b35e3db654672f1b8be0f6b75cf0924758534b5a0a01e04f51f512fd9447"},
  {"id":"PATCH-320","ticket":"B-10","path":"docs/downstream/b10-evidence/review/diff-guard.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":137604,"sha256":"fde68394dba8e3c3b2053fc38e6ef3c5e1ee513110e4a3ee754f144fa03516b8"},
  {"id":"PATCH-321","ticket":"B-10","path":"docs/downstream/b10-evidence/review/final-integrity.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":696,"sha256":"5707577946d353c4ffdb518a1a023a0c971c94a9cd22b429c26bc632787c4788"},
  {"id":"PATCH-322","ticket":"B-10","path":"docs/downstream/b10-evidence/review/final-inventory.tsv","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":122496,"sha256":"7190cb1cd58de7bc7c3a8b9065bd6c71f07c384b6fd6329fe09c0eb61e2e3b70"},
  {"id":"PATCH-323","ticket":"B-10","path":"docs/downstream/b10-evidence/review/finalize.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":3878,"sha256":"9a9e05aa0dc0c2fdf193d44a4e9f8663d19ff1fcf7cbabb2c49fdce2a693bef2"},
  {"id":"PATCH-324","ticket":"B-10","path":"docs/downstream/b10-evidence/review/frozen-final.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":2269,"sha256":"46fa46ecb5dccb06d911704fc331d8a5166edd83f8d02c97bfee1ec62a5707ee"},
  {"id":"PATCH-325","ticket":"B-10","path":"docs/downstream/b10-evidence/review/frozen.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":2269,"sha256":"d46648bcb4d7243c158eccd1059c1f2993cd65b878aa0ce4bb0ffe770f0a2d3d"},
  {"id":"PATCH-326","ticket":"B-10","path":"docs/downstream/b10-evidence/review/guard.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":134,"sha256":"7e4c8fbb5af220b03937eaf7547d5a0b1aa449e9e886ac5b985b26d7d9e292a5"},
  {"id":"PATCH-327","ticket":"B-10","path":"docs/downstream/b10-evidence/review/guard.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":137348,"sha256":"af8ab6fd30afc7c8fef6ea72e77136ab198bcd06d6eb1e9f1a91133a6cb88146"},
  {"id":"PATCH-328","ticket":"B-10","path":"docs/downstream/b10-evidence/review/historical-verdicts-expanded.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":163309,"sha256":"08ce967b32998e7d8a5dd59f43926242c541a27c4fd0905c4f21deb0cae9739a"},
  {"id":"PATCH-329","ticket":"B-10","path":"docs/downstream/b10-evidence/review/historical-verdicts.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":2585,"sha256":"2808f56b0a2ab0cfae188647feaf162f75ae85eb1b22e37737e46c765e36be1b"},
  {"id":"PATCH-330","ticket":"B-10","path":"docs/downstream/b10-evidence/review/implementation-evidence-summary.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":23875,"sha256":"ce67661ad583107573964af143f8f896e604816a3518a90c1963be4b165811f6"},
  {"id":"PATCH-331","ticket":"B-10","path":"docs/downstream/b10-evidence/review/inventory-original.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":80949,"sha256":"d740ab4619859015784cced76b0e827071d5d4e03425d1378afd6c7014fb1243"},
  {"id":"PATCH-332","ticket":"B-10","path":"docs/downstream/b10-evidence/review/inventory-original.tsv","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":47208,"sha256":"835ec8d4948b466cd65250799c5bbb2e301cd665eb6d6a49c5b0cf21f0ea0580"},
  {"id":"PATCH-333","ticket":"B-10","path":"docs/downstream/b10-evidence/review/ledger-summary.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":200,"sha256":"2fd299af6e7c32d87dfc5cf5d6e5ebdae73dc488559b071a7b08fc0f6c523bd5"},
  {"id":"PATCH-334","ticket":"B-10","path":"docs/downstream/b10-evidence/review/replay-cli.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":804,"sha256":"3f2d69b46f141dd1f9bf854bebafcf634985fad8084f9a7ab8c172ba1690d1cc"},
  {"id":"PATCH-335","ticket":"B-10","path":"docs/downstream/b10-evidence/review/report-retry.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":710,"sha256":"b14eb3586aac15ac921887752bdcba5ac20535034778513ebe51ccda505ca2ce"},
  {"id":"PATCH-336","ticket":"B-10","path":"docs/downstream/b10-evidence/review/report-retry.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":21,"sha256":"dc56f3b979677b2103215dc76c8276531807dbd6614cacc5856cf36cd514c812"},
  {"id":"PATCH-337","ticket":"B-10","path":"docs/downstream/b10-evidence/review/report-v2.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":14519,"sha256":"1f1174557acf77d3215f6f8f947b9866adba92f317ee5b5ea87c765a8693ff6d"},
  {"id":"PATCH-338","ticket":"B-10","path":"docs/downstream/b10-evidence/review/report.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":14504,"sha256":"4a24fbf339d8299d1865a1fc7832a7df0ca0f34f9f2a24559f3f7104cab9032e"},
  {"id":"PATCH-339","ticket":"B-10","path":"docs/downstream/b10-evidence/review/sensitive-scan.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":120,"sha256":"4f0ddffe56ee42b13d71e0c3855fbead897fb9608bcc01ac86b5110a33b70d9f"},
  {"id":"PATCH-340","ticket":"B-10","path":"docs/downstream/b10-evidence/review/source-diff.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":4903,"sha256":"b46f45aecba0d23b849382ae84bb64c401f5e263d6aaa6f00705af6a3fc0d9ba"},
  {"id":"PATCH-341","ticket":"B-10","path":"docs/downstream/b10-evidence/review/tests.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":115,"sha256":"031de239708694f170bb45cbf335e82afb277188ab330d158a58b833c0af1b00"},
  {"id":"PATCH-342","ticket":"B-10","path":"docs/downstream/b10-evidence/review/tests.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":580,"sha256":"9edbffd81b1a98c18e518ed4c497b9d8794db36c85c68b5536b495d299e1a7cc"},
  {"id":"PATCH-343","ticket":"B-10","path":"docs/downstream/b10-evidence/tests-01.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1992,"sha256":"da477d5efe2085b19ce4a811f2b4a28d85f8da9c89a187a63752905e39f1f876"},
  {"id":"PATCH-344","ticket":"B-10","path":"docs/downstream/b10-evidence/tests-01.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1454,"sha256":"b930f9072a059de5233e097eb28b1ad9ebef4b25ed9d2fe4739055d062ed43f2"},
  {"id":"PATCH-345","ticket":"B-10","path":"docs/downstream/b10-evidence/tests-02.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1992,"sha256":"db0049bfc286b4e207bf982199af13acd69c7b656dfde97ecb4905306a355f48"},
  {"id":"PATCH-346","ticket":"B-10","path":"docs/downstream/b10-evidence/tests-02.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":693,"sha256":"b845a918aad684be55483c26df60b53843e48f2190945a6eed2b01f7ae65cf06"},
  {"id":"PATCH-347","ticket":"B-10","path":"docs/downstream/b10-evidence/tests-final.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1992,"sha256":"db0049bfc286b4e207bf982199af13acd69c7b656dfde97ecb4905306a355f48"},
  {"id":"PATCH-348","ticket":"B-10","path":"docs/downstream/b10-evidence/tests-final.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":693,"sha256":"8f3c7ca409e62cb84a8906cc430e575d41fed55b2b5704bfd48dcae50b70264e"},
  {"id":"PATCH-349","ticket":"B-10","path":"docs/downstream/b10-implementation-report.md","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":9619,"sha256":"a5f347dafafb553c3c70cb6f075bcaa533f9c1930f863ccd6fec489ba43497a6"},
  {"id":"PATCH-350","ticket":"B-10","path":"docs/downstream/gap-register-2026-12-03.md","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":11627,"sha256":"3cc965f2f93f325192029644e1d14b4b59bc91769d48c69a8c66b3fd19e34d2a"},
  {"id":"PATCH-351","ticket":"B-10","path":"docs/downstream/reviews/B-10-implementation-review.md","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":53319,"sha256":"e8699db2ff10739466dcc92cca3d540485282003befe83d9ad5a1ad546a23a64"},
  {"id":"PATCH-352","ticket":"B-10","path":"packages/coding-agent/src/extensions/harness/downstream/index.ts","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":6196,"sha256":"cd04d7b1133769c7f96dae28c4f373cc4bcb774e954ad50044b91f864c704aea"},
  {"id":"PATCH-353","ticket":"B-10","path":"packages/coding-agent/src/extensions/harness/downstream/package.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":224,"sha256":"0f01977f5db878bcac910d885bd7e188ee46b1114e4a1cad9ad5c5225ea9005a"},
  {"id":"PATCH-354","ticket":"B-10","path":"packages/coding-agent/src/extensions/harness/index.ts","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":116,"sha256":"4c2d33b39dd9d921d4f52d6c9f74999305389c616acd0f9285a0fbbdf391a50b"},
  {"id":"PATCH-355","ticket":"B-10","path":"scripts/downstream/b10-config.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":3325,"sha256":"fe37b64f9bda0b591bf369f695e3da6484d6fc7017bf702dc4ffe00dc0348cdc"},
  {"id":"PATCH-356","ticket":"B-10","path":"scripts/downstream/b10-run.mjs","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":2165,"sha256":"498e187a4fc6730c1fbe7fa02efdd15536872ed2bf48289c9f09fc9938d05e61"},
  {"id":"PATCH-357","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/cleanup-registration.json","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":23749,"sha256":"437a07eb135d2cdb84f820eb73d7e259b9713695e8b4d9b3bed4e650a4fe3621"},
  {"id":"PATCH-358","ticket":"B-10","path":"docs/downstream/b10-evidence/governance/cleanup-guards.txt","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":46340,"sha256":"e7ddb00ccc65767227652aad92a36bd7057004b47251f4b848fffb76da65850c"},
  {"id":"PATCH-359","ticket":"B-10","path":"packages/coding-agent/test/harness-extension.test.ts","type":"A","reason":"Owner v3 exact bytes","status":"delivered-not-DONE","test":"test:harness; v3 negative tests","removal":"B-35 review","upstream":"v1.7.0","authorization":"docs/downstream/b03-harness-test-exception-v3.md","bytes":3476,"sha256":"fae4f5dbf87b9222b19ae44dbbe765087afed68e206b07cd8dcf2cc3b430c597"},
  {"id":"PATCH-360","bytes":781,"sha256":"fe42e9b89df485c8c8e8ac11c262c588c2a8685c167a67e8f86f27efafb7a098","ticket":"B-10","path":"docs/downstream/b03-harness-test-exception-v3.md","type":"A","reason":"Owner v3 binding record","status":"delivered-not-DONE","test":"v3 negative tests","removal":"B-35 review","upstream":"v1.7.0","authorization":"REQ-CON-B10-V3-EXCEPTION"},
  {"id":"PATCH-361","bytes":284376,"sha256":"e6dc36092fee50d5c44c85e1c67c35c43dac62c141ca6297e3e632b8d7c2861f","ticket":"B-10","path":"docs/downstream/b10-evidence/v3-exception/baseline.json","type":"A","reason":"Pre-edit baseline","status":"delivered-not-DONE","test":"v3 comparison","removal":"B-35 review","upstream":"v1.7.0","authorization":"Task evidence"},
  {"id":"PATCH-362","bytes":5243,"sha256":"df3c3c54edadb3b395e9d00b2d820b4a8356d82d982faa3516d43f1394a61e5b","ticket":"B-10","path":"docs/downstream/b10-evidence/v3-exception/implementation-report.md","type":"A","reason":"Implementation evidence","status":"delivered-not-DONE","test":"v3 verification","removal":"B-35 review","upstream":"v1.7.0","authorization":"Task evidence"},
  {"id":"PATCH-363","bytes":23597,"sha256":"de63318d5422d12608cee6f93b39812c33c571410aac88f167f9e90540ff8555","ticket":"B-10","path":"docs/downstream/b10-evidence/v3-exception/guard-diff-guard.txt","type":"A","reason":"Guard output","status":"delivered-not-DONE","test":"guard exit","removal":"B-35 review","upstream":"v1.7.0","authorization":"Task evidence"},
  {"id":"PATCH-364","bytes":23785,"sha256":"52a430831980eded62410be155037e58449229f252f3b3e2111626dc7f771075","ticket":"B-10","path":"docs/downstream/b10-evidence/v3-exception/guard-check-patch-ledger.txt","type":"A","reason":"Guard output","status":"delivered-not-DONE","test":"guard exit","removal":"B-35 review","upstream":"v1.7.0","authorization":"Task evidence"},
  {"id":"PATCH-365","bytes":691374,"sha256":"5c3b595cda71d101e4dbb6b9a6f7310a02bda5aa6e5b7d8e7babee5321cd5a16","ticket":"B-10","path":"docs/downstream/b10-evidence/v3-exception/negative-tests.txt","type":"A","reason":"Isolated negative tests","status":"delivered-not-DONE","test":"node --test scripts/downstream/verify-patch-ledger.test.mjs","removal":"B-35 review","upstream":"v1.7.0","authorization":"Task evidence"},
  {"id":"PATCH-366","bytes":2701,"sha256":"cbab81e7c3992d7053591ca68e98b9b41f15120b99f5c2059479cd9dc22f4459","ticket":"B-10","path":"docs/downstream/b10-evidence/v3-exception/build-offline.txt","type":"A","reason":"Build output","status":"delivered-not-DONE","test":"build:offline","removal":"B-35 review","upstream":"v1.7.0","authorization":"Task evidence"},
  {"id":"PATCH-367","bytes":1080,"sha256":"78b6d6e2cd6183343e779d3a1032b79aafed2cad59c8ae880d9ac010dde6ab20","ticket":"B-10","path":"docs/downstream/b10-evidence/v3-exception/full-check.txt","type":"A","reason":"Full check output","status":"delivered-not-DONE","test":"npm run check","removal":"B-35 review","upstream":"v1.7.0","authorization":"Task evidence"},
  {"id":"PATCH-368","bytes":1131,"sha256":"01264990935a4fc7803099bbbac8cb4d6e1aca7d621e249fb1fa5bd3d8ea92f1","ticket":"B-10","path":"docs/downstream/b10-evidence/v3-exception/frozen-file-hashes.txt","type":"A","reason":"Protected hashes","status":"delivered-not-DONE","test":"SHA-256 comparison","removal":"B-35 review","upstream":"v1.7.0","authorization":"Task evidence"},
  {"id":"PATCH-369","bytes":626,"sha256":"7328c8792142f87d1cc2b66abe89d7a8031a7678e98756eb4e6074ed0ca85b65","ticket":"B-10","path":"docs/downstream/b10-evidence/v3-exception/test-harness.txt","type":"A","reason":"Harness contract output","status":"delivered-not-DONE","test":"test:harness","removal":"B-35 review","upstream":"v1.7.0","authorization":"Task evidence"},
  {"id":"PATCH-370","ticket":"B-10","path":"docs/downstream/reviews/B-10-v3-exception-review.md","type":"A","reason":"Independent v3 review report registration; no scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/v3-exception/closure-report.md","removal":"B-35 review; preserve historical evidence","upstream":"v1.7.0 downstream evidence","authorization":"Existing independent docs/downstream addition predicate; task closure scope","bytes":9809,"sha256":"12f805c7e6c33fbe1f46d2d8146044270ee572a9919d07c3e91717e76927f5cb"},
  {"id":"PATCH-371","ticket":"B-10","path":"docs/downstream/b10-evidence/v3-exception/closure-report.md","type":"A","reason":"Closure report; not owner signoff","status":"delivered-not-DONE","test":"Dual guards; closure audit","removal":"B-35 review; preserve historical evidence","upstream":"v1.7.0 downstream evidence","authorization":"Existing independent docs/downstream addition predicate; task closure scope","bytes":6169,"sha256":"e89f195a5136993f82e6fbc2fa8154eb72c2b97194b60ac5b8acab9e6c3a87ec"},
  {"id":"PATCH-372","ticket":"B-10","path":"docs/downstream/b10-evidence/v3-exception/closure-guards.txt","type":"A","reason":"Final dual guard raw output","status":"delivered-not-DONE","test":"Dual guards; closure audit","removal":"B-35 review; preserve historical evidence","upstream":"v1.7.0 downstream evidence","authorization":"Existing independent docs/downstream addition predicate; task closure scope","bytes":47815,"sha256":"346cf96fc82c8c7433e09c6582bc9403f05eabc9d6f6dc2c279ecba45484e7a4"},
  {"id":"PATCH-373","ticket":"B-11","path":"docs/downstream/b11-implementation-report.md","type":"A","reason":"B-11 delivery registration","status":"delivered-not-DONE","test":"docs/downstream/reviews/B-11-B-12-review.md","removal":"B-35 review; preserve evidence","upstream":"v1.7.0 downstream delivery","authorization":"Existing independent addition predicate; no new exception","bytes":10882,"sha256":"04f0cd3899fb030aab027e97051f778d006c9243fa4ec5764c93b07f24ae1eb6"},
  {"id":"PATCH-374","ticket":"B-12","path":"docs/downstream/b12-implementation-report.md","type":"A","reason":"B-12 delivery registration","status":"delivered-not-DONE","test":"docs/downstream/reviews/B-11-B-12-review.md","removal":"B-35 review; preserve evidence","upstream":"v1.7.0 downstream delivery","authorization":"Existing independent addition predicate; no new exception","bytes":10667,"sha256":"fe2bd8657f1d10efc609ab2005d76a709f64bb43b90e014b38c6dbdc04854034"},
  {"id":"PATCH-375","ticket":"B-12","path":"docs/downstream/reviews/B-11-B-12-review.md","type":"A","reason":"Shared independent B-11/B-12 review registration","status":"delivered-not-DONE","test":"docs/downstream/b11-b12-evidence/closure-report.md","removal":"B-35 review; preserve evidence","upstream":"v1.7.0 downstream evidence","authorization":"Existing independent addition predicate; no new exception","bytes":16630,"sha256":"55e8dc6ad51e5978f95997416c9843ee96213f991e9e2daab9a652daf1b2daa2"},
  {"id":"PATCH-376","ticket":"B-12","path":"packages/coding-agent/src/extensions/harness/downstream/binding.test.mjs","type":"A","reason":"B-12 binding contracts registration","status":"delivered-not-DONE","test":"docs/downstream/reviews/B-11-B-12-review.md","removal":"B-35 replay review","upstream":"v1.7.0 downstream delivery","authorization":"Existing independent src/extensions/harness addition predicate; not B-10 v3","bytes":7466,"sha256":"9ea47e7294b6485bf8394317edfb1994938d46cfd0ec08ddabad0ab2f475d09c"},
  {"id":"PATCH-377","ticket":"B-12","path":"packages/coding-agent/src/extensions/harness/downstream/binding.ts","type":"A","reason":"B-12 binding implementation registration","status":"delivered-not-DONE","test":"docs/downstream/reviews/B-11-B-12-review.md","removal":"B-35 replay review","upstream":"v1.7.0 downstream delivery","authorization":"Existing independent src/extensions/harness addition predicate; no new exception","bytes":2928,"sha256":"c73af0c96dd5525c598bf98a2d25a7584c2cef621619ca4cff75d33841323d3f"},
  {"id":"PATCH-378","ticket":"B-11","path":"packages/coding-agent/src/extensions/harness/l3-client/README.md","type":"A","reason":"B-11 client usage registration","status":"delivered-not-DONE","test":"docs/downstream/reviews/B-11-B-12-review.md","removal":"B-35 replay review","upstream":"v1.7.0 downstream delivery","authorization":"Existing independent src/extensions/harness addition predicate; no new exception","bytes":4207,"sha256":"289ebd872077d863e6e34611b20fb59a79d79b59497f6aca074a9706b24196b3"},
  {"id":"PATCH-379","ticket":"B-11","path":"packages/coding-agent/src/extensions/harness/l3-client/client.test.mjs","type":"A","reason":"B-11 client tests registration","status":"delivered-not-DONE","test":"docs/downstream/reviews/B-11-B-12-review.md","removal":"B-35 replay review","upstream":"v1.7.0 downstream delivery","authorization":"Existing independent src/extensions/harness addition predicate; not B-10 v3","bytes":10326,"sha256":"aed71c6189dec5c24cd81a76cf9adddf90ed947a28d06f425595956edd08ce73"},
  {"id":"PATCH-380","ticket":"B-11","path":"packages/coding-agent/src/extensions/harness/l3-client/index.ts","type":"A","reason":"B-11 client implementation registration","status":"delivered-not-DONE","test":"docs/downstream/reviews/B-11-B-12-review.md","removal":"B-35 replay review","upstream":"v1.7.0 downstream delivery","authorization":"Existing independent src/extensions/harness addition predicate; no new exception","bytes":5849,"sha256":"c6d9032e7aedb0e784895f953eea0e55a50caef820856a89b37c4f256996fe4d"},
  {"id":"PATCH-381","ticket":"B-11","path":"packages/coding-agent/src/extensions/harness/l3-client/package.json","type":"A","reason":"B-11 client package registration","status":"delivered-not-DONE","test":"docs/downstream/reviews/B-11-B-12-review.md","removal":"B-35 replay review","upstream":"v1.7.0 downstream delivery","authorization":"Existing independent src/extensions/harness addition predicate; no new exception","bytes":204,"sha256":"99313bebf9a12c84b0f3c797180fa701a3506f8f077c65ae8b763df51f329a6d"},
  {"id":"PATCH-382","ticket":"B-12","path":"docs/downstream/b11-b12-evidence/build-offline.txt","type":"A","reason":"Shared B-11/B-12 closure build evidence","status":"delivered-not-DONE","test":"npm run build:offline","removal":"B-35 review; preserve evidence","upstream":"v1.7.0 downstream evidence","authorization":"Existing independent docs/downstream addition predicate; task evidence scope","bytes":2711,"sha256":"f742852fa2f13bc5c9ef7d1dc5cdcc9782c3b662cda75db461b8eb0ce70c6cbe"},
  {"id":"PATCH-383","ticket":"B-12","path":"docs/downstream/b11-b12-evidence/full-check.txt","type":"A","reason":"Shared B-11/B-12 closure full check evidence","status":"delivered-not-DONE","test":"npm run check","removal":"B-35 review; preserve evidence","upstream":"v1.7.0 downstream evidence","authorization":"Existing independent docs/downstream addition predicate; task evidence scope","bytes":1090,"sha256":"52f38dbd00c0ccbd8d85a6e1f5874a6d330e7217b6e50c656c5ce7df7592448d"},
  {"id":"PATCH-384","ticket":"B-12","path":"docs/downstream/b11-b12-evidence/closure-report.md","type":"A","reason":"Shared B-11/B-12 governance closure report; not signoff","status":"delivered-not-DONE","test":"Dual guards; closure audit","removal":"B-35 review; preserve evidence","upstream":"v1.7.0 downstream evidence","authorization":"Existing independent docs/downstream addition predicate; task evidence scope","bytes":6727,"sha256":"42a7d327350228836fd18e7a368e07dcde306666bda83f5059d177cff04976ed"},
  {"id":"PATCH-385","ticket":"B-12","path":"docs/downstream/b11-b12-evidence/closure-guards.txt","type":"A","reason":"Shared B-11/B-12 final dual guard raw output","status":"delivered-not-DONE","test":"Dual guards; closure audit","removal":"B-35 review; preserve evidence","upstream":"v1.7.0 downstream evidence","authorization":"Existing independent docs/downstream addition predicate; task evidence scope","bytes":49493,"sha256":"2841fb339c193e6fdf37b2a929fa0fce76fc10129a643a3eae6ba3b23e616030"},
  {"id":"PATCH-386","ticket":"B-13","path":"docs/downstream/b13-implementation-report.md","type":"A","reason":"Exact delivery registration","status":"delivered-not-DONE","test":"B-13 scoped tests; dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":16883,"sha256":"d3d44fd431056b901212b2fb8254131940c88705dfc1f722486901c3028b1acb"},
  {"id":"PATCH-387","ticket":"B-13","path":"docs/downstream/reviews/B-13-review.md","type":"A","reason":"Exact review registration, historical REVISE retained","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":19640,"sha256":"edb633d035c9323bfedf963f23b52940242e353ba6c820000e67b1cdbb4edcd7"},
  {"id":"PATCH-388","ticket":"B-13","path":"packages/coding-agent/src/extensions/harness/downstream/ask-user.ts","type":"A","reason":"Exact delivery registration","status":"delivered-not-DONE","test":"B-13 scoped tests","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope; existing addition predicate","bytes":3446,"sha256":"6000b455dec2b24786ca0af7578236994183201888582d59489073d4c353aea8"},
  {"id":"PATCH-389","ticket":"B-13","path":"packages/coding-agent/test/harness-ask-user.test.ts","type":"A","reason":"Owner v4 exact binding","status":"delivered-not-DONE","test":"B-13 scoped tests; v4 negatives","removal":"B-35 review","upstream":"v1.7.0","authorization":"docs/downstream/b03-harness-test-exception-v4.md","bytes":10502,"sha256":"4d42b7b4f57f840707fc65e0d1c774a29fedb112856282d740bfa099c86e1fa0"},
  {"id":"PATCH-390","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/after.json","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":3896,"sha256":"8a0acec5c613f959dbf0d7b4b5aabeb050da0a3a71c91e1a5456036f4f9d8b6a"},
  {"id":"PATCH-391","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/before.json","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":4322,"sha256":"ba681a6fa5d7be6141abac1036ec9a7ce124ead560f819f43b0c26fd602014b9"},
  {"id":"PATCH-392","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/build.json","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":81,"sha256":"a6504ad34c157d3b1b8dd1df36f416127eff3ea87ae2d57ffc7c7e3e2028e55a"},
  {"id":"PATCH-393","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/build.txt","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":2691,"sha256":"eaa16b4505abfa8c16b2c4e63ba34b1bc5b56ffafe29a161aaceb406720280d8"},
  {"id":"PATCH-394","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/bundle-smoke.json","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":146,"sha256":"a17c2eeced3d640553407f10579c02f8021b0e139f88ec59f22d6c52c7ccf917"},
  {"id":"PATCH-395","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/bundle-smoke.txt","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":100,"sha256":"0f88ca1172651ed61c2d9de1855c3386deb5dd805b51d33d0cc22eef06332c34"},
  {"id":"PATCH-396","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/check.json","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":73,"sha256":"716d4195164b8de4198a56d551512c5334b346b9879c0b9f8041623b111fdd22"},
  {"id":"PATCH-397","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/check.txt","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":1070,"sha256":"d56eddaaa6050b51fe4b351049427688c2e88c67b5db703350a3a4a17e152d9b"},
  {"id":"PATCH-398","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/guard.json","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":176,"sha256":"59faf271003cd93e7cd3feefbd16f2a6ab2ca70173acb113dbda3c246e15fd85"},
  {"id":"PATCH-399","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/guard.txt","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":29016,"sha256":"faa74152b3b64cbd80989746b5d215175fc4adf193f5866843d8c10443a3a43c"},
  {"id":"PATCH-400","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/ledger.json","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":113,"sha256":"92487a645c8f91424496cae9a0f594786412ccc323f07b0e8fd9b0f57e59da97"},
  {"id":"PATCH-401","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/ledger.txt","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":29080,"sha256":"c2c0ab68a7cddbf0ea6a3b42be5aaffb8242c4ab20dadde0bbd0017e5de72545"},
  {"id":"PATCH-402","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/precheck.json","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":112,"sha256":"88181f4dcd9166130591b4a5010882c1a283ebd1aa664da984c027a0aecc4d4e"},
  {"id":"PATCH-403","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/precheck.txt","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":112,"sha256":"d641f0928b022a042df86aeb91cfa72366f3eef065878abfeee9ca2b9498853d"},
  {"id":"PATCH-404","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/smoke.json","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":139,"sha256":"5c510e1d018b156cdfd0adb85573495d2c987ccc7eb2d8ed106bffea1301760c"},
  {"id":"PATCH-405","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/smoke.txt","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":93,"sha256":"ebdd401b350768f6b93e195c2841c4839cfd092ca6a83fa4a5553b71dcdf6101"},
  {"id":"PATCH-406","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/tests.json","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":377,"sha256":"80fa64de294265f892e339ea186ec7301212fdb95536beda619689521b289492"},
  {"id":"PATCH-407","ticket":"B-13","path":"docs/downstream/b13-recovery-evidence/tests.txt","type":"A","reason":"Exact historical evidence registration","status":"delivered-not-DONE","test":"dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"Owner B-13 exact closure scope","bytes":1930,"sha256":"aaeb6a880a83d267f28c0cc5f8fecbf79dc09b3c25da1d3932f03b457d583dcb"},
  {"id":"PATCH-408","ticket":"B-13","path":"docs/downstream/b03-harness-test-exception-v4.md","type":"A","reason":"Owner v4 exact two-path binding record","status":"delivered-not-DONE","test":"v4 negative tests; dual guards","removal":"B-35 review","upstream":"v1.7.0","authorization":"REQ-CON-B13-V4-EXCEPTION（requirementsRevision=10，owner 本次明确批准）；docs/downstream/b03-harness-test-exception-v4.md（记录非授权源，不倒签）"},
  {"id":"PATCH-409","ticket":"B-13","path":"docs/downstream/b13-closure-report.md","type":"A","reason":"B-13 final governance closure and evidence index","status":"delivered-not-DONE","test":".artifacts/b13-closure/; dual guards; build:offline; full check","removal":"B-35 review; preserve historical evidence","upstream":"v1.7.0 has no downstream governance report","authorization":"Existing independent guard addition predicate for docs/downstream/; B-13 closure task, no new exception"},
  {"id":"PATCH-410","ticket":"B-15","path":"docs/downstream/b15-implementation-report.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: b15-implementation-report.md; integration not approved","status":"delivered-not-DONE","test":".artifacts/b15-local/tests-2.txt; b15-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-15 local report; no new exception","bytes":5199,"sha256":"0797305187b9db6f274bd969c5f023213490f21c0f7182b388ddde8b9dbdce2a"},
  {"id":"PATCH-411","ticket":"B-16","path":"docs/downstream/b16-implementation-report.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: b16-implementation-report.md; integration not approved","status":"delivered-not-DONE","test":".artifacts/b16-local/tests-final2.txt; b16-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-16 local report; no new exception","bytes":5508,"sha256":"e8bc3ca640dd9d13d2af63c2bda1fa7a14515dd1ca9dfc343912632d9b20764c"},
  {"id":"PATCH-412","ticket":"B-21","path":"docs/downstream/b21-evidence/check-absent.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: check-absent.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":15221,"sha256":"6d3dc79785c0fbc3a0c62bb3eb44d029893c92674a37c61a7941cb81b58a8121"},
  {"id":"PATCH-413","ticket":"B-21","path":"docs/downstream/b21-evidence/check-absent.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: check-absent.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":738,"sha256":"12dc7776c4758eccf6d4ab87dbf831d670c8a3bbcf217d78e48d34d23d1f34ab"},
  {"id":"PATCH-414","ticket":"B-21","path":"docs/downstream/b21-evidence/check-healthy.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: check-healthy.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":15262,"sha256":"68d33e4eccc6740d1d45c8199dcc01aee255d2a87e0c6f74ce74a1eb9971713c"},
  {"id":"PATCH-415","ticket":"B-21","path":"docs/downstream/b21-evidence/check-healthy.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: check-healthy.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":907,"sha256":"82e614fb8f6b403af6cdcecc29e45d68a205d4ecb031d58ca1ee4b3ae82e6408"},
  {"id":"PATCH-416","ticket":"B-21","path":"docs/downstream/b21-evidence/cross.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: cross.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":15158,"sha256":"89b544d760f21b73603f68695754cf174d587d2f648d7dd6a9ab471e1440eb99"},
  {"id":"PATCH-417","ticket":"B-21","path":"docs/downstream/b21-evidence/cross.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: cross.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":516,"sha256":"3050afb93a624ce68e1e456ecb60f4386c9eefc62db0bdbd748cf0d18cda4d19"},
  {"id":"PATCH-418","ticket":"B-21","path":"docs/downstream/b21-evidence/fingerprints.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: fingerprints.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":15787,"sha256":"627f02ee761b9378ed93ea45dfb86dc46f56275d29b7eab02d2857f502fc10ba"},
  {"id":"PATCH-419","ticket":"B-21","path":"docs/downstream/b21-evidence/finish.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: finish.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":15129,"sha256":"0a7ac3fc837ee7e36e03eaf527fc22602b8cb42fe29dff520df09750f5bcd8bb"},
  {"id":"PATCH-420","ticket":"B-21","path":"docs/downstream/b21-evidence/finish.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: finish.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":118,"sha256":"282efe71b6da8d9e2590041a1edf0e9e6ba5f0a853653eb40b223ac0247cce2e"},
  {"id":"PATCH-421","ticket":"B-21","path":"docs/downstream/b21-evidence/formal.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: formal.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":15153,"sha256":"8af7ecce92d9fb36a7693c242273ac2a017f80862f9c12f1693a741eee9fb6a4"},
  {"id":"PATCH-422","ticket":"B-21","path":"docs/downstream/b21-evidence/formal.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: formal.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":2710,"sha256":"f6ef1c991daa1c7172462881872c7130347deb4e1f3ddbff6b3f3f073b93d863"},
  {"id":"PATCH-423","ticket":"B-21","path":"docs/downstream/b21-evidence/manifest.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: manifest.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":15161,"sha256":"d6db7bf7a77f39846f8bfbbc8f7f826a4c256e2f9b1430fd2368ecf435c30dc0"},
  {"id":"PATCH-424","ticket":"B-21","path":"docs/downstream/b21-evidence/manifest.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: manifest.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":400,"sha256":"c976eadf0c508e8f01cb86903ec114b524f508ad3e84e9dd51ec61a04caa6b31"},
  {"id":"PATCH-425","ticket":"B-21","path":"docs/downstream/b21-evidence/start.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: start.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":15129,"sha256":"0a7ac3fc837ee7e36e03eaf527fc22602b8cb42fe29dff520df09750f5bcd8bb"},
  {"id":"PATCH-426","ticket":"B-21","path":"docs/downstream/b21-evidence/start.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: start.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":118,"sha256":"282efe71b6da8d9e2590041a1edf0e9e6ba5f0a853653eb40b223ac0247cce2e"},
  {"id":"PATCH-427","ticket":"B-21","path":"docs/downstream/b21-evidence/tests-01.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-01.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":15363,"sha256":"9fd6a82216849f5c62d188d2e422dd03d4a27cc80b14489374c3058e9bf5918a"},
  {"id":"PATCH-428","ticket":"B-21","path":"docs/downstream/b21-evidence/tests-01.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-01.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":2610,"sha256":"3220b55f0ea2f78e4f33f033ad76c4d8ad5899c3b9402cd47e610b477963d677"},
  {"id":"PATCH-429","ticket":"B-21","path":"docs/downstream/b21-evidence/tests-02.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-02.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":15363,"sha256":"343a296bf89fa7564bc8ebf9b91b944b93e18056702a71ec2875c6ccb7285c58"},
  {"id":"PATCH-430","ticket":"B-21","path":"docs/downstream/b21-evidence/tests-02.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-02.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":1592,"sha256":"ad708911afe49baecf2f97c40d12a5f665debd28e328645d8445b2de39b9efe5"},
  {"id":"PATCH-431","ticket":"B-21","path":"docs/downstream/b21-evidence/tests-final.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-final.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":15363,"sha256":"343a296bf89fa7564bc8ebf9b91b944b93e18056702a71ec2875c6ccb7285c58"},
  {"id":"PATCH-432","ticket":"B-21","path":"docs/downstream/b21-evidence/tests-final.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-final.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":1590,"sha256":"c2549e7b1153f8f8894fb5603a23b1bd461e08e401c3dcfe1d78146e4c535b2d"},
  {"id":"PATCH-433","ticket":"B-21","path":"docs/downstream/b21-evidence/tests-red.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-red.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":15363,"sha256":"9fd6a82216849f5c62d188d2e422dd03d4a27cc80b14489374c3058e9bf5918a"},
  {"id":"PATCH-434","ticket":"B-21","path":"docs/downstream/b21-evidence/tests-red.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-red.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected + B-21 evidence list; no new exception","bytes":4804,"sha256":"691ecb92f4968f3e287d13e3d3aed6d915380ae022b93f064e6a7783696cb9e9"},
  {"id":"PATCH-435","ticket":"B-21","path":"docs/downstream/b21-implementation-report.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: b21-implementation-report.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":11331,"sha256":"ab8dd687dfc3f985536f456ac6dcf63ae69b5f95b2f3f553699b676566a38452"},
  {"id":"PATCH-436","ticket":"B-21","path":"docs/downstream/b21-skills-review.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: b21-skills-review.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":5383,"sha256":"0151d7a290f365e835434f3289fda45f21b90fab7546960217ca9ba8c026b03a"},
  {"id":"PATCH-437","ticket":"B-23","path":"docs/downstream/b23-implementation-report.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: b23-implementation-report.md; integration not approved","status":"delivered-not-DONE","test":".artifacts/b23/unit-final.log; docs/downstream/b23-implementation-report.md (prior isolated results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b23/delivery-fingerprints.json; no new exception","bytes":17930,"sha256":"30524edfd589f6584515f1180c7e2ecf4dee4ed3ad9be41f191e143092f05aa6"},
  {"id":"PATCH-438","ticket":"B-25","path":"docs/downstream/b25-evidence/baseline.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: baseline.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":128,"sha256":"a9c2f6a106d07bec914d0923b4e0adf96df7dd1e0d725b8b9dca1fff3fa48900"},
  {"id":"PATCH-439","ticket":"B-25","path":"docs/downstream/b25-evidence/baseline.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: baseline.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":50,"sha256":"af3b88b6348e2608bfacb1c323d43aaee9d26fff0086193983079e3fd2057cad"},
  {"id":"PATCH-440","ticket":"B-25","path":"docs/downstream/b25-evidence/before.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: before.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":5965,"sha256":"eea40deb470d9bca577088145d56d66a058b9cf32f1cbf6d00093b0701bea155"},
  {"id":"PATCH-441","ticket":"B-25","path":"docs/downstream/b25-evidence/biome-1.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: biome-1.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":301,"sha256":"b370068938ae36738d8852b01b44ccb517b1fd33a218b57bbfd4b2027a167de6"},
  {"id":"PATCH-442","ticket":"B-25","path":"docs/downstream/b25-evidence/biome-1.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: biome-1.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":11037,"sha256":"3665d748cbf177f9af9315a8b65a9f07082cfae5a2dfcde14d9772acf856f048"},
  {"id":"PATCH-443","ticket":"B-25","path":"docs/downstream/b25-evidence/biome-2.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: biome-2.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":301,"sha256":"4c071bb9d8317c963c9a4e7964a7985e15a1479323298fb656dc4eee79d87b03"},
  {"id":"PATCH-444","ticket":"B-25","path":"docs/downstream/b25-evidence/biome-2.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: biome-2.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":52,"sha256":"1565d7c2667153c60f23c2b4a23deba3e7a8e9007ec9eba8a6b6a9b1812f539f"},
  {"id":"PATCH-445","ticket":"B-25","path":"docs/downstream/b25-evidence/biome-3.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: biome-3.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":301,"sha256":"4c071bb9d8317c963c9a4e7964a7985e15a1479323298fb656dc4eee79d87b03"},
  {"id":"PATCH-446","ticket":"B-25","path":"docs/downstream/b25-evidence/biome-3.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: biome-3.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":52,"sha256":"0a965615f47b8038f579e0848f121d45fe04193706b38eb29533055867fdd2dc"},
  {"id":"PATCH-447","ticket":"B-25","path":"docs/downstream/b25-evidence/candidate-apply-check.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: candidate-apply-check.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":171,"sha256":"e83cb95ae3fa3b5fef80fb6759f7ee6de855e616e862fe7ebc253108b8120911"},
  {"id":"PATCH-448","ticket":"B-25","path":"docs/downstream/b25-evidence/candidate-apply-check.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: candidate-apply-check.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":9,"sha256":"95d67a1cdfa03646dc563f519cf7b38df1765aa0d883671e57f1dc63734e7ee5"},
  {"id":"PATCH-449","ticket":"B-25","path":"docs/downstream/b25-evidence/ignore.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: ignore.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":163,"sha256":"83af323ada8490f94477356360480bb4d66bc6b0522b69761c840efc12ca1efc"},
  {"id":"PATCH-450","ticket":"B-25","path":"docs/downstream/b25-evidence/ignore.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: ignore.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":46,"sha256":"fd7f7097f5743deaecc14646223f7d5e44599b3a53b5cc30e5e8c38f415f997e"},
  {"id":"PATCH-451","ticket":"B-25","path":"docs/downstream/b25-evidence/integrity.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: integrity.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":6386,"sha256":"c021358e61af514370097919a9a1b781c25bd994d5c926fadab741ea4ed7d431"},
  {"id":"PATCH-452","ticket":"B-25","path":"docs/downstream/b25-evidence/status-after.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: status-after.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":128,"sha256":"246f31aba76d016008e9f0909eae627288e72ef398d548aafa16ff4a4fa2d739"},
  {"id":"PATCH-453","ticket":"B-25","path":"docs/downstream/b25-evidence/status-after.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: status-after.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":364,"sha256":"6aeae95496500419dc88fa093b2260330564dbedfa48340152c31653fa9e2075"},
  {"id":"PATCH-454","ticket":"B-25","path":"docs/downstream/b25-evidence/status-before.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: status-before.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":128,"sha256":"246f31aba76d016008e9f0909eae627288e72ef398d548aafa16ff4a4fa2d739"},
  {"id":"PATCH-455","ticket":"B-25","path":"docs/downstream/b25-evidence/status-before.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: status-before.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":364,"sha256":"6aeae95496500419dc88fa093b2260330564dbedfa48340152c31653fa9e2075"},
  {"id":"PATCH-456","ticket":"B-25","path":"docs/downstream/b25-evidence/tests-1.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-1.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":471,"sha256":"ef498e2c04267c84a8c73f63bbfe196c59d58dbaf663a3c8873c421a3a32ff02"},
  {"id":"PATCH-457","ticket":"B-25","path":"docs/downstream/b25-evidence/tests-1.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-1.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":2257,"sha256":"722ee866c388a805dfa9497410d76bd1f6f83fa28f62b964a17b1ed5ce31303c"},
  {"id":"PATCH-458","ticket":"B-25","path":"docs/downstream/b25-evidence/tests-2.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-2.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":471,"sha256":"ef498e2c04267c84a8c73f63bbfe196c59d58dbaf663a3c8873c421a3a32ff02"},
  {"id":"PATCH-459","ticket":"B-25","path":"docs/downstream/b25-evidence/tests-2.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-2.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":2257,"sha256":"198f230d202291eb890cb13e5e3c96d251aef466f96cb099c22d76d1db60d7fc"},
  {"id":"PATCH-460","ticket":"B-25","path":"docs/downstream/b25-evidence/tests-3.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-3.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":471,"sha256":"ef498e2c04267c84a8c73f63bbfe196c59d58dbaf663a3c8873c421a3a32ff02"},
  {"id":"PATCH-461","ticket":"B-25","path":"docs/downstream/b25-evidence/tests-3.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests-3.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":2338,"sha256":"58e05b66648ed469bb8d27692e72256f01f1482e8fb63e9171721dbe13e6ba7b"},
  {"id":"PATCH-462","ticket":"B-25","path":"docs/downstream/b25-evidence/tsc-2.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tsc-2.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":285,"sha256":"215f6e7e6a40f88ce4c3af3b96855b182bdc11881a326a72453a6e5ac1dde6d4"},
  {"id":"PATCH-463","ticket":"B-25","path":"docs/downstream/b25-evidence/tsc-2.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tsc-2.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":9458,"sha256":"1c562eeedc130e0790956d1d8b1509ba449a5e2d992f95769c6cb768196420cf"},
  {"id":"PATCH-464","ticket":"B-25","path":"docs/downstream/b25-evidence/tsc-3.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tsc-3.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":285,"sha256":"2d753ce41faff7fbbf027b179684b29066825eb8b9e72dec646033219ed2e53b"},
  {"id":"PATCH-465","ticket":"B-25","path":"docs/downstream/b25-evidence/tsc-3.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tsc-3.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":9,"sha256":"95d67a1cdfa03646dc563f519cf7b38df1765aa0d883671e57f1dc63734e7ee5"},
  {"id":"PATCH-466","ticket":"B-25","path":"docs/downstream/b25-implementation-report.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: b25-implementation-report.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json protected; no new exception","bytes":19016,"sha256":"692268ae1323cdfad47a474e91b888592a822b78957a4c42970ed958a6c656dd"},
  {"id":"PATCH-467","ticket":"B-33","path":"docs/downstream/b33-evidence/biome-check.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: biome-check.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":3162,"sha256":"37d697890969429ded26765b61936400737dc98cbcbf067e7524b23e1d7e951f"},
  {"id":"PATCH-468","ticket":"B-33","path":"docs/downstream/b33-evidence/build-candidate.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: build-candidate.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":136,"sha256":"38904e1ae8ca3e4f391b1ee2bf12e86d8eb4afe09325c22011421eb415e481ed"},
  {"id":"PATCH-469","ticket":"B-33","path":"docs/downstream/b33-evidence/candidate-apply-check.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: candidate-apply-check.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":234,"sha256":"121df9ee88483380523a88e1ec475b5a1750b532a9730d3637961ff13411f905"},
  {"id":"PATCH-470","ticket":"B-33","path":"docs/downstream/b33-evidence/commands.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: commands.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":4531,"sha256":"cb565f432cc9ef4b3a82e6d01ddaef10a3d09303e18ef1767e5595047a69ee02"},
  {"id":"PATCH-471","ticket":"B-33","path":"docs/downstream/b33-evidence/install-candidate.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: install-candidate.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":893,"sha256":"3165562435a5c4b0f8e5647e39a4ef8b5a5ef8ce64e9c0d8f49de03aa6e8fd1e"},
  {"id":"PATCH-472","ticket":"B-33","path":"docs/downstream/b33-evidence/install.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: install.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":689,"sha256":"2a5735350a1ba931ae88cb836caac61e1d48442c42e06f4606d12c795ee60fc7"},
  {"id":"PATCH-473","ticket":"B-33","path":"docs/downstream/b33-evidence/pack-dry-run.err","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: pack-dry-run.err; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":0,"sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"},
  {"id":"PATCH-474","ticket":"B-33","path":"docs/downstream/b33-evidence/pack-dry-run.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: pack-dry-run.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":155628,"sha256":"515ec5e290d1a287be1a6b9550d104fc8fadd9678a29633ef5e949727a908af9"},
  {"id":"PATCH-475","ticket":"B-33","path":"docs/downstream/b33-evidence/pack-dry-run.status","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: pack-dry-run.status; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":12,"sha256":"98612e5d05715a88fb82ad6734ae11f3e10aaf7285ab286b9006bfe691f1f169"},
  {"id":"PATCH-476","ticket":"B-33","path":"docs/downstream/b33-evidence/scoped-checks-2.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: scoped-checks-2.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":267,"sha256":"713d166f83c05a5b2de83f4f386007e904ba0d651d8a1fae3f03c5f4fc866bb5"},
  {"id":"PATCH-477","ticket":"B-33","path":"docs/downstream/b33-evidence/scoped-checks.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: scoped-checks.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":495,"sha256":"3f53946840cd696014acfbd54d03cae604675e33de68c3eb3345d8627716971b"},
  {"id":"PATCH-478","ticket":"B-33","path":"docs/downstream/b33-evidence/tests.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":2969,"sha256":"c3a202af113c93c79c899762e62615ab4b07cd4f9533c2b620163c7a1e4ba3de"},
  {"id":"PATCH-479","ticket":"B-33","path":"docs/downstream/b33-evidence/tsc-candidate.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tsc-candidate.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":732,"sha256":"b87e52ce0da4de2ad6fa25b3fbfaa29b55c3518c10f922b1a58fa3cb6e0affd3"},
  {"id":"PATCH-480","ticket":"B-33","path":"docs/downstream/b33-evidence/update-configured.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: update-configured.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":433,"sha256":"6004e9b36ec08610f321f620be3c6de96009bdf3944876a1410f220b7a251799"},
  {"id":"PATCH-481","ticket":"B-33","path":"docs/downstream/b33-evidence/update-isolated-install.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: update-isolated-install.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":199,"sha256":"d49229aaf1df92120374a91546991f3e01dcac29c019722b6817a30dd300363c"},
  {"id":"PATCH-482","ticket":"B-33","path":"docs/downstream/b33-evidence/update-npm.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: update-npm.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":644,"sha256":"5f00370e9c0b1cc123131a4a6c9898249604ed80abb86f1112313280e4119f50"},
  {"id":"PATCH-483","ticket":"B-33","path":"docs/downstream/b33-evidence/update-unknown.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: update-unknown.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":211,"sha256":"d2738b166c2d9bb7ebccdc9cd4d60cf2f55a13d67b16a4a05cc5b25382ececdb"},
  {"id":"PATCH-484","ticket":"B-33","path":"docs/downstream/b33-evidence/version.txt","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: version.txt; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":167,"sha256":"7738e449a60557b39345788d403b8e1d24377a442c3c2e3d88ad9258aad2180a"},
  {"id":"PATCH-485","ticket":"B-33","path":"docs/downstream/b33-implementation-report.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: b33-implementation-report.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":15542,"sha256":"52d89f42002bcdfffc1024ebac78c7d590dd892ba0d9e1add74e5ea584d34907"},
  {"id":"PATCH-486","ticket":"B-15","path":"packages/coding-agent/src/extensions/harness/b15-gate/README.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: README.md; integration not approved","status":"delivered-not-DONE","test":".artifacts/b15-local/tests-2.txt; b15-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b15-local/fingerprints.json; no new exception","bytes":3565,"sha256":"7d08a8a04c54b2d10722407ac400694e61c37bb3995c2b1622ace2a591740b3f"},
  {"id":"PATCH-487","ticket":"B-15","path":"packages/coding-agent/src/extensions/harness/b15-gate/authorization.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: authorization.test.mjs; integration not approved","status":"delivered-not-DONE","test":".artifacts/b15-local/tests-2.txt; b15-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b15-local/fingerprints.json; no new exception","bytes":4521,"sha256":"00dc06912d7c479fdf369dd088cc584400ec29cffd1d41cb6f0dd1b13a6c0145"},
  {"id":"PATCH-488","ticket":"B-15","path":"packages/coding-agent/src/extensions/harness/b15-gate/authorization.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: authorization.ts; integration not approved","status":"delivered-not-DONE","test":".artifacts/b15-local/tests-2.txt; b15-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b15-local/fingerprints.json; no new exception","bytes":3187,"sha256":"27745b240ad5e94eb9080a713525b3a0353bf05f63a380e778ecd697e7612cf3"},
  {"id":"PATCH-489","ticket":"B-15","path":"packages/coding-agent/src/extensions/harness/b15-gate/budget.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: budget.test.mjs; integration not approved","status":"delivered-not-DONE","test":".artifacts/b15-local/tests-2.txt; b15-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b15-local/fingerprints.json; no new exception","bytes":3750,"sha256":"d0de08594bbc59a6cf95a35e5b795d484868a5939d6ca04789aa0f8d07731b24"},
  {"id":"PATCH-490","ticket":"B-15","path":"packages/coding-agent/src/extensions/harness/b15-gate/budget.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: budget.ts; integration not approved","status":"delivered-not-DONE","test":".artifacts/b15-local/tests-2.txt; b15-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b15-local/fingerprints.json; no new exception","bytes":1801,"sha256":"a903645df2042c3729441f1823cfcbe47fbe27ccdf994c3464ebe76c1aef65af"},
  {"id":"PATCH-491","ticket":"B-15","path":"packages/coding-agent/src/extensions/harness/b15-gate/index.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: index.test.mjs; integration not approved","status":"delivered-not-DONE","test":".artifacts/b15-local/tests-2.txt; b15-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b15-local/fingerprints.json; no new exception","bytes":6711,"sha256":"2a98058f761579dc8fe07d03f772385345adbe3e1937f5d764ef2767e1021d23"},
  {"id":"PATCH-492","ticket":"B-15","path":"packages/coding-agent/src/extensions/harness/b15-gate/index.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: index.ts; integration not approved","status":"delivered-not-DONE","test":".artifacts/b15-local/tests-2.txt; b15-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b15-local/fingerprints.json; no new exception","bytes":3530,"sha256":"17eb557e53bfb363ddef410da9b515c28c849f29ef55bd22c56345967c53ac6f"},
  {"id":"PATCH-493","ticket":"B-15","path":"packages/coding-agent/src/extensions/harness/b15-gate/package.json","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: package.json; integration not approved","status":"delivered-not-DONE","test":".artifacts/b15-local/tests-2.txt; b15-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b15-local/fingerprints.json; no new exception","bytes":242,"sha256":"fd68a47d6c3821ba7b4cd986f2d22dccee14c9d8b5e9dea9ffa7162aa4855c6d"},
  {"id":"PATCH-494","ticket":"B-15","path":"packages/coding-agent/src/extensions/harness/b15-gate/reentry.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: reentry.test.mjs; integration not approved","status":"delivered-not-DONE","test":".artifacts/b15-local/tests-2.txt; b15-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b15-local/fingerprints.json; no new exception","bytes":1584,"sha256":"9b78c6ee38623d234e7b60c6800826e7a9e2a9b62403669bf82c1691a05dc5bf"},
  {"id":"PATCH-495","ticket":"B-15","path":"packages/coding-agent/src/extensions/harness/b15-gate/reentry.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: reentry.ts; integration not approved","status":"delivered-not-DONE","test":".artifacts/b15-local/tests-2.txt; b15-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b15-local/fingerprints.json; no new exception","bytes":821,"sha256":"1d87f712f8579812c7131b39751a7a78b25a30394ae8de87cfe9cf9e65961fa2"},
  {"id":"PATCH-496","ticket":"B-16","path":"packages/coding-agent/src/extensions/harness/b16-ui/index.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: index.test.mjs; integration not approved","status":"delivered-not-DONE","test":".artifacts/b16-local/tests-final2.txt; b16-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b16-local/delivery-1.json; no new exception","bytes":7752,"sha256":"63ad465908c9750495b9f9a34daaabafbdb931ffa6a93ef74d6ea7a1ee4f1288"},
  {"id":"PATCH-497","ticket":"B-16","path":"packages/coding-agent/src/extensions/harness/b16-ui/index.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: index.ts; integration not approved","status":"delivered-not-DONE","test":".artifacts/b16-local/tests-final2.txt; b16-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b16-local/delivery-1.json; no new exception","bytes":4595,"sha256":"8a94f048028ec76afad9a2ecf7dff9a9d122769d40afbb4dddd3669c1ab009b8"},
  {"id":"PATCH-498","ticket":"B-16","path":"packages/coding-agent/src/extensions/harness/b16-ui/view.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: view.test.mjs; integration not approved","status":"delivered-not-DONE","test":".artifacts/b16-local/tests-final2.txt; b16-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b16-local/delivery-1.json; no new exception","bytes":4922,"sha256":"a332e561ff3a18110f4c11212bc44a23ae121b476c0c98bafa0f383c18d38077"},
  {"id":"PATCH-499","ticket":"B-16","path":"packages/coding-agent/src/extensions/harness/b16-ui/view.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: view.ts; integration not approved","status":"delivered-not-DONE","test":".artifacts/b16-local/tests-final2.txt; b16-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b16-local/delivery-1.json; no new exception","bytes":5893,"sha256":"9af0576332b4c326c4acf06978269703deadf93ca898104c74f293fe3c3d9d75"},
  {"id":"PATCH-500","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/README.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: README.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":4386,"sha256":"f9b4a18d140d28b123b537402f0815b9d30ea55ca6550aececc5df93c49fdbb3"},
  {"id":"PATCH-501","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/health.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: health.test.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":5159,"sha256":"43df58131a58126f4ae3e3b1678e6c69620ec73e7ab9386798b968ece7fc79fd"},
  {"id":"PATCH-502","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/health.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: health.ts; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":3429,"sha256":"beee350f21a5078c2ac67f791ce7e16e20662c26c25b4f75cb72907218b97b25"},
  {"id":"PATCH-503","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/index.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: index.ts; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":381,"sha256":"5266803c0bd4859721a88244a9087072476fc48dd8e6a78a3c0ef47ec8aa5c0d"},
  {"id":"PATCH-504","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/manifest.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: manifest.test.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json mutable; no new exception","bytes":8398,"sha256":"b1d5b480929dc90057c2fe48690d1997b5ad67076a13177595c200ec9d915bbe"},
  {"id":"PATCH-505","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/manifest.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: manifest.ts; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-preflight/after.json mutable; no new exception","bytes":6638,"sha256":"e0559074322f50c375e59666869c9ccafd9347c61ec9f938a9c36ce153c8a1a4"},
  {"id":"PATCH-506","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/package.json","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: package.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":241,"sha256":"4267b2d011a16f3c52db71a9b6fc91e0fa8c2b58587fd9a62b803d09304287d0"},
  {"id":"PATCH-507","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: seed.test.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":4573,"sha256":"a4203bfa6d180b3a33a828c4bfc2e54fc6ff57bcb82bd10848925cb986670173"},
  {"id":"PATCH-508","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: seed.ts; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":6575,"sha256":"c5b6cde3541e1edaac17c171f4bf11d8789f3486d743b161a41debbb7dfac7b8"},
  {"id":"PATCH-509","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/manifest.json","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: manifest.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":11489,"sha256":"5637725e516c5a6c9b6482555485113e44e8ed53f96016a63859ee5e3948e47f"},
  {"id":"PATCH-510","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/FILE-REFERENCES.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: FILE-REFERENCES.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":3435,"sha256":"a49db43651453fa399177f6d56ba46e09de98ffb3e053567aa1acaa7368516cb"},
  {"id":"PATCH-511","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/LICENSE","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: LICENSE; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":1089,"sha256":"4981c5f6a90eb3a969dacabb9350f5a75695ff3910b39b6534952908dfdc5ff7"},
  {"id":"PATCH-512","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/README.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: README.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":5551,"sha256":"1ef16f3147cf38098288ec31581d4ad436c32bd41f4a790297296473de0494f3"},
  {"id":"PATCH-513","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/UPSTREAM.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: UPSTREAM.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":10945,"sha256":"3264386dc032933971db659232a7f4874605ec7b23694d16ab5e46250939620b"},
  {"id":"PATCH-514","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/architecture/codebase-design/DEEPENING.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: DEEPENING.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":2748,"sha256":"b338bd42cc7e32b029349d38c25c0dc73144d2b90d9741bd2b4bd3596977eb95"},
  {"id":"PATCH-515","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/architecture/codebase-design/DESIGN-IT-TWICE.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: DESIGN-IT-TWICE.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":3005,"sha256":"47ee6a6cc763ed0f913a73f39b235a6b5df778a245062862f148db4b8c0f9a44"},
  {"id":"PATCH-516","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/architecture/codebase-design/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":6784,"sha256":"def20b35cad4d9ff33d92b298ca8e2655686a790e8b3bb0451792c1caae7cc0c"},
  {"id":"PATCH-517","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/architecture/domain-modeling/ADR-FORMAT.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: ADR-FORMAT.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":2997,"sha256":"24b894ba6dd5a16e750879be4423718df5ae3d50bf4b00c1ed033f5e1badfc3c"},
  {"id":"PATCH-518","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/architecture/domain-modeling/GLOSSARY-FORMAT.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: GLOSSARY-FORMAT.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":2476,"sha256":"ad475c5dfb4f5d2562f21f7bcfc9d58c67518c0a51d1599fbb87d08fb8631f32"},
  {"id":"PATCH-519","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/architecture/domain-modeling/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":4238,"sha256":"68d8f760492773fc77dfb4a2f9cc2bbfd38dcdb4209dd42c81256c255540a7fb"},
  {"id":"PATCH-520","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/architecture/improve-codebase-architecture/HTML-REPORT.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: HTML-REPORT.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":6860,"sha256":"04d905c482f5b41b9f6b5aa83184ecfa93ac7f348f50da88feb431f2d3343a56"},
  {"id":"PATCH-521","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/architecture/improve-codebase-architecture/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":6867,"sha256":"a39013ae04dd4c99eabf8f7c8a4797115d9f89b258b9d8119d07b7ea9d0d7ff9"},
  {"id":"PATCH-522","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/development/implement-spec/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":3679,"sha256":"4bc8025978d547d682ff84fa1273f98a407c1bc14b3c5ad5efda9375ccf31743"},
  {"id":"PATCH-523","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/development/implement/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":1834,"sha256":"b600b5b24a2758875433a209eb80ca72efd1d35ac606dcbdcbb38c8d15cd2916"},
  {"id":"PATCH-524","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/development/pr/CREDITS.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: CREDITS.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":607,"sha256":"f5b7f7ead794f672324eb6a2cdc6986840e452abf15d72938084b645074bd149"},
  {"id":"PATCH-525","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/development/pr/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":4885,"sha256":"2fa43ad7dfefbbf1d3c923642cbe010b58bf369b25e7bd1436c65cf940d5e3e9"},
  {"id":"PATCH-526","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/development/prototype/LOGIC.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: LOGIC.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":6191,"sha256":"192c10d56a55a301bb347886e0d44de2cb21bbdddcb16ab76676ad86397000a2"},
  {"id":"PATCH-527","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/development/prototype/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":3260,"sha256":"f67844dfa45d6d198f5529f104b34d6a1e946b3990cf7addde4ac6b234a2b4c9"},
  {"id":"PATCH-528","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/development/prototype/UI.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: UI.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":7214,"sha256":"7895426cb0788d9e3938c9b8984b0647dd263a242aa475b06d72b7af636f5104"},
  {"id":"PATCH-529","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/development/quick/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":1473,"sha256":"a322f5f83c3430dbd8318add02303b3425e1d0f7ca2bbd5e9a363a16e1e2ca52"},
  {"id":"PATCH-530","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/development/wizard/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":4435,"sha256":"5efee084b8eec081ced7a0261779887481f2936de40e52b6347045cf3dc4a1df"},
  {"id":"PATCH-531","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/development/wizard/template.sh","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: template.sh; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":9498,"sha256":"6566f147299bc6f1d941e64591ed04385416d543e11f96f564c7228f5018d0ed"},
  {"id":"PATCH-532","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/discovery/grill-me/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":1526,"sha256":"638bcb699640e7b3eeffc465a9d9ef29a3fdcd7206bae414e6b0f5a6c5e3e335"},
  {"id":"PATCH-533","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/discovery/grill-with-docs/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":1408,"sha256":"2e987effbc09fd3e64d7302824e5801f09ce165d8648a2f6174092ce2b92718f"},
  {"id":"PATCH-534","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/discovery/grilling/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":1599,"sha256":"fd520c3843fc2684508c6f5437898dc9869a072dcbc405fae298766d50e0dda9"},
  {"id":"PATCH-535","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/discovery/research/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":1490,"sha256":"bd02dabb7405d83ab25f35da5943971bbff2a761ba684d8f6ffe50ec3ee93f15"},
  {"id":"PATCH-536","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/discovery/to-questionnaire/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":3333,"sha256":"7ba070abc5cc8643d42bd78e22055de1e530a5395515dbae6c6fc38b13f14c0e"},
  {"id":"PATCH-537","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/knowledge/handoff/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":2302,"sha256":"4a84c9ed641fb75e49fa24c71f79267dff24622e452cddb7761f2d2f2ca40a68"},
  {"id":"PATCH-538","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/knowledge/teach/GLOSSARY-FORMAT.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: GLOSSARY-FORMAT.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":2166,"sha256":"408c96dce06be99b53a6e05b1e3201c900bcbb46ae3cf08ead8aa3e3cb545d8c"},
  {"id":"PATCH-539","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/knowledge/teach/LEARNING-RECORD-FORMAT.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: LEARNING-RECORD-FORMAT.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":2823,"sha256":"7bbbf6e325370633c77ec772cf4d30da19037ff2892c9e751f23e2696cf80888"},
  {"id":"PATCH-540","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/knowledge/teach/MISSION-FORMAT.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: MISSION-FORMAT.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":1584,"sha256":"ba1bc536615a6940414d96a1d87562f8f2684f56649d44ba15abaaf1833d0ce9"},
  {"id":"PATCH-541","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/knowledge/teach/RESOURCES-FORMAT.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: RESOURCES-FORMAT.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":1956,"sha256":"6ec28f386fb5bd329a42cda832400fa2fc8f2ab0ea5fc131b5b83cfc6d997569"},
  {"id":"PATCH-542","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/knowledge/teach/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":10608,"sha256":"38095160214b7561474356958d44dc3af23c07755544ee4ada3283f87d9284ef"},
  {"id":"PATCH-543","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/knowledge/wait-what/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":717,"sha256":"72b985adce15938522041fe67566f0efad1e6afe24e26ffe07ae8f40b137c380"},
  {"id":"PATCH-544","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/meta/setup-matt-pocock-skills/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":4784,"sha256":"666e9721ca2fae68d984ef68736bcd9123b22f51d1c81ac2ded97f13d2a17710"},
  {"id":"PATCH-545","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/meta/setup-matt-pocock-skills/domain.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: domain.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":2258,"sha256":"ad404c01b21697bac8c1406397cef853c108f4fe20547d35d2cf5f3848f22a27"},
  {"id":"PATCH-546","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/meta/setup-matt-pocock-skills/issue-tracker-github.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: issue-tracker-github.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":5921,"sha256":"f2a0e77e2f84fa4f1acd4e91199800262565a170a852c3acb686e1b262c2c943"},
  {"id":"PATCH-547","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/meta/setup-matt-pocock-skills/issue-tracker-gitlab.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: issue-tracker-gitlab.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":4627,"sha256":"4aab429cb37ae5977517645524ce3700744152f19b123e15d6c0723e590e2e32"},
  {"id":"PATCH-548","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/meta/setup-matt-pocock-skills/issue-tracker-local.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: issue-tracker-local.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":2507,"sha256":"cc2336b4074d62ac20681d8a6ab187519ab9a2a072b6de228a45e91ea4213c56"},
  {"id":"PATCH-549","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/meta/setup-matt-pocock-skills/triage-labels.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: triage-labels.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":1060,"sha256":"493d08d7a8007d3604cdf64d45717045034a5037c9e9917bae1ad9340fad75b8"},
  {"id":"PATCH-550","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/meta/writing-for-agents/SKILL-MECHANICS.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL-MECHANICS.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":2100,"sha256":"91f26fe47d8be394d362843f54b6512e6a5200756183957a52d5166c04c57963"},
  {"id":"PATCH-551","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/meta/writing-for-agents/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":11131,"sha256":"3657cbc617d5ee68d42c60bc63cff4d5a5b8d53466837b8b8f93baf668c301da"},
  {"id":"PATCH-552","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/planning/to-spec/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":3894,"sha256":"5a72528d151a25c1eee55200dcb7eeedc541d9c2a97b4f83dc8a1515dd84dd92"},
  {"id":"PATCH-553","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/planning/to-tickets/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":7023,"sha256":"28fe26e9b3e882074a80489dd1ca3798a2baca34408000420184b9dfa7b33250"},
  {"id":"PATCH-554","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/planning/triage/AGENT-BRIEF.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: AGENT-BRIEF.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":8188,"sha256":"9ff345751ad8a0c1acda1749891ee00961232fd9f4028e06d3ebebf0680e42a9"},
  {"id":"PATCH-555","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/planning/triage/OUT-OF-SCOPE.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: OUT-OF-SCOPE.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":4900,"sha256":"1920163f79fc894cb461b51f0e387145f60094d9176f5c1a2b2b9462201b806f"},
  {"id":"PATCH-556","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/planning/triage/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":7838,"sha256":"961fdaaf295a2875409e09028bd1f5636a447b14a1ec0dceff490ab746a1f5d9"},
  {"id":"PATCH-557","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/planning/wayfinder/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":13475,"sha256":"da385ac33fac73b6219c6b03d6d70639cf5bcece0193854df320ee4e29b2efc7"},
  {"id":"PATCH-558","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/quality/code-review/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":7834,"sha256":"bce0aab5dd45966d0c5c0e699579ccc472ff66801a1369e30af8051f947899ed"},
  {"id":"PATCH-559","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/quality/diagnosing-bugs/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":9832,"sha256":"040925b192a1b66f5758951e8feafd3d4bc041ab3fdd3c69649cd6e0a45f2fd4"},
  {"id":"PATCH-560","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/quality/diagnosing-bugs/scripts/hitl-loop.template.sh","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: hitl-loop.template.sh; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":1316,"sha256":"35103539fc36873eea36074769ad454f9379d6fc8b2dc0e26ce987fd3bfe5503"},
  {"id":"PATCH-561","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/quality/retro/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":5560,"sha256":"559def6eeacf15b4f404f9c798922f6a3dde6666e0aa2cfe9cde05944a404ead"},
  {"id":"PATCH-562","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/quality/tdd/SKILL.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: SKILL.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":3903,"sha256":"ad3e11c05a5d395d16b254d0b2b16e89bb62fee5ddcb64f79886da93d529173e"},
  {"id":"PATCH-563","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/quality/tdd/mocking.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: mocking.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":1540,"sha256":"73a10b6a26b56197c738a764c1e4205af98c74553f4a713795997f6bc35b917d"},
  {"id":"PATCH-564","ticket":"B-21","path":"packages/coding-agent/src/extensions/harness/b21-skills/seed/skills/quality/tdd/tests.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: tests.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":2291,"sha256":"0b401f98bd3684d2fea6440d6946afcf8f5f68ac6a65599dd7a2b90dd9f02eb5"},
  {"id":"PATCH-565","ticket":"B-25","path":"packages/coding-agent/src/extensions/harness/b25-webfetch/README.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: README.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":3400,"sha256":"c78121e54c67c71c37e362b19dfd3b29ff50c3b508c5c6a650155ab45d9a7d69"},
  {"id":"PATCH-566","ticket":"B-25","path":"packages/coding-agent/src/extensions/harness/b25-webfetch/index.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: index.test.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":2224,"sha256":"e0439288759990d3fb866ed102fbcca8c659627b659eb133980056f249beaf5f"},
  {"id":"PATCH-567","ticket":"B-25","path":"packages/coding-agent/src/extensions/harness/b25-webfetch/index.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: index.ts; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":1768,"sha256":"d3511910b6fea8645b5d6fb816a82f69c84d900f9d6a35ae7d84031be5bb0558"},
  {"id":"PATCH-568","ticket":"B-25","path":"packages/coding-agent/src/extensions/harness/b25-webfetch/package.json","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: package.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":214,"sha256":"5754c4b9a8ee62707d71947cb00560b06e6dde668f347d53f8fcce7655676e28"},
  {"id":"PATCH-569","ticket":"B-25","path":"packages/coding-agent/src/extensions/harness/b25-webfetch/policy.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: policy.test.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":2438,"sha256":"f598c2534b2874c138bcbdc3738a0f36c06ab6060538a7171f6c738b323b1218"},
  {"id":"PATCH-570","ticket":"B-25","path":"packages/coding-agent/src/extensions/harness/b25-webfetch/policy.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: policy.ts; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":2246,"sha256":"d8b7e327f13b0a48e933530d98a2092b666f8113b4f18207b0a2f326e356d099"},
  {"id":"PATCH-571","ticket":"B-25","path":"packages/coding-agent/src/extensions/harness/b25-webfetch/reader.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: reader.test.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":10361,"sha256":"ae7ec170209cafd3325f73515b2d8be033f0c89290d1ab289a5868a02a18df8d"},
  {"id":"PATCH-572","ticket":"B-25","path":"packages/coding-agent/src/extensions/harness/b25-webfetch/reader.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: reader.ts; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":5125,"sha256":"5b69966bae2f9d38e49ecbed0adb3e9cec3b9f015a459809eaa6fc71abe3030a"},
  {"id":"PATCH-573","ticket":"B-25","path":"packages/coding-agent/src/extensions/harness/b25-webfetch/transport.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: transport.test.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":3494,"sha256":"065b98555207d5225417f1a272ee3a4ca4fdf3ba0cf4cafd0537bf983c0dee41"},
  {"id":"PATCH-574","ticket":"B-25","path":"packages/coding-agent/src/extensions/harness/b25-webfetch/transport.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: transport.ts; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":2762,"sha256":"f2aa33036e86dcf7d72a4ca41e44e72da4fc07f7f0d8c89364e244266c857f6b"},
  {"id":"PATCH-575","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/README.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: README.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":2360,"sha256":"d9a295a6414ceafc95c588638dcc182cc47a009dc5c75a3ed056bd29c1293f33"},
  {"id":"PATCH-576","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/identity.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: identity.test.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":3503,"sha256":"95ce236f05f26b5da15e36b292d627a2189bc1f52c2c56eddf981269ec9d1426"},
  {"id":"PATCH-577","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/identity.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: identity.ts; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":3902,"sha256":"7884ccb5d51810d2708213e915c2dedb61c31e4944e92ef8de253282ecf7288b"},
  {"id":"PATCH-578","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/index.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: index.ts; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":975,"sha256":"365c042ba66b5f06a95a758549bb20e7d5a4d8ed3c42106362a17c3cb67c2eb2"},
  {"id":"PATCH-579","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/package.json","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: package.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":230,"sha256":"21133f9520e018d005865dd103288bf202188735d8d5d736cc16c5a3be81eeeb"},
  {"id":"PATCH-580","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/release-channel.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: release-channel.test.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":3015,"sha256":"a30e8d2fea8b123a0b13c905712275ffd568b85b7b6896d8c44bde9a68917c49"},
  {"id":"PATCH-581","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/release-channel.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: release-channel.ts; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":2338,"sha256":"cae0b693512b6b2150cf9fd8ce59cf1871109271a016890bb8ed65639fe26b09"},
  {"id":"PATCH-582","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/run.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: run.test.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":8239,"sha256":"d7e5928bcb38ed0e9c18443607c15fc43809982f368c6e9f85576927826860b2"},
  {"id":"PATCH-583","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/run.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: run.ts; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":4448,"sha256":"fa614ebc7dbca0f9fd74516a2e2072d1f1e198ef7529c132e896ae58ee3bce45"},
  {"id":"PATCH-584","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/stage-install-lock.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: stage-install-lock.test.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":2328,"sha256":"61de8a91bab781935a878b68deb42ed60fadc8030e415b708ca156119c34804a"},
  {"id":"PATCH-585","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/stage-release.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: stage-release.test.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":3440,"sha256":"7721a118e4d7820c43cf96eae1c7d7e80defde24ae681a91e15a1c0b58f7417b"},
  {"id":"PATCH-586","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/test-support.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: test-support.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":2515,"sha256":"65e7978acea9754d30c9bc5175290a1d2980bc8ec563fa5bd12dddfaf13e1072"},
  {"id":"PATCH-587","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/update-policy.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: update-policy.test.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":6702,"sha256":"7b2132eb2b1ef5d63589016b64e831f16a335ab0480291d4daa4ac88628ef0a7"},
  {"id":"PATCH-588","ticket":"B-33","path":"packages/coding-agent/src/extensions/harness/b33-release/update-policy.ts","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: update-policy.ts; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":8655,"sha256":"9b96265bb9ea5904d695852fd55ddc3c0d7e796850b0262b59412802cf2f3952"},
  {"id":"PATCH-589","ticket":"B-15","path":"scripts/downstream/b15-verify.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: b15-verify.mjs; integration not approved","status":"delivered-not-DONE","test":".artifacts/b15-local/tests-2.txt; b15-local-increment.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b15-local/fingerprints.json; no new exception","bytes":7572,"sha256":"31f3ea96d1b40fddc9c13aa3d169df83bcb3423a9d61d27fbd9c6aa4e4d91736"},
  {"id":"PATCH-590","ticket":"B-21","path":"scripts/downstream/b21-build-manifest.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: b21-build-manifest.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":5748,"sha256":"aef4b7db4a02292523bd3704020edce8e38ab1cb33dd19836d226217785dff15"},
  {"id":"PATCH-591","ticket":"B-21","path":"scripts/downstream/b21-cross-check.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: b21-cross-check.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":3353,"sha256":"34a5744401f50a36c4c4b3c1e6a15dba703d86770e6c866208e5c59783be86ee"},
  {"id":"PATCH-592","ticket":"B-21","path":"scripts/downstream/b21-formal.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: b21-formal.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":855,"sha256":"3e9675ebea913fafe384eb8b4ca0ca811b382241890a50cf24b7310180fc1daf"},
  {"id":"PATCH-593","ticket":"B-21","path":"scripts/downstream/b21-run.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: b21-run.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":4928,"sha256":"f3a2654f05ebb6de5aece076457709b57eb86b7550ce56475902866a2d592538"},
  {"id":"PATCH-594","ticket":"B-21","path":"scripts/downstream/b21-skills-check.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: b21-skills-check.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b21-implementation-report.md; docs/downstream/layers/layer-23-preflight.md (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b21-evidence/fingerprints.json; no new exception","bytes":3591,"sha256":"73139b08a93081777777eecda95cce8d118555c75df51612a06d0be2b66cfbf5"},
  {"id":"PATCH-595","ticket":"B-23","path":"scripts/downstream/b23-drill.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: b23-drill.mjs; integration not approved","status":"delivered-not-DONE","test":".artifacts/b23/unit-final.log; docs/downstream/b23-implementation-report.md (prior isolated results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b23/delivery-fingerprints.json; no new exception","bytes":12159,"sha256":"35b4154b9c3b5a25a080847d9bb58f8791f4b5f0dfd0cc7c6c9fa1f50f88b234"},
  {"id":"PATCH-596","ticket":"B-25","path":"scripts/downstream/b25-verify.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: b25-verify.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b25-evidence/fingerprints.json; no new exception","bytes":6976,"sha256":"21048d335d446cf2d70af48bfb90568d381213ff2693d29c6c114e2721006f7d"},
  {"id":"PATCH-597","ticket":"B-33","path":"scripts/downstream/b33-stage-install-lock.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: b33-stage-install-lock.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":5046,"sha256":"ac88ae5702df46d0f3f6125f0a5c30001329811263d33ebbc3963cb0f2eeea70"},
  {"id":"PATCH-598","ticket":"B-33","path":"scripts/downstream/b33-stage-release.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: b33-stage-release.mjs; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record docs/downstream/b33-evidence/fingerprints.json; no new exception","bytes":4861,"sha256":"391f664dca0b25a16b6a4649eaf7eca94db513cc3bc9799a09b7c5972d2ecd6f"},
  {"id":"PATCH-599","ticket":"B-23","path":"scripts/downstream/backup.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: backup.mjs; integration not approved","status":"delivered-not-DONE","test":".artifacts/b23/unit-final.log; docs/downstream/b23-implementation-report.md (prior isolated results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b23/delivery-fingerprints.json; no new exception","bytes":16635,"sha256":"32695658f764487c783efd25dda67da628a8c358090c77eabd4f9c7c47281b31"},
  {"id":"PATCH-600","ticket":"B-23","path":"scripts/downstream/backup.test.mjs","type":"A","reason":"Retain exact independent module, test, script or locked resource delivery: backup.test.mjs; integration not approved","status":"delivered-not-DONE","test":".artifacts/b23/unit-final.log; docs/downstream/b23-implementation-report.md (prior isolated results); layer-23 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b23/delivery-fingerprints.json; no new exception","bytes":16512,"sha256":"a3d7208a1bd8b5f505e933c970a57b2a9ddf2cd3a97152a586dcf22205dfd880"},
  {"id":"PATCH-601","ticket":"B-03","path":"docs/downstream/layers/layer-23-integration.md","type":"A","reason":"Layer-23 stable-tree integration evidence and unresolved gaps; no ticket approval","status":"delivered-not-DONE","test":".artifacts/layer-23-integration/ check, build, tsc and guard logs","removal":"B-35 review; preserve audit evidence","upstream":"v1.7.0 has no downstream integration report","authorization":"Explicit layer-23 report task path; existing independent guard addition predicate; no exception","bytes":16351,"sha256":"15038fb3200057203da0bf9725f1ff25576bb95b5062936ea020e0cc3455a9f9"},
  {"id":"PATCH-602","ticket":"B-14","path":"docs/downstream/b14-implementation-report.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: b14-implementation-report.md; integration not approved","status":"delivered-not-DONE","test":".artifacts/m2-b14-b16-dependency-gate/reports.sha256; docs/downstream/b14-implementation-report.md (prior dependency-gate record; B-14 not implemented); layer-24 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/m2-b14-b16-dependency-gate/reports.sha256 and originating work_6bd547a3 artifact registry (6836 bytes); no new exception","bytes":6836,"sha256":"be8731f1792f2858548a4439c65cee12e586701726f54715bc9938435b902e98"},
  {"id":"PATCH-603","ticket":"B-15","path":"docs/downstream/b15-local-increment.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: b15-local-increment.md; integration not approved","status":"delivered-not-DONE","test":".artifacts/b15-local/tests-2.txt; docs/downstream/b15-local-increment.md (prior scoped 21/21); layer-24 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record originating work_0cd2ea2d artifact registry (10794 bytes) and layer-23-integration section 3 exact SHA; no new exception","bytes":10794,"sha256":"46b8fe0115c80eb1b9a975cf5cabcd821b79e846fee2363d5453b0863452df6b"},
  {"id":"PATCH-604","ticket":"B-16","path":"docs/downstream/b16-local-increment.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: b16-local-increment.md; integration not approved","status":"delivered-not-DONE","test":".artifacts/b16-local/delivery-2.json; docs/downstream/b16-local-increment.md (prior scoped 22/22 + two ConPTY 16/16); layer-24 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record .artifacts/b16-local/delivery-2.json and originating work_f8358211 artifact registry (15874 bytes); no new exception","bytes":15874,"sha256":"0d0b14494c22f81240dc7e18f5ec704f39bf6291f6447721b363944c0383ce4e"},
  {"id":"PATCH-605","ticket":"B-25","path":"docs/downstream/b25-evidence/fingerprints.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: fingerprints.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b25-evidence/tests-3.txt (prior scoped 25/25); manifest internal consistency re-verified in layer-24; layer-24 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-integration section 3 exact SHA plus before/final snapshots and manifest internal consistency (originating work_fe8248db); no new exception","bytes":6762,"sha256":"1056631bf5386b29f35ad632a95ec1662697a50e5a6237cea4480b2d69c50b2a"},
  {"id":"PATCH-606","ticket":"B-33","path":"docs/downstream/b33-evidence/fingerprints.json","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: fingerprints.json; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/b33-evidence/tests.txt (prior scoped 35/35); manifest internal consistency re-verified in layer-24; layer-24 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record layer-23-integration section 3 exact SHA plus before/final snapshots and manifest internal consistency (originating work_3b714376); no new exception","bytes":10592,"sha256":"f6cc849863c83b2b107c25ca9aff07d219a13aadf8b59d5a69d138c89cf07cef"},
  {"id":"PATCH-607","ticket":"B-03","path":"docs/downstream/layers/layer-23-preflight.md","type":"A","reason":"Retain exact delivery documentation/evidence, including historic failures: layer-23-preflight.md; integration not approved","status":"delivered-not-DONE","test":"docs/downstream/layers/layer-23-preflight.md; .artifacts/layer-23-preflight/ (prior scoped B-21 type fix 14/14, fixed L3 25/25); layer-24 build:offline","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"Existing independent guard addition predicate; exact prior delivery record originating work_2f1e34df artifact registry (18089 bytes) and layer-23-integration section 3 exact SHA; no new exception","bytes":18089,"sha256":"8237db3165b216b7d9fc4f8651c91a7aa93eb1eb324ddf1a47762fed9d461038"},
  {"id":"PATCH-608","ticket":"B-14","path":"packages/coding-agent/src/extensions/harness/b14-skills/wire.ts","type":"A","reason":"Ordinary document metadata shape and integrity validation; pure data only","status":"delivered-not-DONE","test":".artifacts/layer-29-b14-data/report.md; before.json and after.json; runs/data/command.json, stdout.log and stderr.log (prior scoped 65/65; no rerun)","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"plan-b-tickets.md §4.3; existing independent guard addition predicate and layer-30 exact two-path task scope; no new exception","bytes":4388,"sha256":"98310fa5ba5ed4901af70f7ee3c419892e1633faf8800411d4b9c7862c4bc4f2"},
  {"id":"PATCH-609","ticket":"B-14","path":"packages/coding-agent/src/extensions/harness/b14-skills/policy.ts","type":"A","reason":"Exact reviewed ordinary Markdown document metadata policy; pure data only","status":"delivered-not-DONE","test":".artifacts/layer-29-b14-data/report.md; before.json and after.json; runs/data/command.json, stdout.log and stderr.log (prior scoped 65/65; no rerun)","removal":"B-35 replay review; only remove after dependent capability replacement and evidence retention approval; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"plan-b-tickets.md §4.3; existing independent guard addition predicate and layer-30 exact two-path task scope; no new exception","bytes":1815,"sha256":"03aed6d8ef05f643aa6a4a53787d9622653ef434df3d1f19cd0b1fb0fa23620b"},
  {"id":"PATCH-610","ticket":"LOCAL-EDITION","path":"scripts/downstream/local-edition/README.md","type":"A","reason":"Independent local edition usage, data limits and offline installation instructions","status":"delivered-not-DONE","test":".artifacts/layer-32-local-edition/acceptance.md; acceptance-work/unit-rerun.log (13/13 exit 0); runs/installed-pty-04/result.json (18/18 child exit 0); acceptance-work/install.log (offline added 1)","removal":"Retire the independent local edition, or replace with an equivalent audited ordinary local application without altering the frozen upstream paths; B-35 replay review; never delete user data","upstream":"Pi v1.7.0 Text/utility source reused unmodified; no upstream equivalent to this independent local edition","authorization":"plan-b-tickets.md §4.3; existing independent guard addition predicate for scripts/downstream/** and docs/downstream/**; owner-confirmed category; layer-32 exact-path task scope; no new exception","bytes":6348,"sha256":"405e9224a706514126c8b4fd21ad52d7763f09fc3025ecedcd657e2ffbe56927"},
  {"id":"PATCH-611","ticket":"LOCAL-EDITION","path":"scripts/downstream/local-edition/build.mjs","type":"A","reason":"Pinned local build with exact Pi input closure and license/byte anchor verification","status":"delivered-not-DONE","test":".artifacts/layer-32-local-edition/acceptance.md; acceptance-work/unit-rerun.log (13/13 exit 0); runs/installed-pty-04/result.json (18/18 child exit 0); acceptance-work/install.log (offline added 1)","removal":"Retire the independent local edition, or replace with an equivalent audited ordinary local application without altering the frozen upstream paths; B-35 replay review; never delete user data","upstream":"Pi v1.7.0 Text/utility source reused unmodified; no upstream equivalent to this independent local edition","authorization":"plan-b-tickets.md §4.3; existing independent guard addition predicate for scripts/downstream/** and docs/downstream/**; owner-confirmed category; layer-32 exact-path task scope; no new exception","bytes":4016,"sha256":"fbc929c0a0ae0e034dc71bf8a96f0772da8767c1a6cd73aeeca5423c0b370b61"},
  {"id":"PATCH-612","ticket":"LOCAL-EDITION","path":"scripts/downstream/local-edition/cli.mjs","type":"A","reason":"Numbered, local-text-only terminal menu and explicit write confirmation","status":"delivered-not-DONE","test":".artifacts/layer-32-local-edition/acceptance.md; acceptance-work/unit-rerun.log (13/13 exit 0); runs/installed-pty-04/result.json (18/18 child exit 0); acceptance-work/install.log (offline added 1)","removal":"Retire the independent local edition, or replace with an equivalent audited ordinary local application without altering the frozen upstream paths; B-35 replay review; never delete user data","upstream":"Pi v1.7.0 Text/utility source reused unmodified; no upstream equivalent to this independent local edition","authorization":"plan-b-tickets.md §4.3; existing independent guard addition predicate for scripts/downstream/** and docs/downstream/**; owner-confirmed category; layer-32 exact-path task scope; no new exception","bytes":9146,"sha256":"aed75d9645c630168e16572f4e03c756ef6429e4ae5741ccd46b48fa55927d07"},
  {"id":"PATCH-613","ticket":"LOCAL-EDITION","path":"scripts/downstream/local-edition/library.mjs","type":"A","reason":"Read-only document metadata/content and local release digest verification","status":"delivered-not-DONE","test":".artifacts/layer-32-local-edition/acceptance.md; acceptance-work/unit-rerun.log (13/13 exit 0); runs/installed-pty-04/result.json (18/18 child exit 0); acceptance-work/install.log (offline added 1)","removal":"Retire the independent local edition, or replace with an equivalent audited ordinary local application without altering the frozen upstream paths; B-35 replay review; never delete user data","upstream":"Pi v1.7.0 Text/utility source reused unmodified; no upstream equivalent to this independent local edition","authorization":"plan-b-tickets.md §4.3; existing independent guard addition predicate for scripts/downstream/** and docs/downstream/**; owner-confirmed category; layer-32 exact-path task scope; no new exception","bytes":2129,"sha256":"50c9d5afeb7ad2c481b5e084df4b073b6aa351082d47deef3053a2ce431245e8"},
  {"id":"PATCH-614","ticket":"LOCAL-EDITION","path":"scripts/downstream/local-edition/notebooks.mjs","type":"A","reason":"Versioned, checksummed immutable notebook and backup data","status":"delivered-not-DONE","test":".artifacts/layer-32-local-edition/acceptance.md; acceptance-work/unit-rerun.log (13/13 exit 0); runs/installed-pty-04/result.json (18/18 child exit 0); acceptance-work/install.log (offline added 1)","removal":"Retire the independent local edition, or replace with an equivalent audited ordinary local application without altering the frozen upstream paths; B-35 replay review; never delete user data","upstream":"Pi v1.7.0 Text/utility source reused unmodified; no upstream equivalent to this independent local edition","authorization":"plan-b-tickets.md §4.3; existing independent guard addition predicate for scripts/downstream/** and docs/downstream/**; owner-confirmed category; layer-32 exact-path task scope; no new exception","bytes":4087,"sha256":"71d56593e15fcf9ca4070589c32c74afe1976a536860477f64d517e5eee50116"},
  {"id":"PATCH-615","ticket":"LOCAL-EDITION","path":"scripts/downstream/local-edition/package.json","type":"A","reason":"Private standalone package name/version/bin and strict pack allowlist","status":"delivered-not-DONE","test":".artifacts/layer-32-local-edition/acceptance.md; acceptance-work/unit-rerun.log (13/13 exit 0); runs/installed-pty-04/result.json (18/18 child exit 0); acceptance-work/install.log (offline added 1)","removal":"Retire the independent local edition, or replace with an equivalent audited ordinary local application without altering the frozen upstream paths; B-35 replay review; never delete user data","upstream":"Pi v1.7.0 Text/utility source reused unmodified; no upstream equivalent to this independent local edition","authorization":"plan-b-tickets.md §4.3; existing independent guard addition predicate for scripts/downstream/** and docs/downstream/**; owner-confirmed category; layer-32 exact-path task scope; no new exception","bytes":386,"sha256":"08ef68d6235791ba6fe1d80c6caa7d355bc8fc0be5151b6ae9ec55fe47119906"},
  {"id":"PATCH-616","ticket":"LOCAL-EDITION","path":"scripts/downstream/local-edition/paths.mjs","type":"A","reason":"Bounded local file validation and exclusive app-data creation","status":"delivered-not-DONE","test":".artifacts/layer-32-local-edition/acceptance.md; acceptance-work/unit-rerun.log (13/13 exit 0); runs/installed-pty-04/result.json (18/18 child exit 0); acceptance-work/install.log (offline added 1)","removal":"Retire the independent local edition, or replace with an equivalent audited ordinary local application without altering the frozen upstream paths; B-35 replay review; never delete user data","upstream":"Pi v1.7.0 Text/utility source reused unmodified; no upstream equivalent to this independent local edition","authorization":"plan-b-tickets.md §4.3; existing independent guard addition predicate for scripts/downstream/** and docs/downstream/**; owner-confirmed category; layer-32 exact-path task scope; no new exception","bytes":4564,"sha256":"9df9bc61ac9066031336648fc011dfb0b9dfa5d3b5330b6be9c8d032f1b93651"},
  {"id":"PATCH-617","ticket":"LOCAL-EDITION","path":"scripts/downstream/local-edition/test.mjs","type":"A","reason":"Scoped ordinary data and file handling regression tests","status":"delivered-not-DONE","test":".artifacts/layer-32-local-edition/acceptance.md; acceptance-work/unit-rerun.log (13/13 exit 0); runs/installed-pty-04/result.json (18/18 child exit 0); acceptance-work/install.log (offline added 1)","removal":"Retire the independent local edition, or replace with an equivalent audited ordinary local application without altering the frozen upstream paths; B-35 replay review; never delete user data","upstream":"Pi v1.7.0 Text/utility source reused unmodified; no upstream equivalent to this independent local edition","authorization":"plan-b-tickets.md §4.3; existing independent guard addition predicate for scripts/downstream/** and docs/downstream/**; owner-confirmed category; layer-32 exact-path task scope; no new exception","bytes":9886,"sha256":"02c3e639f41e401419d9263177530d180747896636812bd83d36e580fc69316f"},
  {"id":"PATCH-618","ticket":"LOCAL-EDITION","path":"docs/downstream/local-edition-gaps.md","type":"A","reason":"Limited-edition gap register: mandatory acceptance status, seven leftover B-14 unregistered paths, excluded original-ticket scope, cross-platform pending","status":"delivered-not-DONE","test":"docs/downstream/local-edition-gaps.md; .artifacts/layer-32-local-edition/acceptance.md; acceptance-work/guard-after-registration.log (exit 1, seven leftover B-14 only)","removal":"Retire the independent local edition, or replace with an equivalent audited ordinary local application without altering the frozen upstream paths; B-35 replay review; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"plan-b-tickets.md §4.3; existing independent guard addition predicate for scripts/downstream/** and docs/downstream/**; owner-confirmed category; layer-32 exact-path task scope; no new exception","bytes":8639,"sha256":"492ce5ada43ef5542f7dedaeb9c10ea90c41b42c6e800bc9866d183387b70faf"},
  {"id":"PATCH-619","ticket":"LOCAL-EDITION","path":"docs/downstream/local-edition-release.md","type":"A","reason":"Limited-edition install/run guide and final status with independently verified release digests","status":"delivered-not-DONE","test":"docs/downstream/local-edition-release.md; .artifacts/layer-32-local-edition/acceptance.md; acceptance-work/installed-version.log; acceptance-work/install.log","removal":"Retire the independent local edition, or replace with an equivalent audited ordinary local application without altering the frozen upstream paths; B-35 replay review; never delete user data","upstream":"v1.7.0 has no corresponding downstream delivery","authorization":"plan-b-tickets.md §4.3; existing independent guard addition predicate for scripts/downstream/** and docs/downstream/**; owner-confirmed category; layer-32 exact-path task scope; no new exception","bytes":6505,"sha256":"989f96d672b3fdd780f65e4ff3e417cff141ead7bc94f7888ec0ccedde8d8092"},
  {"id":"PATCH-620","ticket":"LOCAL-EDITION","path":"docs/downstream/joi-user-guide.zh-CN.md","type":"A","reason":"Chinese user manual for the delivered joi 1.7.0-local.2 ordinary local edition; no product or policy change","status":"delivered-not-DONE","test":"node scripts/downstream/verify-patch-ledger.mjs --base baseline/v1.7.0; node scripts/downstream/diff-guard.mjs --base baseline/v1.7.0; .artifacts/layer-35-repository-delivery/report.md (local documentation and preservation evidence)","removal":"Replace only with an audited current user manual or retire this local edition while retaining historical evidence; never delete user data","upstream":"Pi v1.7.0 has no manual for this private local edition","authorization":"REQ-DEL-JOI-USER-GUIDE and this Work exact-path user authorization; plan-b-tickets.md section 4.3 and unchanged independent docs/downstream addition predicate; ledger is not authorization; no new exception","bytes":20264,"sha256":"5b53b65e90520c2ee8f51716bd374dbc8d005b00b2d27fd97326b04672fea78b"},
  {
    "id": "PATCH-621",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/src/config.ts",
    "type": "M",
    "reason": "Resolve Joi server and web assets through the package configuration helpers",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-622",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/src/joi-cli.ts",
    "type": "A",
    "reason": "Joi-owned full Pi CLI entry",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-623",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/src/joi/launcher.ts",
    "type": "A",
    "reason": "Full agent assembly and independent web lifecycle",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-624",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/src/joi/service.ts",
    "type": "A",
    "reason": "Authenticated resident service launch reuse recovery and stop",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-625",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/src/joi/server.ts",
    "type": "A",
    "reason": "Loopback information and restricted configuration HTTP surface",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-626",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/src/joi/server-entry.ts",
    "type": "A",
    "reason": "Packaged detached server entry",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-627",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/src/joi/settings.ts",
    "type": "A",
    "reason": "SettingsManager thinking transaction and conflict checking",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-628",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/src/joi/web/index.html",
    "type": "A",
    "reason": "Local information and visual thinking setting page",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-629",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/src/joi/web/app.js",
    "type": "A",
    "reason": "Browser session exchange and next-start save feedback",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-630",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/test/joi/settings.test.ts",
    "type": "A",
    "reason": "Settings validity conflict and failed persistence verification",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-631",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/test/joi/service.test.ts",
    "type": "A",
    "reason": "Service identity authentication concurrency crash and stop tests",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-632",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/test/joi/cli.test.ts",
    "type": "A",
    "reason": "Production CLI and optional isolated installed-package driver",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-633",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/test/joi/fixtures/faux-extension.ts",
    "type": "A",
    "reason": "Offline scripted provider through native extensions",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-634",
    "ticket": "JOI-AGENT-1",
    "path": "packages/coding-agent/test/suite/joi-agent.test.ts",
    "type": "A",
    "reason": "Harness and faux native read/write execution",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-635",
    "ticket": "JOI-AGENT-1",
    "path": "scripts/downstream/agent-edition/package.json",
    "type": "A",
    "reason": "Independent pinned Joi agent npm identity",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-636",
    "ticket": "JOI-AGENT-1",
    "path": "scripts/downstream/agent-edition/pack.mjs",
    "type": "A",
    "reason": "Isolated real package staging without lifecycle scripts",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-637",
    "ticket": "JOI-AGENT-1",
    "path": "scripts/downstream/agent-edition/README.md",
    "type": "A",
    "reason": "Reproducible isolated packaging and installed runtime verification",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-638",
    "ticket": "JOI-AGENT-1",
    "path": "docs/downstream/joi-agent-contract.md",
    "type": "A",
    "reason": "Current product scope and separation from frozen historical contracts",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-639",
    "ticket": "JOI-AGENT-1",
    "path": "docs/downstream/joi-agent-gap-register.md",
    "type": "A",
    "reason": "Authorized in-place G1-G5 implementation and evidence maintenance",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {
    "id": "PATCH-640",
    "ticket": "JOI-AGENT-1",
    "path": "docs/downstream/joi-agent-implementation-report.md",
    "type": "A",
    "reason": "Current implementation measured results and unresolved verification",
    "status": "implemented-verification-incomplete",
    "test": "docs/downstream/joi-agent-implementation-report.md",
    "removal": "Revert only this product slice after stopping its verified resident service; preserve historical records and user data",
    "upstream": "Pi v1.7.0 CLI assembly with additional resident Joi web and configuration surface",
    "authorization": "docs/downstream/joi-agent-contract.md"
  },
  {"id":"PATCH-641","ticket":"JOI-LLM","path":"docs/downstream/joi-model-network-contract.md","type":"A","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-model-network-contract.md"},
  {"id":"PATCH-642","ticket":"JOI-LLM","path":"packages/coding-agent/src/joi/model-networks.ts","type":"A","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-model-network-contract.md"},
  {"id":"PATCH-643","ticket":"JOI-LLM","path":"packages/coding-agent/src/joi/model-network-runtime.ts","type":"A","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-model-network-contract.md"},
  {"id":"PATCH-644","ticket":"JOI-LLM","path":"packages/coding-agent/src/joi/model-network-selector.ts","type":"A","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-model-network-contract.md"},
  {"id":"PATCH-645","ticket":"JOI-LLM","path":"packages/coding-agent/test/joi/model-networks.test.ts","type":"A","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-model-network-contract.md"},
  {"id":"PATCH-646","ticket":"JOI-LLM","path":"packages/coding-agent/test/joi/model-network-runtime.test.ts","type":"A","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-model-network-contract.md"},
  {"id":"PATCH-647","ticket":"JOI-LLM","path":"packages/coding-agent/test/joi/model-network-api.test.ts","type":"A","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-model-network-contract.md"},
  {"id":"PATCH-648","ticket":"JOI-LLM","path":"packages/coding-agent/test/joi/model-network-selector.test.ts","type":"A","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-model-network-contract.md"},
  {"id":"PATCH-649","ticket":"JOI-UI","path":"docs/downstream/joi-cli-branding-web.md","type":"A","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-cli-branding-web.md"},
  {"id":"PATCH-650","ticket":"JOI-UI","path":"packages/coding-agent/src/joi/edition.ts","type":"A","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-cli-branding-web.md"},
  {"id":"PATCH-651","ticket":"JOI-UI","path":"packages/coding-agent/test/joi/branding-web.test.ts","type":"A","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-cli-branding-web.md"},
  {"id":"PATCH-652","ticket":"JOI-UI","path":"packages/coding-agent/test/joi/open-browser.test.ts","type":"A","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-cli-branding-web.md"},
  {"id":"PATCH-653","ticket":"JOI-UI","path":"packages/coding-agent/src/core/slash-commands.ts","type":"M","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-cli-branding-web.md"},
  {"id":"PATCH-654","ticket":"JOI-UI","path":"packages/coding-agent/src/modes/interactive/components/first-time-setup.ts","type":"M","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-cli-branding-web.md"},
  {"id":"PATCH-655","ticket":"JOI-UI","path":"packages/coding-agent/src/modes/interactive/components/pi-logo.ts","type":"M","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-cli-branding-web.md"},
  {"id":"PATCH-656","ticket":"JOI-UI","path":"packages/coding-agent/src/modes/interactive/interactive-mode.ts","type":"M","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-cli-branding-web.md"},
  {"id":"PATCH-657","ticket":"JOI-UI","path":"packages/coding-agent/src/utils/open-browser.ts","type":"M","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-cli-branding-web.md"},
  {"id":"PATCH-658","ticket":"JOI-LLM","path":"packages/coding-agent/src/core/agent-session-services.ts","type":"M","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-agent-implementation-report.md"},
  {"id":"PATCH-659","ticket":"JOI-LLM","path":"scripts/downstream/agent-edition/verify-release.mjs","type":"A","reason":"Joi branding, web model networks and native session selection under the current explicit IMPLEMENT task","status":"implemented-verification-incomplete","test":".artifacts/joi-llm-20261206/; predecessor contracts retain unchanged tests","removal":"Remove when upstream provides the same edition behavior and scoped replay has been reviewed","upstream":"Pi v1.7.0 has no Joi edition or web model network selector","authorization":"docs/downstream/joi-agent-implementation-report.md"},
  {"id":"PATCH-660","ticket":"JOI-HARNESS","path":"packages/coding-agent/src/joi/harness-runtime.ts","type":"A","reason":"Resolve the installed HarnessL3 CLI and request an authorized embed link","status":"implemented-verification-incomplete","test":"test/joi/model-network-api.test.ts; test/suite/joi-agent.test.ts","removal":"Remove when upstream provides the same edition integration","upstream":"Pi v1.7.0 has no Joi HarnessL3 Web integration","authorization":"docs/downstream/joi-agent-contract.md"},
  {"id":"PATCH-661","ticket":"JOI-HARNESS","path":"packages/coding-agent/src/joi/harness-workflow.ts","type":"A","reason":"Default Joi native Harness workflow without the external duplicate skill","status":"implemented-verification-incomplete","test":"test/suite/joi-agent.test.ts","removal":"Remove when upstream provides the same edition integration","upstream":"Pi v1.7.0 has no Joi HarnessL3 workflow","authorization":"docs/downstream/joi-agent-contract.md"},
  {"id":"PATCH-662","ticket":"JOI-LLM","path":"packages/coding-agent/src/joi/model-network-http.ts","type":"A","reason":"Preserve canonical request headers for LAN gateways, as requested for Joi automatic API key adaptation","status":"implemented","test":"test/joi/model-network-runtime.test.ts","removal":"Remove when the LAN gateway no longer requires explicit HTTP header framing","upstream":"Pi native fetch normalizes HTTP headers","authorization":"docs/downstream/joi-model-network-contract.md"},
  {"id":"PATCH-663","ticket":"JOI-RELEASE","path":".github/workflows/joi-release.yml","type":"A","reason":"Joi repository-owned platform release and update channel; isolate upstream CI publication","status":"implemented-verification-incomplete","test":"test/joi/release.test.ts; .github/workflows/joi-release.yml","removal":"Review when Joi changes its release distribution","upstream":"Pi v1.7.0 has its own unrelated release channel","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-664","ticket":"JOI-RELEASE","path":"packages/coding-agent/src/joi/release.ts","type":"A","reason":"Joi repository-owned platform release and update channel; isolate upstream CI publication","status":"implemented-verification-incomplete","test":"test/joi/release.test.ts; .github/workflows/joi-release.yml","removal":"Review when Joi changes its release distribution","upstream":"Pi v1.7.0 has its own unrelated release channel","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-665","ticket":"JOI-RELEASE","path":"packages/coding-agent/src/joi/self-update.ts","type":"A","reason":"Joi repository-owned platform release and update channel; isolate upstream CI publication","status":"implemented-verification-incomplete","test":"test/joi/release.test.ts; .github/workflows/joi-release.yml","removal":"Review when Joi changes its release distribution","upstream":"Pi v1.7.0 has its own unrelated release channel","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-666","ticket":"JOI-RELEASE","path":"packages/coding-agent/test/joi/release.test.ts","type":"A","reason":"Joi repository-owned platform release and update channel; isolate upstream CI publication","status":"implemented-verification-incomplete","test":"test/joi/release.test.ts; .github/workflows/joi-release.yml","removal":"Review when Joi changes its release distribution","upstream":"Pi v1.7.0 has its own unrelated release channel","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-667","ticket":"JOI-RELEASE","path":"packages/coding-agent/src/package-manager-cli.ts","type":"M","reason":"Joi repository-owned platform release and update channel; isolate upstream CI publication","status":"implemented-verification-incomplete","test":"test/joi/release.test.ts; .github/workflows/joi-release.yml","removal":"Review when Joi changes its release distribution","upstream":"Pi v1.7.0 has its own unrelated release channel","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-668","ticket":"JOI-RELEASE","path":".github/workflows/build-binaries.yml","type":"M","reason":"Joi repository-owned platform release and update channel; isolate upstream CI publication","status":"implemented-verification-incomplete","test":"test/joi/release.test.ts; .github/workflows/joi-release.yml","removal":"Review when Joi changes its release distribution","upstream":"Pi v1.7.0 has its own unrelated release channel","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-669","ticket":"JOI-RELEASE","path":".github/workflows/ci.yml","type":"M","reason":"Joi repository-owned platform release and update channel; isolate upstream CI publication","status":"implemented-verification-incomplete","test":"test/joi/release.test.ts; .github/workflows/joi-release.yml","removal":"Review when Joi changes its release distribution","upstream":"Pi v1.7.0 has its own unrelated release channel","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-670","ticket":"JOI-RELEASE","path":".github/workflows/env.yml","type":"M","reason":"Joi repository-owned platform release and update channel; isolate upstream CI publication","status":"implemented-verification-incomplete","test":"test/joi/release.test.ts; .github/workflows/joi-release.yml","removal":"Review when Joi changes its release distribution","upstream":"Pi v1.7.0 has its own unrelated release channel","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-671","ticket":"JOI-RELEASE","path":".github/workflows/nix.yml","type":"M","reason":"Joi repository-owned platform release and update channel; isolate upstream CI publication","status":"implemented-verification-incomplete","test":"test/joi/release.test.ts; .github/workflows/joi-release.yml","removal":"Review when Joi changes its release distribution","upstream":"Pi v1.7.0 has its own unrelated release channel","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-672","ticket":"JOI-RELEASE","path":".github/workflows/p2-mac-nightly.yml","type":"M","reason":"Joi repository-owned platform release and update channel; isolate upstream CI publication","status":"implemented-verification-incomplete","test":"test/joi/release.test.ts; .github/workflows/joi-release.yml","removal":"Review when Joi changes its release distribution","upstream":"Pi v1.7.0 has its own unrelated release channel","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-673","ticket":"JOI-RELEASE","path":".github/workflows/preview-packages.yml","type":"M","reason":"Joi repository-owned platform release and update channel; isolate upstream CI publication","status":"implemented-verification-incomplete","test":"test/joi/release.test.ts; .github/workflows/joi-release.yml","removal":"Review when Joi changes its release distribution","upstream":"Pi v1.7.0 has its own unrelated release channel","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-674","ticket":"JOI-RELEASE","path":".github/workflows/publish-model-catalog.yml","type":"M","reason":"Joi repository-owned platform release and update channel; isolate upstream CI publication","status":"implemented-verification-incomplete","test":"test/joi/release.test.ts; .github/workflows/joi-release.yml","removal":"Review when Joi changes its release distribution","upstream":"Pi v1.7.0 has its own unrelated release channel","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-675","ticket":"JOI-RELEASE","path":"docs/downstream/joi-release.md","type":"A","reason":"Joi repository-owned platform release and update channel; isolate upstream CI publication","status":"implemented-verification-incomplete","test":"test/joi/release.test.ts; .github/workflows/joi-release.yml","removal":"Review when Joi changes its release distribution","upstream":"Pi v1.7.0 has its own unrelated release channel","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-677","ticket":"JOI-TASK-WORKFLOW","path":"docs/downstream/joi-task-workflow-release.md","type":"A","reason":"Record the owner's exact release scope and verification boundaries","status":"implemented","test":"npm run check:patch-ledger","removal":"Retain while the downstream feature set is maintained","upstream":"Joi-only product contract","authorization":"docs/downstream/joi-task-workflow-release.md"},
  {"id":"PATCH-678","ticket":"JOI-TASK-WORKFLOW","path":"packages/coding-agent/src/joi/task-workflow.ts","type":"A","reason":"Native plan approval, branch-local todos and conversation checkpoints","status":"implemented","test":"test/suite/joi-task-workflow.test.ts","removal":"Review when equivalent Pi built-ins exist","upstream":"Pi v1.7.0 extension API and examples","authorization":"docs/downstream/joi-task-workflow-release.md"},
  {"id":"PATCH-679","ticket":"JOI-TASK-WORKFLOW","path":"packages/coding-agent/test/joi/harness-render.test.ts","type":"A","reason":"Verify Harness-only bounded rendering and unmodified receipts","status":"implemented","test":"test/joi/harness-render.test.ts","removal":"Retain while Joi owns Harness presentation","upstream":"Joi-only extension tests","authorization":"docs/downstream/joi-task-workflow-release.md"},
  {"id":"PATCH-680","ticket":"JOI-TASK-WORKFLOW","path":"packages/coding-agent/test/suite/joi-task-workflow.test.ts","type":"A","reason":"Verify plan approval, tool loadout restoration, todos and checkpoints","status":"implemented","test":"test/suite/joi-task-workflow.test.ts","removal":"Review when equivalent Pi built-ins exist","upstream":"Pi faux provider and extension testing API","authorization":"docs/downstream/joi-task-workflow-release.md"},
  {"id":"PATCH-681","ticket":"JOI-TASK-WORKFLOW","path":"packages/coding-agent/CHANGELOG.md","type":"M","reason":"Document Joi task workflow, compaction and Harness improvements","status":"implemented","test":"npm run check","removal":"Retain release history","upstream":"Pi v1.7.0 changelog","authorization":"docs/downstream/joi-task-workflow-release.md"},
  {"id":"PATCH-682","ticket":"JOI-TASK-WORKFLOW","path":"packages/coding-agent/docs/compaction.md","type":"M","reason":"Document the Joi-specific 75% context threshold","status":"implemented","test":"test/settings-manager-compaction.test.ts","removal":"Review when upstream adopts this default","upstream":"Pi v1.7.0 compaction reference","authorization":"docs/downstream/joi-task-workflow-release.md"},
  {"id":"PATCH-683","ticket":"JOI-TASK-WORKFLOW","path":"packages/coding-agent/docs/settings.md","type":"M","reason":"Document the model-aware Joi compaction reserve","status":"implemented","test":"test/settings-manager-compaction.test.ts","removal":"Review when upstream adopts this default","upstream":"Pi v1.7.0 settings reference","authorization":"docs/downstream/joi-task-workflow-release.md"},
  {"id":"PATCH-684","ticket":"JOI-TASK-WORKFLOW","path":"packages/coding-agent/src/core/settings-manager.ts","type":"M","reason":"Resolve the Joi-only default compaction reserve from model capacity","status":"implemented","test":"test/settings-manager-compaction.test.ts","removal":"Remove when upstream adopts this default","upstream":"Pi v1.7.0 fixed reserve default","authorization":"docs/downstream/joi-task-workflow-release.md"},
  {"id":"PATCH-685","ticket":"JOI-TASK-WORKFLOW","path":"packages/coding-agent/test/settings-manager-compaction.test.ts","type":"M","reason":"Cover 75% compaction threshold and preserved overrides for Joi","status":"implemented","test":"test/settings-manager-compaction.test.ts","removal":"Review alongside the settings-manager seam","upstream":"Pi v1.7.0 compaction settings tests","authorization":"docs/downstream/joi-task-workflow-release.md"},
  {"id":"PATCH-686","ticket":"JOI-UPGRADE-1.8.0","path":"docs/downstream/joi-v1.8.0-upgrade.md","type":"A","reason":"Record the fixed upstream baseline and requested display changes","status":"implemented","test":"npm run check:patch-ledger","removal":"Keep as upgrade history","upstream":"Pi v1.8.0","authorization":"docs/downstream/joi-v1.8.0-upgrade.md"},
  {"id":"PATCH-687","ticket":"JOI-UPGRADE-1.8.0","path":"docs/downstream/catalog/v1.8.0/lock.json","type":"A","reason":"Pin official v1.8.0 package integrity and catalog input bytes","status":"implemented","test":"npm run build:offline","removal":"Preserve as baseline evidence","upstream":"@earendil-works/pi-ai@1.8.0","authorization":"docs/downstream/joi-v1.8.0-upgrade.md"},
  {"id":"PATCH-688","ticket":"JOI-UPGRADE-1.8.0","path":"docs/downstream/catalog/v1.8.0/models.all.json","type":"A","reason":"Deterministic offline catalog derived from official v1.8.0 package","status":"implemented","test":"npm run build:offline","removal":"Preserve as baseline evidence","upstream":"@earendil-works/pi-ai@1.8.0","authorization":"docs/downstream/joi-v1.8.0-upgrade.md"},
  {"id":"PATCH-689","ticket":"JOI-UPGRADE-1.8.0","path":"packages/coding-agent/src/joi/transcript.ts","type":"A","reason":"Joi-only compact transcript through the native renderer resolver","status":"implemented","test":"test/joi/transcript.test.ts","removal":"Review when Pi offers equivalent default rendering","upstream":"Pi registerToolRenderer API and quiet-tools extension","authorization":"docs/downstream/joi-v1.8.0-upgrade.md"},
  {"id":"PATCH-690","ticket":"JOI-UPGRADE-1.8.0","path":"packages/coding-agent/test/joi/transcript.test.ts","type":"A","reason":"Verify compact and expanded native tool rendering and settings","status":"implemented","test":"test/joi/transcript.test.ts","removal":"Review alongside the transcript extension","upstream":"Pi tool component and test hooks","authorization":"docs/downstream/joi-v1.8.0-upgrade.md"},
  {"id":"PATCH-691","ticket":"JOI-UPGRADE-1.8.0","path":"packages/coding-agent/test/joi/harness-runtime.test.ts","type":"A","reason":"Preserve the regression for transient embedded service startup conflicts","status":"implemented","test":"test/joi/harness-runtime.test.ts","removal":"Review when embedded CLI resolves startup conflicts itself","upstream":"Harness CLI unchanged","authorization":"docs/downstream/joi-v1.8.0-upgrade.md"},
  {"id":"PATCH-692","ticket":"JOI-HARNESS-MODEL","path":"docs/downstream/joi-harness-model.md","type":"A","reason":"Record the owner's approval to version the AGENTS.md boundary and the .harness project model","status":"implemented","test":"npm run check:patch-ledger","removal":"Retain while the downstream Harness model is maintained","upstream":"Joi-only governance record","authorization":"docs/downstream/joi-harness-model.md"},
  {"id":"PATCH-693","ticket":"JOI-HARNESS-MODEL","path":".harness/project.json","type":"A","reason":"HarnessL3 project registration for this worktree","status":"implemented","test":"npm run check:patch-ledger","removal":"Review when the Harness project model is retired","upstream":"Joi-only Harness project model","authorization":"docs/downstream/joi-harness-model.md"},
  {"id":"PATCH-694","ticket":"JOI-HARNESS-MODEL","path":".harness/aliases.json","type":"A","reason":"HarnessL3 alias table for the project model","status":"implemented","test":"npm run check:patch-ledger","removal":"Review when the Harness project model is retired","upstream":"Joi-only Harness project model","authorization":"docs/downstream/joi-harness-model.md"},
  {"id":"PATCH-695","ticket":"JOI-HARNESS-MODEL","path":".harness/evidence.json","type":"A","reason":"HarnessL3 evidence bindings for the modeled Joi seams","status":"implemented","test":"npm run check:patch-ledger","removal":"Review when the Harness project model is retired","upstream":"Joi-only Harness project model","authorization":"docs/downstream/joi-harness-model.md"},
  {"id":"PATCH-696","ticket":"JOI-HARNESS-MODEL","path":".harness/model/main.c4","type":"A","reason":"LikeC4 model of the native HarnessL3 integration and Joi transcript presentation","status":"implemented","test":"npm run check:patch-ledger","removal":"Review when the Harness project model is retired","upstream":"Joi-only Harness project model","authorization":"docs/downstream/joi-harness-model.md"},
  {"id":"PATCH-697","ticket":"JOI-HARNESS-MODEL","path":"AGENTS.md","type":"M","reason":"Document the HarnessL3 read-only CLI boundary and Joi-side Harness ownership","status":"implemented","test":"npm run check:patch-ledger","removal":"Review when upstream adopts an equivalent boundary","upstream":"Pi v1.8.0 AGENTS.md","authorization":"docs/downstream/joi-harness-model.md"},
  {"id":"PATCH-698","ticket":"JOI-TRANSCRIPT-GROUPS","path":"packages/coding-agent/src/joi/transcript-groups.ts","type":"A","reason":"Group consecutive quiet tool calls in the Joi view while preserving logical transcript children","status":"implemented","test":"test/joi/transcript.test.ts","removal":"Remove when upstream supports equivalent grouping","upstream":"Pi v1.8.0 Container and fullscreen mouse dispatch","authorization":"docs/downstream/joi-v1.8.0-upgrade.md"},
  {"id":"PATCH-699","ticket":"JOI-TRANSCRIPT-GROUPS","path":"packages/coding-agent/src/modes/interactive/components/assistant-message.ts","type":"M","reason":"Expose whether a tool-only assistant prelude contains only hidden thinking for Joi grouping","status":"implemented","test":"test/joi/transcript.test.ts; test/assistant-message.test.ts","removal":"Remove with the Joi group projection when an upstream equivalent exists","upstream":"Pi v1.8.0 AssistantMessageComponent","authorization":"docs/downstream/joi-v1.8.0-upgrade.md"},
  {"id":"PATCH-700","ticket":"JOI-TRANSCRIPT-GROUPS","path":"packages/coding-agent/src/modes/interactive/components/tool-execution.ts","type":"M","reason":"Expose read-only live presentation metadata for Joi group summaries","status":"implemented","test":"test/joi/transcript.test.ts; test/tool-execution-component.test.ts","removal":"Remove with the Joi group projection when an upstream equivalent exists","upstream":"Pi v1.8.0 ToolExecutionComponent","authorization":"docs/downstream/joi-v1.8.0-upgrade.md"},
  {"id":"PATCH-701","ticket":"JOI-LLM","path":"packages/coding-agent/src/joi/model-network-capabilities.ts","type":"A","reason":"Discover protocol support and model capability flags for new custom networks without valid inference requests","status":"implemented","test":"test/joi/model-network-editor.test.ts","removal":"Remove when upstream provides equivalent capability discovery","upstream":"Pi v1.7.0 has no Joi capability discovery","authorization":"docs/downstream/joi-model-network-contract.md"},
  {"id":"PATCH-702","ticket":"JOI-LLM","path":"packages/coding-agent/test/joi/model-network-editor.test.ts","type":"A","reason":"Drive the shipped browser editor events for protocol detection and capability defaults","status":"implemented","test":"test/joi/model-network-editor.test.ts","removal":"Remove with the capability discovery module","upstream":"Joi-only web editor tests","authorization":"docs/downstream/joi-model-network-contract.md"},
  {"id":"PATCH-703","ticket":"JOI-TASK-WORKFLOW","path":"packages/coding-agent/src/core/system-prompt.ts","type":"M","reason":"Add the Joi-only progress update rules to the default system prompt","status":"implemented","test":"test/system-prompt.test.ts","removal":"Remove when upstream adopts equivalent progress guidance","upstream":"Pi v1.8.0 default prompt rules","authorization":"docs/downstream/joi-task-workflow-release.md"},
  {"id":"PATCH-704","ticket":"JOI-TASK-WORKFLOW","path":"packages/coding-agent/test/system-prompt.test.ts","type":"M","reason":"Cover the Joi-only progress update rules and the unchanged Pi prompt","status":"implemented","test":"test/system-prompt.test.ts","removal":"Review alongside the system prompt seam","upstream":"Pi v1.8.0 system prompt tests","authorization":"docs/downstream/joi-task-workflow-release.md"},
  {"id":"PATCH-705","ticket":"JOI-HARNESS","path":"packages/coding-agent/src/extensions/harness/downstream/free-input-selector.ts","type":"A","reason":"Type the Harness free-input select entry in place instead of opening a second dialog","status":"implemented","test":"test/harness-ask-user.test.ts","removal":"Remove when the host selector offers an inline input entry","upstream":"Pi v1.8.0 selector has no inline input entry","authorization":"Existing independent src/extensions/harness addition predicate; no new exception"},
  {"id":"PATCH-706","ticket":"JOI-README","path":"docs/downstream/joi-readme.md","type":"A","reason":"Record the owner's approval to register the rewritten root README","status":"implemented","test":"npm run check:patch-ledger","removal":"Retain while the downstream README section is maintained","upstream":"Joi-only governance record","authorization":"docs/downstream/joi-readme.md"},
  {"id":"PATCH-707","ticket":"JOI-README","path":"README.md","type":"M","reason":"Add the Joi install and usage section above the unchanged upstream Pi README","status":"implemented","test":"docs/downstream/joi-readme.md","removal":"Remove when upstream Pi ships an equivalent Joi install section","upstream":"Pi v1.8.0 README","authorization":"docs/downstream/joi-readme.md"},
  {"id":"PATCH-708","ticket":"JOI-SUBAGENT","path":"docs/downstream/joi-subagent-release.md","type":"A","reason":"Record the owner's approval to ship subagent as a built-in extension and remove the example it replaces","status":"implemented","test":"npm run check:patch-ledger","removal":"Retain while the built-in subagent extension is maintained","upstream":"Joi-only governance record","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-709","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/src/extensions/subagent/README.md","type":"A","reason":"Document the built-in subagent extension","status":"implemented","test":"npm run check","removal":"Remove with the built-in subagent extension","upstream":"Pi v1.8.0 examples/extensions/subagent/README.md","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-710","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/src/extensions/subagent/agents.ts","type":"A","reason":"Load user, project and built-in subagent definitions for the built-in tool","status":"implemented","test":"test/subagent-extension.test.ts","removal":"Remove with the built-in subagent extension","upstream":"Pi v1.8.0 examples/extensions/subagent/agents.ts","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-711","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/src/extensions/subagent/default-agents.ts","type":"A","reason":"Built-in scout, planner, reviewer and worker agent definitions","status":"implemented","test":"test/subagent-extension.test.ts","removal":"Remove with the built-in subagent extension","upstream":"Pi v1.8.0 example agent prompt files","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-712","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/src/extensions/subagent/index.ts","type":"A","reason":"Built-in subagent tool with single, parallel and chain modes","status":"implemented","test":"test/subagent-extension.test.ts","removal":"Remove with the built-in subagent extension","upstream":"Pi v1.8.0 examples/extensions/subagent/index.ts","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-713","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/src/extensions/subagent/pi-invocation.ts","type":"A","reason":"Run each subagent in a separate Joi process with its own context","status":"implemented","test":"test/subagent-extension.test.ts","removal":"Remove with the built-in subagent extension","upstream":"Pi v1.8.0 example child process invocation","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-714","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/src/extensions/subagent/workflows.ts","type":"A","reason":"Provide the implement, scout-and-plan and implement-and-review chain commands","status":"implemented","test":"test/subagent-extension.test.ts","removal":"Remove with the built-in subagent extension","upstream":"Pi v1.8.0 example prompt workflows","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-715","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/docs/extensions.md","type":"M","reason":"Drop the removed subagent example from the extension example table","status":"implemented","test":"npm run check","removal":"Restore the row when the example returns","upstream":"Pi v1.8.0 extension documentation","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-716","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/examples/README.md","type":"M","reason":"Drop subagents from the example custom tool list","status":"implemented","test":"npm run check","removal":"Restore the wording when the example returns","upstream":"Pi v1.8.0 examples README","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-717","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/examples/extensions/README.md","type":"M","reason":"Drop the removed subagent example row","status":"implemented","test":"npm run check","removal":"Restore the row when the example returns","upstream":"Pi v1.8.0 extension examples README","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-718","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/examples/tsconfig.json","type":"M","reason":"Stop type-checking the moved subagent tests against the extension view","status":"implemented","test":"npm run check","removal":"Restore the includes when the example returns","upstream":"Pi v1.8.0 examples tsconfig","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-719","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/test/subagent-extension.test.ts","type":"M","reason":"Cover the built-in subagent extension instead of the removed example","status":"implemented","test":"test/subagent-extension.test.ts","removal":"Review with the built-in subagent extension","upstream":"Pi v1.8.0 subagent example tests","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-720","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/test/suite/regressions/8261-subagent-project-trust.test.ts","type":"M","reason":"Cover project trust for the built-in subagent extension","status":"implemented","test":"test/suite/regressions/8261-subagent-project-trust.test.ts","removal":"Review with the built-in subagent extension","upstream":"Pi v1.8.0 subagent project trust regression","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-721","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/examples/extensions/subagent/README.md","type":"D","reason":"Remove the upstream subagent example replaced by the built-in extension","status":"implemented","test":"npm run check:patch-ledger","removal":"Restore with the example if the built-in extension is removed","upstream":"Pi v1.8.0 examples/extensions/subagent","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-722","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/examples/extensions/subagent/agents.ts","type":"D","reason":"Remove the upstream subagent example replaced by the built-in extension","status":"implemented","test":"npm run check:patch-ledger","removal":"Restore with the example if the built-in extension is removed","upstream":"Pi v1.8.0 examples/extensions/subagent","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-723","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/examples/extensions/subagent/agents/planner.md","type":"D","reason":"Remove the upstream subagent example replaced by the built-in extension","status":"implemented","test":"npm run check:patch-ledger","removal":"Restore with the example if the built-in extension is removed","upstream":"Pi v1.8.0 examples/extensions/subagent","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-724","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/examples/extensions/subagent/agents/reviewer.md","type":"D","reason":"Remove the upstream subagent example replaced by the built-in extension","status":"implemented","test":"npm run check:patch-ledger","removal":"Restore with the example if the built-in extension is removed","upstream":"Pi v1.8.0 examples/extensions/subagent","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-725","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/examples/extensions/subagent/agents/scout.md","type":"D","reason":"Remove the upstream subagent example replaced by the built-in extension","status":"implemented","test":"npm run check:patch-ledger","removal":"Restore with the example if the built-in extension is removed","upstream":"Pi v1.8.0 examples/extensions/subagent","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-726","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/examples/extensions/subagent/agents/worker.md","type":"D","reason":"Remove the upstream subagent example replaced by the built-in extension","status":"implemented","test":"npm run check:patch-ledger","removal":"Restore with the example if the built-in extension is removed","upstream":"Pi v1.8.0 examples/extensions/subagent","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-727","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/examples/extensions/subagent/index.ts","type":"D","reason":"Remove the upstream subagent example replaced by the built-in extension","status":"implemented","test":"npm run check:patch-ledger","removal":"Restore with the example if the built-in extension is removed","upstream":"Pi v1.8.0 examples/extensions/subagent","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-728","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/examples/extensions/subagent/prompts/implement-and-review.md","type":"D","reason":"Remove the upstream subagent example replaced by the built-in extension","status":"implemented","test":"npm run check:patch-ledger","removal":"Restore with the example if the built-in extension is removed","upstream":"Pi v1.8.0 examples/extensions/subagent","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-729","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/examples/extensions/subagent/prompts/implement.md","type":"D","reason":"Remove the upstream subagent example replaced by the built-in extension","status":"implemented","test":"npm run check:patch-ledger","removal":"Restore with the example if the built-in extension is removed","upstream":"Pi v1.8.0 examples/extensions/subagent","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-730","ticket":"JOI-SUBAGENT","path":"packages/coding-agent/examples/extensions/subagent/prompts/scout-and-plan.md","type":"D","reason":"Remove the upstream subagent example replaced by the built-in extension","status":"implemented","test":"npm run check:patch-ledger","removal":"Restore with the example if the built-in extension is removed","upstream":"Pi v1.8.0 examples/extensions/subagent","authorization":"docs/downstream/joi-subagent-release.md"},
  {"id":"PATCH-731","ticket":"JOI-L3-SYNC","path":"docs/downstream/l3-sync-performance.md","type":"A","reason":"Pointer to the HarnessL3 sync performance spec and the Joi-side work items","status":"implemented","test":"npm run check:patch-ledger","removal":"Retain while the sync performance work is referenced","upstream":"Joi-only downstream record","authorization":"Existing independent docs/downstream addition predicate; no new exception"},
  {"id":"PATCH-732","ticket":"JOI-WATCHDOG","path":"docs/downstream/joi-watchdog-release.md","type":"A","reason":"Record the owner's approval for the shell watchdog and its per-call abort seam","status":"implemented","test":"npm run check:patch-ledger","removal":"Retain while the shell watchdog is maintained","upstream":"Joi-only governance record","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-733","ticket":"JOI-WATCHDOG","path":"packages/coding-agent/src/joi/tool-watchdog.ts","type":"A","reason":"Stop a shell call without a timeout once it has run 90 seconds and printed nothing new for 30 seconds","status":"implemented","test":"test/joi/tool-watchdog.test.ts","removal":"Review when Pi ships an equivalent shell watchdog","upstream":"Pi v1.8.0 bash tool has an optional timeout and no progress probe","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-734","ticket":"JOI-WATCHDOG","path":"packages/coding-agent/test/joi/tool-watchdog.test.ts","type":"A","reason":"Cover the watchdog's stop, silence, explicit-timeout and truncation rules","status":"implemented","test":"test/joi/tool-watchdog.test.ts","removal":"Remove with the shell watchdog","upstream":"Joi-only extension tests","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-735","ticket":"JOI-WATCHDOG","path":"packages/agent/CHANGELOG.md","type":"M","reason":"Record the per-call abort addition","status":"implemented","test":"npm run check","removal":"Retain while the per-call abort seam is maintained","upstream":"Pi v1.8.0 agent package changelog","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-736","ticket":"JOI-WATCHDOG","path":"packages/agent/src/agent-loop.ts","type":"M","reason":"Derive one abort signal per top-level tool call and register it with the host","status":"implemented","test":"packages/agent test/agent-loop.test.ts","removal":"Review when Pi ships per-call abort","upstream":"Pi v1.8.0 agent loop passes the run signal to every call","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-737","ticket":"JOI-WATCHDOG","path":"packages/agent/src/agent.ts","type":"M","reason":"Expose Agent.abortToolCall and register running calls","status":"implemented","test":"packages/agent test/agent.test.ts","removal":"Review when Pi ships per-call abort","upstream":"Pi v1.8.0 Agent aborts only the whole run","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-738","ticket":"JOI-WATCHDOG","path":"packages/agent/src/types.ts","type":"M","reason":"Add RegisterToolCallAbort and AgentLoopConfig.registerToolCallAbort","status":"implemented","test":"packages/agent test/agent-loop.test.ts","removal":"Review when Pi ships per-call abort","upstream":"Pi v1.8.0 agent loop configuration","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-739","ticket":"JOI-WATCHDOG","path":"packages/agent/test/agent-loop.test.ts","type":"M","reason":"Cover per-call abort, run abort and nested calls","status":"implemented","test":"packages/agent test/agent-loop.test.ts","removal":"Review with the per-call abort seam","upstream":"Pi v1.8.0 agent loop tests","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-740","ticket":"JOI-WATCHDOG","path":"packages/agent/test/agent.test.ts","type":"M","reason":"Cover Agent.abortToolCall","status":"implemented","test":"packages/agent test/agent.test.ts","removal":"Review with the per-call abort seam","upstream":"Pi v1.8.0 agent tests","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-741","ticket":"JOI-WATCHDOG","path":"packages/coding-agent/src/core/agent-session.ts","type":"M","reason":"Bind ctx.abortToolCall to the agent","status":"implemented","test":"test/extensions-runner.test.ts","removal":"Review when Pi exposes per-call abort to extensions","upstream":"Pi v1.8.0 extension context actions","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-742","ticket":"JOI-WATCHDOG","path":"packages/coding-agent/src/core/extensions/runner.ts","type":"M","reason":"Expose abortToolCall on the extension context","status":"implemented","test":"test/extensions-runner.test.ts","removal":"Review when Pi exposes per-call abort to extensions","upstream":"Pi v1.8.0 extension runner context","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-743","ticket":"JOI-WATCHDOG","path":"packages/coding-agent/src/core/extensions/types.ts","type":"M","reason":"Add abortToolCall to ExtensionContext and ExtensionContextActions","status":"implemented","test":"test/extensions-runner.test.ts; test/trigger-compact-extension.test.ts","removal":"Review when Pi exposes per-call abort to extensions","upstream":"Pi v1.8.0 extension API types","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-744","ticket":"JOI-WATCHDOG","path":"packages/coding-agent/test/extensions-runner.test.ts","type":"M","reason":"Cover the abortToolCall context action and add it to the context fixture","status":"implemented","test":"test/extensions-runner.test.ts","removal":"Review with the extension context change","upstream":"Pi v1.8.0 extension runner tests","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-745","ticket":"JOI-WATCHDOG","path":"packages/coding-agent/test/trigger-compact-extension.test.ts","type":"M","reason":"Add abortToolCall to the extension context fixture","status":"implemented","test":"test/trigger-compact-extension.test.ts","removal":"Review with the extension context change","upstream":"Pi v1.8.0 example extension test","authorization":"docs/downstream/joi-watchdog-release.md"},
  {"id":"PATCH-746","ticket":"JOI-HARNESS","path":"packages/coding-agent/test/joi/harness-idle.test.ts","type":"A","reason":"Test idle capture invalidation and receipt recovery","status":"implemented","test":"test/joi/harness-idle.test.ts","removal":"Review with embedded Harness support","upstream":"Joi integration","authorization":"docs/downstream/joi-task-workflow-release.md"},
  {"id":"PATCH-747","ticket":"JOI-HARNESS","path":"scripts/downstream/agent-edition/harness.mjs","type":"A","reason":"Sync a clean Harness commit and verify the embedded package","status":"implemented","test":"npm run harness:check","removal":"Review with embedded Harness support","upstream":"Joi integration","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-748","ticket":"JOI-HARNESS","path":"scripts/downstream/agent-edition/harnessl3.tgz","type":"A","reason":"Build Joi independently of the Harness checkout","status":"implemented","test":"npm run harness:check","removal":"Review with embedded Harness support","upstream":"Joi integration","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-749","ticket":"JOI-HARNESS-MODEL","path":".agents/skills/joi-harness-update/SKILL.md","type":"A","reason":"Document the requested coordinated local updates from one clean HarnessL3 commit","status":"implemented","test":"Validate the skill and verify both installed engine fingerprints against the pinned archive","removal":"Review when the separate HarnessL3 and Joi installations are retired","upstream":"Joi-specific update workflow","authorization":"docs/downstream/joi-harness-model.md"},
  {"id":"PATCH-750","ticket":"JOI-UI","path":"packages/coding-agent/src/modes/interactive/components/joi-startup.ts","type":"A","reason":"Match the Joi welcome and compact header with a brief startup animation","status":"implemented","test":"packages/coding-agent/test/joi/branding-web.test.ts","removal":"Review when upstream supports edition-specific startup surfaces","upstream":"Joi-only interactive startup","authorization":"docs/downstream/joi-cli-branding-web.md"},
  {"id":"PATCH-751","ticket":"JOI-UI","path":"packages/coding-agent/src/core/keybindings.ts","type":"M","reason":"Register configurable Joi-only shortcuts to open model settings and the Harness tab","status":"implemented","test":"packages/coding-agent/test/joi/branding-web.test.ts","removal":"Review when upstream supports edition-specific web shortcuts","upstream":"Joi-only Web UI","authorization":"docs/downstream/joi-cli-branding-web.md"},
  {"id":"PATCH-752","ticket":"JOI-LLM","path":"packages/coding-agent/src/core/model-runtime.ts","type":"M","reason":"Apply Joi model network registrations in one awaited refresh before resolving the startup default","status":"implemented","test":"packages/coding-agent/test/joi/model-network-runtime.test.ts","removal":"Review when upstream supports awaited native provider batches","upstream":"Single-provider registration starts a detached availability refresh","authorization":"docs/downstream/joi-agent-implementation-report.md"},
  {"id":"PATCH-753","ticket":"JOI-WS","path":"apps/p2/package.json","type":"M","reason":"Pin ws 8.23.2 for production WebSocket connections","status":"implemented","test":"npm audit --omit=dev --audit-level=moderate","removal":"Remove when the upstream baseline includes the ws fix","upstream":"v1.8.0 resolves ws 8.21.0","authorization":"Owner-approved npm audit fix for GHSA-37g9-w4hg-h9qr"},
  {"id":"PATCH-755","ticket":"JOI-WS","path":"apps/p4/package.json","type":"M","reason":"Pin ws 8.23.2 for production WebSocket connections","status":"implemented","test":"npm audit --omit=dev --audit-level=moderate","removal":"Remove when the upstream baseline includes the ws fix","upstream":"v1.8.0 resolves ws 8.21.0","authorization":"Owner-approved npm audit fix for GHSA-37g9-w4hg-h9qr"},
  {"id":"PATCH-756","ticket":"JOI-WS","path":"packages/chord/package.json","type":"M","reason":"Use the patched ws release in Chord tests","status":"implemented","test":"npm audit --omit=dev --audit-level=moderate","removal":"Remove when the upstream baseline includes the ws fix","upstream":"v1.8.0 resolves ws 8.21.0","authorization":"Owner-approved npm audit fix for GHSA-37g9-w4hg-h9qr"},
  {"id":"PATCH-757","ticket":"JOI-WS","path":"package-lock.json","type":"M","reason":"Lock the patched ws and minimatch releases across the workspace","status":"implemented","test":"npm audit --omit=dev --audit-level=moderate","removal":"Remove when the upstream baseline includes both dependency fixes","upstream":"v1.8.0 resolves ws 8.21.0 and minimatch 11.0.9","authorization":"Owner-approved npm audit fix for GHSA-37g9-w4hg-h9qr and GHSA-3924-r96c-gp9w"},
  {"id":"PATCH-758","ticket":"JOI-WS","path":"packages/coding-agent/install-lock/package-lock.json","type":"M","reason":"Keep the coding agent installer on the patched ws and minimatch releases","status":"implemented","test":"npm run check:install-lock:coding-agent","removal":"Remove when the upstream baseline includes both dependency fixes","upstream":"v1.8.0 resolves ws 8.21.0 and minimatch 11.0.9","authorization":"Owner-approved npm audit fix for GHSA-37g9-w4hg-h9qr and GHSA-3924-r96c-gp9w"},
  {"id":"PATCH-759","ticket":"JOI-MINIMATCH","path":"packages/coding-agent/package.json","type":"M","reason":"Pin minimatch 11.0.12 for agent model selection, package filtering and file searches","status":"implemented","test":"npm audit --omit=dev --audit-level=low","removal":"Remove when the upstream baseline includes the minimatch fix","upstream":"v1.8.0 pins minimatch 11.0.9","authorization":"Owner-approved npm audit fix for GHSA-3924-r96c-gp9w"},
  {"id":"PATCH-760","ticket":"JOI-RETRY","path":"packages/ai/src/utils/retry.ts","type":"M","reason":"Retry gateway failures reporting an interrupted upstream model response","status":"implemented","test":"packages/ai/test/retry.test.ts","removal":"Remove when upstream recognizes this gateway error","upstream":"Pi v1.8.0 only matches the stream interruption wording","authorization":"2026-12-14 user request to commit the verified Joi retry fix and update the local CLI"},
  {"id":"PATCH-761","ticket":"JOI-RETRY","path":"packages/ai/test/retry.test.ts","type":"M","reason":"Cover the gateway message and exclude user interruptions","status":"implemented","test":"packages/ai/test/retry.test.ts","removal":"Remove when upstream recognizes this gateway error","upstream":"Pi v1.8.0 only matches the stream interruption wording","authorization":"2026-12-14 user request to commit the verified Joi retry fix and update the local CLI"},
  {"id":"PATCH-762","ticket":"JOI-RETRY","path":"packages/ai/CHANGELOG.md","type":"M","reason":"Document the upstream model response retry fix","status":"implemented","test":"packages/ai/test/retry.test.ts","removal":"Remove when upstream recognizes this gateway error","upstream":"Pi v1.8.0 only matches the stream interruption wording","authorization":"2026-12-14 user request to commit the verified Joi retry fix and update the local CLI"},
  {"id":"PATCH-763","ticket":"JOI-UPGRADE-1.10.0","path":"docs/downstream/joi-v1.10.0-upgrade.md","type":"A","reason":"Record the Pi v1.10.0 upgrade and conflict resolutions","status":"implemented","test":"npm run build:offline && npm run check:patch-ledger","removal":"Keep for reproducible historical builds","upstream":"Pi v1.10.0","authorization":"docs/downstream/joi-v1.10.0-upgrade.md"},
  {"id":"PATCH-764","ticket":"JOI-UPGRADE-1.10.0","path":"docs/downstream/catalog/v1.10.0/lock.json","type":"A","reason":"Pin pi-ai archive integrity and provider hashes","status":"implemented","test":"npm run build:offline && npm run check:patch-ledger","removal":"Keep for reproducible historical builds","upstream":"Pi v1.10.0","authorization":"docs/downstream/joi-v1.10.0-upgrade.md"},
  {"id":"PATCH-765","ticket":"JOI-UPGRADE-1.10.0","path":"docs/downstream/catalog/v1.10.0/models.all.json","type":"A","reason":"Reproduce the official offline model catalog","status":"implemented","test":"npm run build:offline && npm run check:patch-ledger","removal":"Keep for reproducible historical builds","upstream":"Pi v1.10.0","authorization":"docs/downstream/joi-v1.10.0-upgrade.md"},
  {"id":"PATCH-766","ticket":"JOI-UPGRADE-1.10.0","path":"packages/chord/test/examples/39-browser-build/main.ts","type":"M","reason":"Backport the upstream useLiteralKeys fix for a clean pre-commit check","status":"implemented","test":"node --conditions=source test/examples/39-browser-build/main.ts","removal":"Drop when the baseline includes 7175d0663","upstream":"earendil-works/pi@7175d0663","authorization":"docs/downstream/joi-v1.10.0-upgrade.md"},
  {"id":"PATCH-767","ticket":"JOI-UPGRADE-1.10.0","path":"packages/chord/test/examples/49-plugin-api/main.ts","type":"M","reason":"Backport the upstream useLiteralKeys fix for a clean pre-commit check","status":"implemented","test":"node --conditions=source test/examples/49-plugin-api/main.ts","removal":"Drop when the baseline includes 7175d0663","upstream":"earendil-works/pi@7175d0663","authorization":"docs/downstream/joi-v1.10.0-upgrade.md"},
  {"id":"PATCH-768","ticket":"JOI-SDK","path":".github/workflows/joi-sdk-release.yml","type":"A","reason":"Release a single verified SDK set without changing the latest CLI release","status":"implemented","test":"npm run release:sdk:verify; npm run check:patch-ledger","removal":"Review when the SDK distribution changes","upstream":"Pi v1.10.0 publishes all workspaces together","authorization":"docs/downstream/joi-release.md"},
  {"id":"PATCH-769","ticket":"JOI-SDK","path":"docs/downstream/joi-sdk.md","type":"A","reason":"Document the SDK packages, installation and offline session","status":"implemented","test":"npm run release:sdk:verify; npm run check:patch-ledger","removal":"Review when the SDK distribution changes","upstream":"Pi v1.10.0 publishes all workspaces together","authorization":"docs/downstream/joi-sdk.md"},
  {"id":"PATCH-770","ticket":"JOI-SDK","path":"scripts/downstream/sdk/version.json","type":"A","reason":"Version the SDK separately from Joi CLI and Pi","status":"implemented","test":"npm run release:sdk:verify; npm run check:patch-ledger","removal":"Review when the SDK distribution changes","upstream":"Pi v1.10.0 publishes all workspaces together","authorization":"docs/downstream/joi-sdk.md"},
  {"id":"PATCH-771","ticket":"JOI-SDK","path":"scripts/downstream/sdk/verify-release.mjs","type":"A","reason":"Pack and verify the three scoped SDK libraries","status":"implemented","test":"npm run release:sdk:verify; npm run check:patch-ledger","removal":"Review when the SDK distribution changes","upstream":"Pi v1.10.0 publishes all workspaces together","authorization":"docs/downstream/joi-sdk.md"},
  {"id":"PATCH-772","ticket":"JOI-SDK","path":"scripts/downstream/sdk/consumer.mts","type":"A","reason":"Check types and a faux conversation from a clean external consumer","status":"implemented","test":"npm run release:sdk:verify; npm run check:patch-ledger","removal":"Review when the SDK distribution changes","upstream":"Pi v1.10.0 publishes all workspaces together","authorization":"docs/downstream/joi-sdk.md"},
  {"id":"PATCH-773","ticket":"JOI-SDK","path":"packages/coding-agent/src/joi/sdk.ts","type":"A","reason":"Start Joi workflows, model networks and the local web service for SDK sessions","status":"implemented","test":"npm run release:sdk:verify; npm run check:patch-ledger","removal":"Review when the SDK distribution changes","upstream":"Pi v1.10.0 leaves built-in selection and extension startup to SDK hosts","authorization":"docs/downstream/joi-release.md"}
]
```

## B-13 fingerprint revisions v4

独立版本化沿革，不覆盖库存记录的 id、顺序、状态或原指纹。PATCH-352 是既有 addition 分类的接线指纹，PATCH-359 由 REQ-CON-B13-V4-EXCEPTION 本次明确授权当前字节；本附录不能扩展策略。

```ledger-revisions-v4
[
  {"id":"PATCH-352","path":"packages/coding-agent/src/extensions/harness/downstream/index.ts","ticket":"B-13","type":"A","bytes":7329,"sha256":"4dee137f67eecb67d992c4400ed3cd7f81cc0b54e19d0d05337952cd178ef7c8"},
  {"id":"PATCH-359","path":"packages/coding-agent/test/harness-extension.test.ts","ticket":"B-13","type":"A","bytes":3426,"sha256":"9bf25a1cbc8fcba8a9d2732c3457f1fb3ed577ef6ce896f37ee61fb48882eec0"}
]
```

## B-13 最终治理指纹沿革（2026-12-03）

以下为当前字节证据，不是新的策略绑定或授权。保留原库存历史指纹以便重建旧385条；PATCH-092/093 是本轮开工已部署的门禁及测试，本轮未修改它们。PATCH-208/350 为本次状态板和缺口快照更新，PATCH-408 为明确授权来源更正，PATCH-409 是新报告。原 PATCH-408 授权措辞保存在 `.artifacts/b13-closure/ledger-before.md`，不倒签历史授权。当前指纹取代相应历史指纹用于现行交付对账，不改变 v4 固定沿革或 guard 逻辑。

| ID | 精确路径 | 当前 bytes | 当前 SHA-256 |
|---|---|---:|---|
| PATCH-092 | scripts/downstream/verify-patch-ledger.mjs | 16334 | b5352daf93e2aa931eb2f27108ff17f8a769e1ad32c37a0feb9553b1b188ae98 |
| PATCH-093 | scripts/downstream/verify-patch-ledger.test.mjs | 15885 | 3eff505413adb2a3c9397277feca6b52314dfcdb5a3803011a2533761f90b4ee |
| PATCH-208 | docs/downstream/plan-b-status.md | 8485 | 916508787471b7151b18bf22a9cebc2fb56c8f88bbbdf630d72f8b1ddc74fa6b |
| PATCH-350 | docs/downstream/gap-register-2026-12-03.md | 13644 | 2cd27d5d3d4d25c6f15778dd4c2e67dfce6105c3acee442a03ff3853cd74273c |
| PATCH-408 | docs/downstream/b03-harness-test-exception-v4.md | 1233 | 21ec055339bd79a105a70cbbaa9fb3a5d44ae0fbae79688b1ec5496005b2679f |
| PATCH-409 | docs/downstream/b13-closure-report.md | 8952 | 353e8fa368568e4dc3accaabd7471eba15e0b08df12178ad62150ac7ae525d9b |


## 第 23 层现行文档指纹沿革（2026-12-03）

仅更新任务明确指定的两个状态文档，旧条目及旧时点记录保留。现行指纹不是授权或新的例外。

| ID | 精确路径 | 当前 bytes | 当前 SHA-256 |
|---|---|---:|---|
| PATCH-208 | docs/downstream/plan-b-status.md | 11973 | 26f8d873ce68fced4b5cb548a26bb3fd5716a1dd52fbe53b6a37dac0bd5401d6 |
| PATCH-350 | docs/downstream/gap-register-2026-12-03.md | 18469 | 30bbc88e66c0adb2fc14c9ff420187c8e92fe92c8cad3b4da905040637acdbbc |

## 第 24 层现行文档指纹沿革（2026-12-03）

本层对 ledger JSON 块为结构性插入（原末条 PATCH-601 的 `}` 变为 `},` 后追加六条），不是整文件纯字节追加；原 601 条 id/顺序/字段与历史结构、v1–v4 绑定逐字节保留，可重建。下列为现行字节证据，不是新策略绑定或授权。B-21 三文件为本层只读诊断后在私有 addition 模块内的最小 lint/类型/格式修复（行为不变，模块 14/14 重测通过），原 PATCH-502/503/508 历史指纹保留以便重建。

| ID | 精确路径 | 原 bytes | 原 SHA-256 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|---:|---|
| PATCH-502 | packages/coding-agent/src/extensions/harness/b21-skills/health.ts | 3429 | beee350f21a5078c2ac67f791ce7e16e20662c26c25b4f75cb72907218b97b25 | 3499 | 589364d38398d17ff6a6a2b1a537d891b73a77924c80f6b301a7e28cc6933844 |
| PATCH-503 | packages/coding-agent/src/extensions/harness/b21-skills/index.ts | 381 | 5266803c0bd4859721a88244a9087072476fc48dd8e6a78a3c0ef47ec8aa5c0d | 388 | 45e243a21109be0fec9d14b8adb99c2a1c50624877e20a680d55797578f81dd5 |
| PATCH-508 | packages/coding-agent/src/extensions/harness/b21-skills/seed.ts | 6575 | c5b6cde3541e1edaac17c171f4bf11d8789f3486d743b161a41debbb7dfac7b8 | 6695 | 22484b1adf8b89c13fd05d01d58ef12981ac753ce343edfce79e4d2988192bef |

状态板与缺口快照本层当前节更新后的现行指纹（旧时点记录保留）：

| ID | 精确路径 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|
| PATCH-208 | docs/downstream/plan-b-status.md | 15769 | e5b901def9101f3701984e4596d0bf1f596bce2c7241c5ddc34cf13661c70af0 |
| PATCH-350 | docs/downstream/gap-register-2026-12-03.md | 21843 | 9b07c41b4474e650434c764e6a0e0ff472df506da9aac3db8b427ad889fdc27f |

## 第 25 层现行文档指纹沿革（2026-12-03）

本层未新增任何 git 可见路径（报告/日志/归档均在已 ignore 的 `.artifacts/layer-25-closure/`），ledger JSON 块未新增条目，原 607 条 id/顺序/字段与 v1–v4 绑定、ledger-revisions-v4 块逐字节保留。仅追加本现行指纹沿革表（纯 Markdown，无新 JSON 块）。下列为状态板与缺口快照本层当前节更新后的现行字节证据，不是新策略绑定或授权；旧时点记录保留。

| ID | 精确路径 | 原 bytes | 原 SHA-256 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|---:|---|
| PATCH-208 | docs/downstream/plan-b-status.md | 15769 | e5b901def9101f3701984e4596d0bf1f596bce2c7241c5ddc34cf13661c70af0 | 19499 | 0a99f4d17d5ac0275ebe0b5efb6375a971a5c965e07da510d9f2e3d6c542c949 |
| PATCH-350 | docs/downstream/gap-register-2026-12-03.md | 21843 | 9b07c41b4474e650434c764e6a0e0ff472df506da9aac3db8b427ad889fdc27f | 24842 | 8cfb45331a04e5fd392027e674fa1a252764ee592a453bb80216a3de8cb2fbbd |

## 第 29 层现行文档指纹沿革（2026-12-03）

| ID | 精确路径 | 原 bytes | 原 SHA-256 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|---:|---|
| PATCH-208 | docs/downstream/plan-b-status.md | 19499 | 0a99f4d17d5ac0275ebe0b5efb6375a971a5c965e07da510d9f2e3d6c542c949 | 23072 | f1439432dc48f23bfce96510de9b1a237c3c0eb8dd5eb8fa6d32b885a98c6c32 |
| PATCH-350 | docs/downstream/gap-register-2026-12-03.md | 24842 | 8cfb45331a04e5fd392027e674fa1a252764ee592a453bb80216a3de8cb2fbbd | 30897 | 090b10c3b9f1778da966d287a65bdcfb69a05930e97d5c67538b81026f49f38b |

## 第 30 层现行文档指纹沿革（2026-12-03）

仅在唯一库存 JSON 数组末条 PATCH-607 的结束 `}` 后插入逗号及 PATCH-608/609 两条，再追加本表；不是整文件纯追加。原607项的全部字段、原文、顺序、状态及旧沿革可由删除该插入段和本表精确重建。依据本次普通 A 类两路径的独立准入和限定任务授权，不援引 B-13 的单次结构性接受作为通用授权，不新增例外或策略。原/新快照及插入字节位置见 `.artifacts/layer-30-b14-registration/`。本表是现行交付指纹，不是授权。

| ID | 精确路径 | 原 bytes | 原 SHA-256 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|---:|---|
| PATCH-208 | docs/downstream/plan-b-status.md | 23072 | f1439432dc48f23bfce96510de9b1a237c3c0eb8dd5eb8fa6d32b885a98c6c32 | 24408 | 459a4695fb09672e4cfcb3786ce7c6a382b5a05a5ddb7db1e9cfdc88eb8fd0b6 |
| PATCH-350 | docs/downstream/gap-register-2026-12-03.md | 30897 | 090b10c3b9f1778da966d287a65bdcfb69a05930e97d5c67538b81026f49f38b | 32175 | f429b644113decc51dfadc565d8a6d5941db467f896ac76fa17d044b5a1663e4 |

## 第 32 层现行文档指纹沿革（2026-12-04）

本层对唯一库存 JSON 数组做结构性插入：在原末条 PATCH-609 的结束 `}` 后插入逗号及 PATCH-610–619 十条，再追加本表；不是整文件纯追加。原609项的全部字段、原文、顺序、状态、旧沿革与 v1–v4 绑定逐字节保留，删除该插入段与本表即可精确重建。新条目 ticket 字段使用范围标签 LOCAL-EDITION（第31层后新限定范围，不是原票票号，不计为任何旧票完成）。类别准入依据 §4.3 与现行独立 guard 的 scripts/downstream/**、docs/downstream/** 新增 A 规则（负责人已确认）；不新增例外，ledger 不自授权。插入前 ledger 381798 B / bfaad9f878163b94479ff4b9623649cdabca6586cae525e36c419b6a60fcf82c；前后快照见 `.artifacts/layer-32-local-edition/acceptance-work/ledger-before.md` 与 `ledger-after.md`。本表是现行交付指纹，不是授权。

| ID | 精确路径 | bytes | SHA-256 |
|---|---|---:|---|
| PATCH-610 | scripts/downstream/local-edition/README.md | 6348 | 405e9224a706514126c8b4fd21ad52d7763f09fc3025ecedcd657e2ffbe56927 |
| PATCH-611 | scripts/downstream/local-edition/build.mjs | 4016 | fbc929c0a0ae0e034dc71bf8a96f0772da8767c1a6cd73aeeca5423c0b370b61 |
| PATCH-612 | scripts/downstream/local-edition/cli.mjs | 9146 | aed75d9645c630168e16572f4e03c756ef6429e4ae5741ccd46b48fa55927d07 |
| PATCH-613 | scripts/downstream/local-edition/library.mjs | 2129 | 50c9d5afeb7ad2c481b5e084df4b073b6aa351082d47deef3053a2ce431245e8 |
| PATCH-614 | scripts/downstream/local-edition/notebooks.mjs | 4087 | 71d56593e15fcf9ca4070589c32c74afe1976a536860477f64d517e5eee50116 |
| PATCH-615 | scripts/downstream/local-edition/package.json | 386 | 08ef68d6235791ba6fe1d80c6caa7d355bc8fc0be5151b6ae9ec55fe47119906 |
| PATCH-616 | scripts/downstream/local-edition/paths.mjs | 4564 | 9df9bc61ac9066031336648fc011dfb0b9dfa5d3b5330b6be9c8d032f1b93651 |
| PATCH-617 | scripts/downstream/local-edition/test.mjs | 9886 | 02c3e639f41e401419d9263177530d180747896636812bd83d36e580fc69316f |
| PATCH-618 | docs/downstream/local-edition-gaps.md | 8639 | 492ce5ada43ef5542f7dedaeb9c10ea90c41b42c6e800bc9866d183387b70faf |
| PATCH-619 | docs/downstream/local-edition-release.md | 6505 | 989f96d672b3fdd780f65e4ff3e417cff141ead7bc94f7888ec0ccedde8d8092 |

## 第 33 层现行文档指纹沿革（2026-12-04）

本轮实际退回第32层遗留的七个未登记、未跟踪候选，不为其登记，不新增例外或策略。依 §4.3 已有独立 A 类新增文档谓词及本轮限定两路径授权，仅更新 PATCH-618/619 文档的现行状态；各自原第32层文本可由移除新导航提示和第33层现行状态节逐字节重建。以下是现行交付字节证据，不是授权。库存 JSON 619 条（含原 id、顺序、全部字段、旧指纹和状态）、此前全部沿革及 v1–v4 固定绑定保持原文。原样双 guard 退回后 exit 0/0，完整 check 和离线 build exit 0；最终证据见 `.artifacts/layer-33-local-edition/retirement.md`。无 owner 签署，历史票面状态不升格。

| ID | 精确路径 | 原 bytes | 原 SHA-256 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|---:|---|
| PATCH-618 | docs/downstream/local-edition-gaps.md | 8639 | 492ce5ada43ef5542f7dedaeb9c10ea90c41b42c6e800bc9866d183387b70faf | 10885 | da2003d6c66e343e5fa7ef055d724b8031ebebec84c2c7959fabab20e2d00cc6 |
| PATCH-619 | docs/downstream/local-edition-release.md | 6505 | 989f96d672b3fdd780f65e4ff3e417cff141ead7bc94f7888ec0ccedde8d8092 | 7978 | 3edf59e2ceb3690f7bde102f284772b0ba4f8bdf943b55f4f75cbf9aaa43ba28 |

## 第 34 层 joi 源码身份指纹沿革（L34-02a，2026-12-05）

仅追加六条既有 A 类路径的现行字节记录，原库存 JSON 619 条、所有字段/顺序/状态/旧指纹及此前全部沿革（含 v1–v4 固定绑定）保留原字节。准入由冻结 §4.3、未改 verifier 的 type A scripts/downstream/ 谓词及本次 L34-02a 精确路径授权独立确定；本表不能授权或扩展例外。PATCH-614/616 未修改。产品 joi、私有包 @joi-pi/joi、版本 1.7.0-local.2、唯一 bin joi；内部数据根和 marker 不改。

本次新证据：.artifacts/layer-34-joi/identity-work/unit.log，完整限定单测 16/16（保留原13例），源码 --version/--help exit 0。构建脚本仅迁移输出目录和来源身份，基线、四锚、11输入、工具版本、许可与外部导入断言原字节保留。本次未打包、未安装、未执行全树 check/build 或安装后 E2E；历史第32/33层运行不替代新版。原样双 guard 当前均 exit 1（spawnSync git EPERM，未完成库存校验），最终记录见 .artifacts/layer-34-joi/identity-migration.md；后续须原样补验，不放宽门禁。跨平台待补；不提升旧票状态。

| ID | 精确路径 | 原 bytes | 原 SHA-256 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|---:|---|
| PATCH-610 | scripts/downstream/local-edition/README.md | 6348 | 405e9224a706514126c8b4fd21ad52d7763f09fc3025ecedcd657e2ffbe56927 | 7238 | 0e20110f5e1cf915dbba15620b0b7f614563236e96ef28fda2814019a560688c |
| PATCH-611 | scripts/downstream/local-edition/build.mjs | 4016 | fbc929c0a0ae0e034dc71bf8a96f0772da8767c1a6cd73aeeca5423c0b370b61 | 4021 | 275dd870dab3ee19396d9634b255c5d112dd219a3b64d0707e63199855a6536f |
| PATCH-612 | scripts/downstream/local-edition/cli.mjs | 9146 | aed75d9645c630168e16572f4e03c756ef6429e4ae5741ccd46b48fa55927d07 | 9151 | c5cb99efb1cffd28a25bbc3b9f4e904ddfc9c5d0409f8d69eb4ccc3b945b7df3 |
| PATCH-613 | scripts/downstream/local-edition/library.mjs | 2129 | 50c9d5afeb7ad2c481b5e084df4b073b6aa351082d47deef3053a2ce431245e8 | 2137 | db5f3cec53565c1070581c19823b05d46131f60b84c43ed46ad10b4deab4bdae |
| PATCH-615 | scripts/downstream/local-edition/package.json | 386 | 08ef68d6235791ba6fe1d80c6caa7d355bc8fc0be5151b6ae9ec55fe47119906 | 376 | 3ba912796b822a4dec26139d1fdc1f21629af8c080627cbcb5a666ce0636686c |
| PATCH-617 | scripts/downstream/local-edition/test.mjs | 9886 | 02c3e639f41e401419d9263177530d180747896636812bd83d36e580fc69316f | 13557 | 33800a15f06e79d0128db3f47534ab39453b8b1f4707a04e32ec5f53f6ccbb62 |


## 第 34 层 joi 构建取证文档指纹沿革（L34-02b/05，2026-12-05）

仅追加 PATCH-618/619 两份既有 A 文档的当前状态及使用边界，原文前缀逐字节保留。准入来自冻结 §4.3、未改 verifier 的 type A docs/downstream/ 谓词及本 Work 两精确路径授权；本表不构成授权。前序六源登记、原619项 JSON 的全部字节、字段/顺序/状态/旧指纹、既往沿革与 v1–v4 固定绑定均原样保全，不新增例外。

已实际执行：未改限定 build exit1（spawnSync git EPERM，无stage/tgz）；完整 npm run check exit1（TypeScript命名管道访问被拒绝/超时）；固定官方catalog离线build exit1（catalog校验通过，最终esbuild spawn EPERM）。原样双guard在本次文档沿革后执行，准确退出码见 .artifacts/layer-34-joi/build-report.md 和 build-work/guard-final.log、diff-guard-final.log；不预判通过。源码同前序，沿用16/16限定单测。未执行pack、bundle启动、安装或终端E2E。跨平台待补，原票状态不升格，无owner签署。

| ID | 精确路径 | 原 bytes | 原 SHA-256 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|---:|---|
| PATCH-618 | docs/downstream/local-edition-gaps.md | 10885 | da2003d6c66e343e5fa7ef055d724b8031ebebec84c2c7959fabab20e2d00cc6 | 13888 | 62d3c311ba1063b5da02d1b5cc674d19bccfbc390edc353437edaaffece85ee8 |
| PATCH-619 | docs/downstream/local-edition-release.md | 7978 | 3edf59e2ceb3690f7bde102f284772b0ba4f8bdf943b55f4f75cbf9aaa43ba28 | 11733 | 273ecd5855a6e67623038b4a1e42f867f575748ec157b48d1571858a6f40e62a |

## 第 34 层 joi 原生 shell 补缺文档指纹沿革（L34-02b/05，2026-12-05）

本次独立 Work work_a7a621c6-7647-4c64-acc0-2db1682891a1 只向 PATCH-618/619 追加真实新版构建/实包与工程门事实。准入来自本次两精确路径授权、冻结 §4.3 与未改 verifier 的既有 A 类 docs/downstream/ 谓词；ledger 不自授权。八源未改；原619库存全部字段/顺序/旧指纹/状态、前序源码身份沿革、v1～v4记录及绑定与整份400019字节旧前缀均保全，无新增库存或例外。

本次实测限定 build exit 0，四 Git 对象逐字节锚、11输入、单bundle、零警告和五Node内置外部导入通过；离线pack成功，新包19863 B、SHA-256 c833d3a188212efdc4fbb6b976044f949f207a65805e3fb48d7dc880e083b01f；实际6文件、许可/UPSTREAM与bundle字节核验通过。首次pack参数引号错误保留，修正仅限忽略目录驱动。完整 npm run check exit 0（九阶段，Biome无修复），固定官方catalog原校验的 npm run build:offline exit 0（89 bundle）。最终双guard在本追加之后原样执行，准确退出码与验证范围见 .artifacts/layer-34-joi/native-build-report.md 和 native-work/*guard-final.log；不提前宣称通过。包内bundle version/help exit 0不代表安装；未安装、未做普通终端joi或新版Windows E2E，L34-03/04仍待实测。同字节16/16单测复用已验收前序；原票状态与owner未签署不变，跨平台待补。

| ID | 精确路径 | 原 bytes | 原 SHA-256 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|---:|---|
| PATCH-618 | docs/downstream/local-edition-gaps.md | 13888 | 62d3c311ba1063b5da02d1b5cc674d19bccfbc390edc353437edaaffece85ee8 | 16969 | 06fcda7ae642ee84d5a9d4dc7e80482a012e58c3da8534190c98a3ea511d9b8b |
| PATCH-619 | docs/downstream/local-edition-release.md | 11733 | 273ecd5855a6e67623038b4a1e42f867f575748ec157b48d1571858a6f40e62a | 15172 | 1cdab62009ab91e546965b67ddaa9a5b987155a192f3788de765997bdaab8220 |

## 第 34 层 joi 安装与 E2E 文档指纹沿革（L34-03/04，2026-12-05）

本次 Work work_b4701cdf-4882-4ab1-950d-03135c98ddd8 依据已批准的两精确文档交付及冻结 §4.3、未改 verifier 的独立 A 类 docs/downstream/ 准入，只向 PATCH-618/619 末尾追加真实安装、入口、E2E、复现/卸载和缺口事实。本表不自授权；ledger 原402014 B完整前缀、唯一619项库存所有字段/顺序/旧指纹/状态、历史及v1–v4绑定保持原字节，不新增路径、库存、策略或例外。

消费前序同摘要真实tgz，用户级正常npm prefix单次离线安装exit0、added1，成功安装保留；已安装6文件与实包一致，三npm shim归属核定，cmd及PowerShell直接joi version/help均exit0。新版ConPTY最终5会话40/40断言、子进程全部exit0，覆盖8菜单、确认/取消、输入与完整性拒绝、不可覆盖及旧marker/schema兼容；另4项非TTY写入拒绝与2项参数拒绝通过。首次shim斜杠断言及终端/管道引号驱动失败保留，仅修复忽略目录取证脚本，未重装、改源码或包。同代码完整check九阶段、固定官方catalog离线build和16/16单测复用前序成功实测；本次只新增安装/测试证据与文档，不重build/pack。追加后最终原样双guard退出码及619库存/冻结证据见 .artifacts/layer-34-joi/e2e-report.md §6、install-work/guard-final.log 和 diff-guard-final.log，不提前宣称通过。

| ID | 精确路径 | 原 bytes | 原 SHA-256 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|---:|---|
| PATCH-618 | docs/downstream/local-edition-gaps.md | 16969 | 06fcda7ae642ee84d5a9d4dc7e80482a012e58c3da8534190c98a3ea511d9b8b | 20356 | f8d87808991e3898be50c00ae310f8fed9e60061e0ff5b6d268ae5ed508f61e4 |
| PATCH-619 | docs/downstream/local-edition-release.md | 15172 | 1cdab62009ab91e546965b67ddaa9a5b987155a192f3788de765997bdaab8220 | 19671 | a18987497c8f6b754966861fd3c4024c84b689794c56ee70b758ad5a5aca0746 |

限定Windows当前安装与功能实测不升格原38票、B-14/B-33 IN_REVIEW、B-34 BLOCKED；非完整Coding Agent、未验收真实LLM、无owner签署，跨平台待补。历史dist缺构建前完整快照及并发/进程边界继续登记，不自动清理未知产物。

## 第 35 层 joi 中文手册登记与文档指纹沿革（2026-12-05）

本 Work 仅新增精确手册路径 PATCH-620，并向两份既有文档追加手册入口与提交/推送未完成的事实。独立准入来自 REQ-DEL-JOI-USER-GUIDE、本任务精确路径授权、冻结 §4.3 与未改 guard 的既有 A 类 docs/downstream 谓词；本账本不授予权限、不扩展例外、不签署或提升旧票状态。

唯一库存数组末条 PATCH-619 的结束 `}` 后结构性插入逗号及 PATCH-620，再追加本节；不是整文件纯追加。原619条所有字段、ID、顺序、状态、旧指纹、v1–v4 记录与历史正文保持原字节，删除该插入段和本节可精确重建开工 ledger：404284 B / SHA-256 `3b3b9358da161d0ac62eb25e245f315b169eb6b2f9d04b82f0153937b455342e`。两文档原前缀完整保留。

| ID | 精确路径 | 原 bytes | 原 SHA-256 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|---:|---|
| PATCH-618 | docs/downstream/local-edition-gaps.md | 20356 | f8d87808991e3898be50c00ae310f8fed9e60061e0ff5b6d268ae5ed508f61e4 | 21789 | 626370c77cb09f73380529dac65205297427fad7143f040e35b7e7808332161b |
| PATCH-619 | docs/downstream/local-edition-release.md | 19671 | a18987497c8f6b754966861fd3c4024c84b689794c56ee70b758ad5a5aca0746 | 20987 | 196b8914cf14f69d3828010ec7e4b14f98479cfd92020bc7e8f1806be3289bb6 |
| PATCH-620 | docs/downstream/joi-user-guide.zh-CN.md | — | 新路径 | 20264 | 5b53b65e90520c2ee8f51716bd374dbc8d005b00b2d27fd97326b04672fea78b |

本轮未改源码、构建/校验脚本、冻结路径、manifest 或安装；复用第34层完整 check、固定 catalog 离线 build、16/16单测、真实安装及40/40终端断言和6项拒绝证据。当前执行角色禁止 Git 暂存/提交与联网，故未 commit/push 或读取远端 OID，不能宣称远端同步。文档变更后的双 guard 实际退出码、620库存、九冻结与原619键顺序/分类对照，以本机忽略目录 `.artifacts/layer-35-repository-delivery/report.md` 和逐命令日志为准，不预判通过。跨平台待补，原票与签署边界保持。


## 第 36 层 Git 交付准入核定文档指纹沿革（2026-12-05）

本 Work work_fde26d82-c1d5-49ea-abf7-28a59bba1b01 仅向 PATCH-618 既有缺口文档追加 §11，并追加本节。独立准入来自本 Work 两精确文档维护授权、冻结 §4.3 与未改 verifier 的既有 A 类 docs/downstream 谓词；ledger 不自授权。原 ledger 407429 B 完整前缀、620 条库存的字段/ID/顺序/状态、旧指纹与历史、v1–v4 和九冻结保持，不新增条目或例外，不登记未知路径。

| ID | 精确路径 | 原 bytes | 原 SHA-256 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|---:|---|
| PATCH-618 | docs/downstream/local-edition-gaps.md | 21789 | 626370c77cb09f73380529dac65205297427fad7143f040e35b7e7808332161b | 26232 | 87018087e9874ffd919ce93125fee64df79660ec4e781ca763680c7a5c9fd094 |

实际完成 620 路径库存、597 文本有界秘密模式检查及下游路由只读核定；23 条历史编译缓存排除建议提交，保留原字节和登记待独立治理。唯一 ls-remote exit128，未取得远端 OID，不推断分支缺席或快进。全部完整文件为跨会话成果，须用户针对精确候选清单确认覆盖 AGENTS 提交规则；本轮两处追加不取得旧内容所有权。未 add/commit/push/fetch，不改源码、安装、冻结或门禁，不重跑产品工程门与 E2E。最终两份原样 guard 的准确退出码与边界见 .artifacts/layer-36-git-preflight/report.md 及逐命令日志，不用本沿革预判通过或替代授权。跨平台待补，B-14/B-33 IN_REVIEW、B-34 BLOCKED、旧票与 owner 未签署保持。

## 第 37 层 Git 技术补证文档指纹沿革（2026-12-05）

Work work_c94679a0-f3be-47a5-9355-161de0eba2eb 仅向 PATCH-618 缺口文档追加 §12 及本节。准入来自本 Work 两精确文档维护授权、冻结 §4.3 与未改 verifier 的既有 A 类 docs/downstream 谓词，不来自 ledger 自授权。原 ledger 409046 B 完整前缀、唯一620项库存字段/ID/顺序/状态/历史指纹、v1–v4 和九冻结保留；不新增条目、绑定或例外，不处置23缓存。

| ID | 精确路径 | 原 bytes | 原 SHA-256 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|---:|---|
| PATCH-618 | docs/downstream/local-edition-gaps.md | 26232 | 87018087e9874ffd919ce93125fee64df79660ec4e781ca763680c7a5c9fd094 | 29298 | c7b74064e7a5251c76766682a3636e4e461bd10081f8d348c2bb35b2bf871c7e |

本轮正常 Node→Git exit 0，追加前原样双 guard exit 0/0、620/620；唯一一次下游 ls-remote exit 0，HEAD→main，OID 89192621924dfe8d0d1329c8ce1f38739079de4c，返回中未见 plan-b/master。该本地已存对象与本地 HEAD 的双向祖先检查 exit 1/1，仅判现有对象图；不证明写权限或可推送。本追加后的最终原样双 guard 及有限字节保全以 .artifacts/layer-37-git-execution/report.md 和 guard-final.json/log、diff-guard-final.json/log 为准，不预判。597精确跨会话提交确认与23缓存/关联记录治理仍待用户决定，绿门不证明597子集干净检出。未提交、未推送、未 fetch、未重跑产品工程门或 E2E；跨平台待补，B-14/B-33 IN_REVIEW、B-34 BLOCKED、范围外旧票与 owner 未签署保持。

## 第38层历史退役 / 可逆隔离（2026-12-05）

本批独立授权为用户 question v19（sourceRevision24）的“批准上述限定方案，验证通过后提交并推送”，仅覆盖第36层 proposedDeliveryPaths 的597精确路径及 excluded-paths.json 的23缓存治理；不是 ledger 自授权、owner 签署或后续通用权限。PATCH-292～314 的23个普通文件已逐项正常 rename 到 `.artifacts/layer-38-scoped-delivery/quarantine/` 下对应原相对路径，未删除、未读取或重算内容哈希；原位置均不存在，隔离位置均存在且忽略、未跟踪。旧日志不改，不追称旧缓存已删除。

唯一现行库存只移出以下23项，剩余597项全部字段、原指纹、ID、状态与相对顺序不变、不重编号；九冻结、v1–v4及固定v4沿革原字节保持。不新增策略或例外。以下非json代码块逐字保留原23行（含行末逗号），只作历史审计，不是现行Git库存。移除本节并将这些行插回 PATCH-291 与 PATCH-315 之间即可重建开工ledger（410664 B，SHA-256 edbb2f09f5efc6bd2375ffa4a0d433dc5f318a48b4be4a7bb178b4d0d3afa282）。完整快照、原位置、逐项映射及恢复前置条件见本机忽略目录的 before-ledger.md、retired-original-entries.json、quarantine-final.json、restore-guide.md；恢复不是自动执行授权。

```retired-cache-entries-l38
  {"id":"PATCH-292","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/011fd5da","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":8972,"sha256":"a42a114c734ad4bd41f13a84504d26f6af6160ac97d885dbdabc32bc3624582c"},
  {"id":"PATCH-293","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/02ad2ae9","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":3476,"sha256":"ec5a63279485d16a12ec042d87b60c970fae05c777f1b699d8a4cf2d12b028d1"},
  {"id":"PATCH-294","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/073a21c0","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":5692,"sha256":"1aa3cc4f3b4db00f94c1de3495d4df7c605c65f8851adeb10aebec62ce3b13b1"},
  {"id":"PATCH-295","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/0dd3b7c5","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":24316,"sha256":"202492c6fd36eca46ed0fda5526edbb2d3876c5929479baf500d97bcee1e507b"},
  {"id":"PATCH-296","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/1d2a1926","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":2460,"sha256":"742720c2d5e32322f6928c7f425f30f304e6a22c07283e06fe426463e67b0dc4"},
  {"id":"PATCH-297","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/350fc173","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1252,"sha256":"67c68acdbe79eed5e454d70a76525884cbb3841b8f19cab342a91d32909efb8f"},
  {"id":"PATCH-298","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/3705f4d0","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":3628,"sha256":"9d1ef02cdced70259167267bfe8cf9175e00468163c118442691d54af3ed4786"},
  {"id":"PATCH-299","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/3d370bca","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":5564,"sha256":"254201beb9094ba4c6b661ed2100aea300d967dfa4882f4070bf92c12c5c8843"},
  {"id":"PATCH-300","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/4d81909e","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":26812,"sha256":"23956a4d041992e5a9d7c65b1659b08e250650f566b434764f71ed75f164bd28"},
  {"id":"PATCH-301","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/698759d0","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":205348,"sha256":"f25bf2000b05dfc7a86edf312ec9810893c2518c3004d450f1590776a6c5aa6a"},
  {"id":"PATCH-302","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/6a825039","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":284884,"sha256":"b327a121564d34ce7cf1bc9c53a5c32ed0ae924e015e96ac3bdad7b6546b487d"},
  {"id":"PATCH-303","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/7d285949","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":8636,"sha256":"a1994379c944ee41b88c0279b5dbd2729594ecbd8d72d15294d47b182750a65b"},
  {"id":"PATCH-304","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/83740e25","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1820,"sha256":"1285e5ac4321e9520165e74e714be0768524f2f24da1757517f32197ff0bdab6"},
  {"id":"PATCH-305","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/8b8d4de7","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":18156,"sha256":"71a9620af008b2c31d082b89827cb30e1b5367ed4e5f55b8b2bffa895739a520"},
  {"id":"PATCH-306","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/90dfac94","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":685596,"sha256":"2a0ce1337af2a80a6982ddc567b6cc3b12e599709564931dbd6f5e26a0958f49"},
  {"id":"PATCH-307","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/9acec572","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":4924,"sha256":"ef5043c553ebf60fb0abc7a401119436e20b48fc8cd25fb43c9a81592ee64bd3"},
  {"id":"PATCH-308","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/a5669301","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1204,"sha256":"d5ca93139d0816f6ec03c443a511a78c098869844a9edea9de37fa101037f657"},
  {"id":"PATCH-309","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/ae0f24f9","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1148,"sha256":"1df211881e9a9ea5fe06f808a6090dd6d4016dffc04d522ddd37b43799dac231"},
  {"id":"PATCH-310","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/db62bd29","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":2540,"sha256":"9fdc2727cb7473e3dd790695e5d47c1b2b50ae29f822959c7184153a64905e76"},
  {"id":"PATCH-311","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/e502d640","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":1212212,"sha256":"f393caff41db7293546e79d1404e0dc7c7023f915cce9443a0942f5ebe36fddc"},
  {"id":"PATCH-312","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/e5db0957","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":2036,"sha256":"5a091d68eaf90cf048aa41239fdff168f8af849cf0458d9c55fdccd12c706b2e"},
  {"id":"PATCH-313","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/f6dc2a52","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":12996,"sha256":"b4aab46e5ba3d1511eab0eaa4832289f0e139a2b5a4217bbcb1d4ac1f58e7513"},
  {"id":"PATCH-314","ticket":"B-10","path":"docs/downstream/b10-evidence/review/config-sandbox-W0IYQF/node-compile-cache/v24.22.3-x64-964aae3f/fe716cc5","type":"A","reason":"B-10 retained delivery/evidence; exact bytes, not scope authorization","status":"delivered-not-DONE","test":"docs/downstream/b10-evidence/governance/cleanup-commands.txt; cleanup-build.txt; cleanup-check.txt","removal":"B-35 replay review; preserve historical evidence","upstream":"v1.7.0 downstream artifact/seam","authorization":"Existing independent guard predicate scripts/downstream/verify-patch-ledger.mjs:153; no new exception","bytes":46500,"sha256":"cee3b078b2e7a9c2ae7a3bb924b85e7bd0e8763a688211f381b7f9cf13fee797"},
```

本次只维护上述23项现行登记及缺口文档追加；其他595路径按开工字节交付。实际暂存树、原样双guard、提交与远端读回结果见 `.artifacts/layer-38-scoped-delivery/report.md`，本节不提前宣称已提交或已推送。跨平台待补；历史dist归属审计不完整，B-14/B-33 IN_REVIEW、B-34 BLOCKED、范围外旧票、真实LLM及owner未签署保持。

本轮缺口文档仅追加 §13，旧29298 B前缀保持；下列是现行字节证据，不是授权，原库存历史指纹不改。

| ID | 精确路径 | 原 bytes | 原 SHA-256 | 现行 bytes | 现行 SHA-256 |
|---|---|---:|---|---:|---|
| PATCH-618 | docs/downstream/local-edition-gaps.md | 29298 | c7b74064e7a5251c76766682a3636e4e461bd10081f8d348c2bb35b2bf871c7e | 31992 | 934d8c4f18f31610d125266da3ee9d6499455b659473914509bff676a630f896 |


## Joi agent 首片（2026-12-06）

当前 IMPLEMENT 授权见 joi-agent-contract.md。PATCH-621–640 只登记本片明确路径；现有 extensions/index、bundler、verifier 和 ledger 的历史库存 ID/授权/冻结记录保持。新产品与旧菜单/Harness 合同分别适用，不据本节重写旧验收。当前实包及部分工程验证受环境权限阻塞，详见本轮实施报告。

## Joi 网页模型网络到 /llm 联调库存（2026-12-06）

当前任务 work_ce5d05ac-3b8d-4cba-a0bc-28a6ed9a74a7 明确授权前驱 UI、网络配置与原生会话接线。仅补充以上19个精确路径及其契约引用；原库存字段、顺序、历史记录、v1–v4 和冻结字节不变。verifier 仅增加这组精确接线与新增路径，其他核心/TUI 禁止规则、完整双向库存及哈希断言保持。全局安装不在本轮写范围；新配方身份 agent.2 不等于实包已构建。最终检查和环境限制见实施报告。
