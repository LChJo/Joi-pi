# B-03 PoC 精确路径例外 v2（增量）

日期：2026-12-03。基线：fb0fe823539f6d04850f6e34748c01f01f212e1f。

授权来源：第 12 层整合任务 v9 明确授权（答复来源 TIMEOUT_DEFAULT，非个人签署），绑定 `.artifacts/layer12-preflight/before.json` 的 additions；实施前逐文件验证 5/5 一致。技术 ACCEPT 与 ledger 均不作为范围授权。本记录仅为该任务授权的机器可读载体，不能自行扩张 guard 的独立固定集合。

仅接纳以下五个字面路径、类型 A 的普通文件、精确 SHA-256 和字节数；无 glob、目录授权或后续任意改字节许可。缺失、畸形、增键、替换路径、变更类型或字节均阻断。v1 十文件和九冻结文件原样保留，禁改优先；分类键与其他谓词不变。B-35 重放前复审，不沿用至新基线。不代表票级 DONE、B-10 开工或发布许可。

```json
{
  "poc/b06-tui-widgets/package.json": {"sha256":"c0060c824ad1917096046c28c1bc0a512ca5e5c42bdd1e55c20c57d9367db909","bytes":153,"ticket":"B-06","type":"A"},
  "poc/b06-tui-widgets/package-lock.json": {"sha256":"d3a7ae808498729b785c270fdbc6c3422ed5f02a508a38dedcaac2262168edce","bytes":1287,"ticket":"B-06","type":"A"},
  "poc/b06-tui-widgets/pty-extension.ts": {"sha256":"4c50d5c3e07f235b59628a1eb921543dc7c622a7c65a6ef052901c0c87aa15b6","bytes":1170,"ticket":"B-06","type":"A"},
  "poc/b06-tui-widgets/real-pty.mjs": {"sha256":"9f5b81d2d328461ff0fa7da8acf1bccf094ca4c43abc365f59339cefed42b428","bytes":6126,"ticket":"B-06","type":"A"},
  "poc/b06-tui-widgets/verify-real-pty.mjs": {"sha256":"321e9366794d262671cdd8f9dbac39c7fabd710c50afc7f4257e7ed0644ec612","bytes":2995,"ticket":"B-06","type":"A"}
}
```
