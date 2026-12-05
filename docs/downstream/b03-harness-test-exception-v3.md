# B-10 测试精确路径例外 v3

授权来源：owner 任务决策 REQ-CON-B10-V3-EXCEPTION（requirementsRevision=7）。本记录仅承载已批准绑定，不是实现者自签授权，不替代独立复核。ledger 不授予范围。

仅接受以下一个字面路径、类型 A、普通文件与精确字节。缺失、畸形、增键、越界、字段或字节变化均阻断；无 glob、目录授权或后续修改许可。禁改优先，v1/v2 与九冻结文件不变。B-10 待独立复核，不表示 DONE 或里程碑放行；跨平台待补。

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
