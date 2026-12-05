# B-13 测试精确路径例外 v4

授权来源：owner 2026-12-03 明确指令“批准上述 B-13 v4 双路径版本化精确例外，按现有约束完成 B-13 收口，并继续执行 Plan B 剩余全部票据。”（REQ-CON-B13-V4-EXCEPTION，requirementsRevision=10）。仅本次明确授权生效；此前编辑权限、建议包及 G2 结构性登记接受均不构成 v4 授权，不倒签旧批准。ledger 与本记录本身均不构成授权。仅下列字面路径、SHA-256、bytes、ticket/type 获准；ledger 与本记录不能扩大授权。v3 的 B-10 / 3476 bytes 历史绑定保留，不刷新旧批准。禁改优先、v1/v2 与九冻结文件不变。缺失、畸形、增键、越界或任一字段/字节变化均拒绝。待独立复核，不表示票级 DONE；跨平台待补。

```json
{
  "packages/coding-agent/test/harness-ask-user.test.ts": {
    "sha256": "aa801abe16eb6b501c259dda3af744a720560fd0442d5585613dfa8d0f2f8fee",
    "bytes": 6492,
    "ticket": "B-13",
    "type": "A"
  },
  "packages/coding-agent/test/harness-extension.test.ts": {
    "sha256": "9bf25a1cbc8fcba8a9d2732c3457f1fb3ed577ef6ce896f37ee61fb48882eec0",
    "bytes": 3426,
    "ticket": "B-13",
    "type": "A"
  }
}
```
