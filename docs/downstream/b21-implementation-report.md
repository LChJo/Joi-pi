# B-21 实施报告：内置 skills 种子、manifest 与健康检查

日期：2026-12-03。范围：`docs/plan-b-tickets.md` B-21（依赖 B-10、B-04）。真实 Pi v1.7.0 薄 fork，基线 `fb0fe823539f6d04850f6e34748c01f01f212e1f`。执行环境：Windows / Node v24.22.3。

## 结论

B-21 独立模块已交付并通过本票全部真实测试：锁定 manifest、单根 seed（已有根含空根不覆盖）、只读健康检查命令、许可与来源审查清单，以及票面指定的真实 L3 `tests/v1/skills.test.mjs` 副本（25/25，退出 0）。**这不是票级 DONE**：完整 `npm run check`、`npm run build:offline`、双 patch guard、ledger 登记与入口集成按本轮任务边界留待统一整合轮；本报告不宣称未达到的验收通过。**跨平台待补。**

B-21 不依赖 B-13。本轮未修改任何 B-13 证据、冻结/绑定路径、共享 ledger/status/guard/package（46 个受保护文件前后字节一致）。

## 逐条票面验收

| 票面要求 | 本轮事实与证据 | 判定 |
|---|---|---|
| 审查种子技能许可/来源/可执行脚本；锁版本/hash manifest | [b21-skills-review.md](b21-skills-review.md)：来源固定 commit、MIT 许可保留、2 个人工交互脚本良性、不安全扫描 0 命中；生成器对 55/55 文件强制 B-04 哈希门禁；`seed/manifest.json` 锁定逐文件 bytes+SHA-256 与 catalog revision | 通过（模块级） |
| 首次安装种子到 L3 单有效根；已有根（含空根）不覆盖 | `seedBuiltinSkills` 实现固定 L3 `seedSkills` 决定语义；`seed.test.mjs` 断言 created/already-present、空根保持空、用户编辑保留、并发单一完整库、死锁恢复、重叠拒绝；真实 L3 副本 formal 25/25；cross-check 真实 L3 seeder 与下游 seeder 互操作 | 通过 |
| 内置技能清单 + 安装健康检查命令（`/harness skills check`【设计】） | manifest `skills` 27 项清单；`checkSkillsHealth`/`healthyInstallation`；只读命令 `scripts/downstream/b21-skills-check.mjs`（exit 0 健康 / 1 异常 / 2 用法）。TUI `/harness` 入口接线为未合并候选（冻结 `downstream/index.ts` 未改） | 命令通过；TUI 入口待集成 |
| quick 等正文验证限制不覆盖项目验收与上级规则 | 审查清单 §5：26/27 正文含项目权威/授权首行条款；quick 含等价中文条款「遵守当前任务的用户授权和项目约束」「不声称做过未执行的验证」 | 通过 |
| `tests/v1/skills.test.mjs` 副本通过 | 固定副本 cwd + B-04 隔离环境实际执行：**25 pass / 0 fail / 0 skip，退出 0**（`b21-evidence/formal.txt`） | 通过 |
| 空根不被覆盖断言 | 模块测试 + formal 副本 + cross-check 三处独立断言空根 `already-present` 且 `readdir` 为空 | 通过 |
| manifest hash 校验通过 | `verifySeedResource(bundled)` = `{kind:"verified",files:55}`；真实 L3 `scanSkills(bundled).revision` 与 manifest `catalogRevision` 逐字一致 | 通过 |
| 许可清单评审 | [b21-skills-review.md](b21-skills-review.md) 交付 | 通过 |

## 功能、许可与回滚

- **功能**：`packages/coding-agent/src/extensions/harness/b21-skills/` 私有嵌套源码包（与 sibling `downstream`、`l3-client` 同模式，无新 workspace/依赖/lockfile 变更）。`manifest.ts` 文件信任边界校验 + 只读资源指纹；`seed.ts` 单根发布（私有 entity + 独占链接，失败不留半成品，死 owner 锁可恢复）；`health.ts` 只读安装健康（absent/invalid/empty/present，用户编辑/新增/缺失逐项列出，绝不改写）；`index.ts` 公共出口。
- **许可**：skills 子树 MIT（Copyright 2026 Matt Pocock），保留 `LICENSE`、`UPSTREAM.md`、`development/pr/CREDITS.md`（Dex Horthy 致谢）；容器包 Apache-2.0 不混同。来源 HarnessL3 commit `a4bc94fa…`，内容上游 mattpocock/skills 1.3.2 `4ae2317…`。详见审查清单。
- **回滚**：移除 `b21-skills/` 模块与 seed 资源、5 个 `scripts/downstream/b21-*.mjs`、2 份 docs 与 `b21-evidence/`；候选未合并，冻结接缝无变化。**不删除任何用户技能根**；已有根（含空根）由 seed 语义永久保护。依赖方接入后须先进入等待态，不得删数据。

## 设计取舍

- 下游 seed 是固定 L3 `seedSkills` 决定语义的实现，而非运行时 import 被忽略的固定副本 build：发行版不能依赖 `.artifacts` 副本。等价性由 cross-check（真实 L3 `scanSkills`/`seedSkills` 对捆绑字节）与 formal 副本测试证明，不是静态推断。
- 模块全部接受显式绝对路径，不在 TS 内猜测资产位置（遵循 sibling l3-client 与 config.ts 资产规则）。发行布局的资产解析 helper 与 build 静态资源拷贝属下一层，候选已提供。
- 健康检查只读：用户编辑是合法内容（B-22 才做升级差异/三方合并），本票只报告不修复。

## 命令、退出码与证据

统一包装：`node scripts/downstream/b21-run.mjs <label> [--cwd <dir>] <command> [args...]`，隔离 HOME/TEMP 至 `.artifacts/b21`，每条命令前后复算 46 个受保护文件。原始输出与退出码在 `docs/downstream/b21-evidence/<label>.txt/.json`。

| label | 实际命令 | 退出码 | 结果 |
|---|---|---:|---|
| start | `node --version` | 0 | 基线快照，受保护 46/46 |
| manifest | `node scripts/downstream/b21-build-manifest.mjs` | 0 | 55 文件 27/7；revision `d9bcbd9c0d9c2cc74ecf1fa1a04bb0e7cf91f879220b451c082da9419dcd5063` |
| tests-red | `node --test manifest.test.mjs seed.test.mjs health.test.mjs` | 1 | TDD 红：3 文件失败（模块未实现） |
| tests-01 | 同上 | 1 | 12 pass / 1 fail；失败为测试夹具未排序，非实现缺陷 |
| tests-02 | 同上（修正夹具后） | 0 | 13/13 |
| formal | `node scripts/downstream/b21-formal.mjs` | 0 | 真实 L3 `tests/v1/skills.test.mjs` 25/25，0 skip |
| cross | `node scripts/downstream/b21-cross-check.mjs` | 0 | 真实 L3 scan 27/7 revision 一致；L3 seed→下游 health 55；空根不覆盖；下游 seed→真实 L3 scan 接受 |
| check-healthy | `node scripts/downstream/b21-skills-check.mjs --root <bundled> --json` | 0 | healthy true，present matched=55 |
| check-absent | `node scripts/downstream/b21-skills-check.mjs --root <absent> --json` | 1 | healthy false，absent（预期非零） |
| tests-final | `node --test`（三文件） | 0 | 最终 13 pass / 0 fail / 0 skip |
| finish | `node --version` | 0 | 受保护 46/46 与 start 逐字一致 |

复现（仓库根，需 B-04 固定副本与 Node 24.12–24.x）：

```sh
node scripts/downstream/b21-build-manifest.mjs
node --test packages/coding-agent/src/extensions/harness/b21-skills/manifest.test.mjs packages/coding-agent/src/extensions/harness/b21-skills/seed.test.mjs packages/coding-agent/src/extensions/harness/b21-skills/health.test.mjs
node scripts/downstream/b21-cross-check.mjs
node scripts/downstream/b21-formal.mjs
node scripts/downstream/b21-skills-check.mjs --root packages/coding-agent/src/extensions/harness/b21-skills/seed/skills --json
```

## 逐路径指纹

完整 72 路径（含本报告）bytes+SHA-256 见 `docs/downstream/b21-evidence/fingerprints.json`；55 个 seed 文件逐路径哈希另锁定于 `seed/manifest.json`。代码/脚本/文档路径如下（seed/skills 55 文件合计 243565 字节，逐文件见 manifest）：

| 路径 | 字节 | SHA-256 |
|---|---:|---|
| `packages/coding-agent/src/extensions/harness/b21-skills/package.json` | 241 | `4267b2d011a16f3c52db71a9b6fc91e0fa8c2b58587fd9a62b803d09304287d0` |
| `…/b21-skills/index.ts` | 381 | `5266803c0bd4859721a88244a9087072476fc48dd8e6a78a3c0ef47ec8aa5c0d` |
| `…/b21-skills/manifest.ts` | 6547 | `ac29391641a3387cd0cf0bf1a088bf3b98c817cb417d1fe0179cb673f369601a` |
| `…/b21-skills/seed.ts` | 6575 | `c5b6cde3541e1edaac17c171f4bf11d8789f3486d743b161a41debbb7dfac7b8` |
| `…/b21-skills/health.ts` | 3429 | `beee350f21a5078c2ac67f791ce7e16e20662c26c25b4f75cb72907218b97b25` |
| `…/b21-skills/manifest.test.mjs` | 6702 | `40e32d8cb077c99e8f58e30077a7f7c2650a71c455c21c6409dd270a27550405` |
| `…/b21-skills/seed.test.mjs` | 4573 | `a4203bfa6d180b3a33a828c4bfc2e54fc6ff57bcb82bd10848925cb986670173` |
| `…/b21-skills/health.test.mjs` | 5159 | `43df58131a58126f4ae3e3b1678e6c69620ec73e7ab9386798b968ece7fc79fd` |
| `…/b21-skills/README.md` | 4386 | `f9b4a18d140d28b123b537402f0815b9d30ea55ca6550aececc5df93c49fdbb3` |
| `…/b21-skills/seed/manifest.json` | 11489 | `5637725e516c5a6c9b6482555485113e44e8ed53f96016a63859ee5e3948e47f` |
| `scripts/downstream/b21-run.mjs` | 4928 | `f3a2654f05ebb6de5aece076457709b57eb86b7550ce56475902866a2d592538` |
| `scripts/downstream/b21-build-manifest.mjs` | 5748 | `aef4b7db4a02292523bd3704020edce8e38ab1cb33dd19836d226217785dff15` |
| `scripts/downstream/b21-skills-check.mjs` | 3591 | `73139b08a93081777777eecda95cce8d118555c75df51612a06d0be2b66cfbf5` |
| `scripts/downstream/b21-formal.mjs` | 855 | `3e9675ebea913fafe384eb8b4ca0ca811b382241890a50cf24b7310180fc1daf` |
| `scripts/downstream/b21-cross-check.mjs` | 3353 | `34a5744401f50a36c4c4b3c1e6a15dba703d86770e6c866208e5c59783be86ee` |
| `docs/downstream/b21-skills-review.md` | 5383 | `0151d7a290f365e835434f3289fda45f21b90fab7546960217ca9ba8c026b03a` |

受保护文件（九冻结 + 绑定 harness + 治理 + 前驱报告，共 46）前后 SHA-256 逐字一致，`protectedChanged=0`；快照见 `b21-evidence/start.json`、`finish.json`。

## 变更文件清单

本轮新增（均在允许边界内）：模块 9 个代码/测试/文档文件 + `seed/manifest.json` + `seed/skills/` 55 文件、5 个 `scripts/downstream/b21-*.mjs`、`docs/downstream/b21-skills-review.md`、本报告、`docs/downstream/b21-evidence/`（22 个命令记录 + fingerprints.json）。

未修改：任何既有交付文件、冻结/绑定路径、共享 `index.ts`、ledger、status、guard、根 `package.json`、build 脚本、CI。未 commit/push，未外部发布。测试夹具与候选在忽略目录 `.artifacts/b21/`、`.artifacts/b21-candidate/`。

## 残留限制与整合要求（待后续统一轮）

1. **完整 check/build/双 guard 未在本轮执行**（任务边界）。新增路径尚未登记 ledger；治理层按既有 `src/extensions/harness` addition 谓词精确登记，不得自授权。登记后须实际跑完整 `npm run check`、`npm run build:offline` 与双 guard 并留证。
2. **入口集成候选未合并**：`.artifacts/b21-candidate/` 含 `downstream/index.ts`（base 7329B `4dee137f…` → candidate 9159B `f96f3089…`）与 `scripts/build-coding-agent-bundle.mjs`（base 10227B `84892f92…` → candidate 10767B `f22a1e57…`）的精确 diff/字节哈希。冻结字节未改。合并前须：加 config.ts 资产 helper（source/npm/binary 布局）、build 拷贝 seed 静态资源、决定 `harness_skills_check` 的 pre-binding 豁免（候选已含只读豁免）。
3. 本轮未重做发行包安装/启动；沿用既有真实证据，不冒称本票新安装验证。未调用真实 LLM（本票不需要），未触碰本地凭据。
4. 独立复核与 owner 票级核定待执行；本报告不是 guard 授权或票级签署。
5. **跨平台待补**：仅 Windows 实测；Linux/macOS CI 证据延后，不据此放宽 build/check/guard/安装启动验证。
