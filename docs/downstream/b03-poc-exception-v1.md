# B-03 PoC 精确路径例外 v1

日期：2026-12-03；版本：v1。
Baseline：fb0fe823539f6d04850f6e34748c01f01f212e1f。

批准来源：用户裁定“另开独立复核与精确路径例外任务”（USER_DEFAULT 任务决策，不替代本人签署）；独立只读复核 ACCEPT：work_f73f5338-74c7-4aab-ab9d-7ad0a7410cb9，结果 action_d5192b04-e328-48fb-89cd-0f0cce6fe77a。仅接受清单，不代表三票 DONE 或整合放行。

生效规则：仅以下十个字面路径，仅新增类型 A 的普通文件；字节数与 SHA-256 精确匹配。缺文件、改名、类型变化、哈希变化均失败。无 glob 或目录前缀授权，记录不能扩张 guard 独立硬编码集合；禁改路径与九冻结文件校验优先，无豁免。ledger 仅登记不授权。B-35 重放前必须复审；不沿用至新基线。既有 b03-exception.md 不变。

```json
{
  "poc/b05-extension-events/events.test.ts": {
    "sha256": "82e78c45d3e4ee94b40ca0109147f22e4e676cac8983f4faa97363198229a9db",
    "bytes": 20264,
    "ticket": "B-05",
    "purpose": "真实 AgentSession 事件时序、主流程及九场景故障断言",
    "type": "A"
  },
  "poc/b05-extension-events/faults.ts": {
    "sha256": "bcee9fd925dd0a0d77a56c982e0348f7c1d6caff58990454813ddbd4d9140193",
    "bytes": 1787,
    "ticket": "B-05",
    "purpose": "重入、无限续跑故障注入及外部 abort 观察器",
    "type": "A"
  },
  "poc/b05-extension-events/harness-extension.ts": {
    "sha256": "7d7967e79cc8e303d8fbf92ef5d4a9ee214398e2c1eada0378291d988fbfd88f",
    "bytes": 9440,
    "ticket": "B-05",
    "purpose": "catalog 注入、选择读取执行闸门、受控写入及双边界预算",
    "type": "A"
  },
  "poc/b05-extension-events/run.mjs": {
    "sha256": "8a9cfa93e0ca7c98c17b6573602c7efd8fd4e0f2039d6bf6c08d488336e6d61e",
    "bytes": 3794,
    "ticket": "B-05",
    "purpose": "隔离环境测试启动、证据输出及冻结文件哈希检查",
    "type": "A"
  },
  "poc/b05-extension-events/trace.ts": {
    "sha256": "a64928f63aa71d1ac6f60480efd5dacfe030c77eec8fe5b6a028de9583b4a384",
    "bytes": 2758,
    "ticket": "B-05",
    "purpose": "带序号事件轨迹、边界续跑计数及 JSONL 输出",
    "type": "A"
  },
  "poc/b06-tui-widgets/run.mjs": {
    "sha256": "3ff9a984a0896bdffa2daf056a5bd0e11aa892ea109225a398ed455a54233ea0",
    "bytes": 3017,
    "ticket": "B-06",
    "purpose": "隔离 UI 测试启动、日志输出及冻结文件哈希检查",
    "type": "A"
  },
  "poc/b06-tui-widgets/widget.test.ts": {
    "sha256": "6a01f07eb45c021dae50463a08d496b66f05fea15fc93a53fa963624980054c1",
    "bytes": 7850,
    "ticket": "B-06",
    "purpose": "真实 UI 方法与模拟终端的主题、焦点、滚动、恢复测试及快照",
    "type": "A"
  },
  "poc/b06-tui-widgets/widget.ts": {
    "sha256": "395ecdbb8fd76c28c1aa48fd4e564276b8f456972531603192dd9aa3862bbdb2",
    "bytes": 3433,
    "ticket": "B-06",
    "purpose": "fixture 状态摘要 widget、可滚动详情及手工 PoC 扩展入口",
    "type": "A"
  },
  "poc/b09-model-auth/run.mjs": {
    "sha256": "d3893f848f451560a8c00034599652c964acb3e1b104b162b0b8d6ebab674da2",
    "bytes": 3463,
    "ticket": "B-09",
    "purpose": "隔离鉴权实验启动、固定 catalog 校验及证据输出",
    "type": "A"
  },
  "poc/b09-model-auth/snapshot.test.ts": {
    "sha256": "8a5dd1c1e1eaf56cda2e3e22e8333e631c58e5c81bd47ac8c297039a51fe7b67",
    "bytes": 10020,
    "ticket": "B-09",
    "purpose": "真实 ModelRuntime 快照、鉴权来源、过期 OAuth 与刷新故障契约实验",
    "type": "A"
  }
}
```
