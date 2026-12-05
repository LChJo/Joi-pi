# 第 23 层预检：B-21 类型修复与历史日志配置名冲突处置

日期：2026-12-03；生产树 `I:/AI/Joi-pi`，Windows / Node v24.22.3 / TypeScript 7.0.2 / Biome 2.3.5。HEAD 与 `baseline/v1.7.0` 均为 `fb0fe823539f6d04850f6e34748c01f01f212e1f`。

## 1. 本轮结论

| 事项 | 实测结果 |
|---|---|
| B-21 类型阻断 | **已修复**：生产路径上的目标 strict tsc 从 5 个 TS18046、exit 1 到 0 诊断、exit 0 |
| B-21 回归 | manifest/seed/health 模块 14/14、固定 L3 skills 正式测试 25/25、真实 scanner/seeder 互操作通过；全部 exit 0 |
| 历史证据文件名冲突 | **保留原路径，待精确 owner 决策**：唯一实存冲突文件有历史固定路径消费者及明确的补授权要求；未重命名、未修改内容 |
| 保护边界 | 226/226 已知保护路径前后字节数及 SHA-256 完全相同，含九冻结、两 v4 绑定、资源、历史报告/证据和真正配置；HEAD、index 不变 |
| 最终集成验收 | 完整 `npm run check`、离线 build、双 guard、登记、安装/启动均未在本轮执行；交由统一稳定树 Work，不能由局部检查替代 |

B-13 历史 G1/G2/G3 证据不重放、不改判；仍保持历史记录所载 IN_REVIEW，C1 完整 check 补证未解除。本预检不签署票级 DONE，不放行 M2。B-21 独立增量的类型问题已经解决，不因配置名处置的授权阻断而搁置。

## 2. 历史证据名称调查与保留决定

### 2.1 实际对象

从生产根执行 `find .artifacts \( -iname biome.json -o -iname biome.jsonc \) -print`（exit 0；不跟随符号链接）。文件名库存只有 `.artifacts/b13-review-2/biome.json`。`.artifacts/biome.json` 根路径不存在，B-33 报告中的概称不当作另一份实存证据；其 `docs/downstream/b33-evidence/biome-check.txt:1,31,62,93,124` 五处实际诊断均指向同一子目录路径。没有找到其它需处置的同名对象。

| 核对 | 实际结果 |
|---|---|
| 普通文件 | `lstat` 为普通文件，非 symlink；JSON 只有 command、args、startedAt、exit、signal 五键 |
| 命令身份 | `command=node`、`args=["scripts/biome-check.mjs"]`、`startedAt=2026-12-03T07:51:33.842Z`、`exit=0`、`signal=null`，是历史局部无写检查记录，不是真正 Biome 配置，也不覆盖后续完整 check exit 1 |
| Git 跟踪 | `git ls-files -- .artifacts` 及精确路径查询均 exit 0、无输出 |
| Git ignore | `git check-ignore -v -- .artifacts/b13-review-2/biome.json .artifacts/b13-review-2/biome-command.json` exit 0；均由 `.gitignore:3:.artifacts/` 排除 |
| 九冻结 / v1–v4 | 该文件不在门禁独立固定映射及 v1/v2/v3/v4 例外记录范围内；并非可由 ledger 重新授权的交付路径 |
| 历史证据约束 | 原路径在历史复核脚本和前后保护快照中被字面引用；收口报告和现行缺口登记明确另获精确授权后才处置。不能因 ignore 而判断为普通可自由迁移日志 |

前后内容复算一致（`snapshot.mjs before/after` 均 exit 0；`sha256sum` 和 `wc -c` 开工复核均 exit 0）：

| 路径 | 开工字节数 / SHA-256 | 结束字节数 / SHA-256 | 处置 |
|---|---|---|---|
| `.artifacts/b13-review-2/biome.json` | 144 / `f9e78f872e15530ad298906dbb5b19aee848c4965a4a8debe3bf488e046d430e` | 144 / `f9e78f872e15530ad298906dbb5b19aee848c4965a4a8debe3bf488e046d430e` | 原位保留，未搬移 |
| `.artifacts/b13-review-2/biome-command.json` | 不存在 | 不存在 | 仅拟议新路径，不是本轮已创建的交付 |

实际重命名数量 0，原始证据、根 Biome 配置及旧失败日志均未改变。

### 2.2 固定路径与历史引用定位

字面路径与 SHA-256 检索范围：`.artifacts` 的相关 md/json/mjs/txt/log（排除依赖、重复 build/install/typecheck 副本及固定 L3 源码）、`docs/downstream`、`scripts/downstream`。先尝试的正则命令发生转义语法错误（rg exit 2），改用 `rg --hidden --no-ignore -n -F` 三个字面检索项 `b13-review-2/biome.json`、Windows 反斜线路径、完整 SHA-256，实际 exit 0；以下引用由该检索及文件全文核读确认。没有执行任何历史审计脚本。

| 来源 | 内容与影响 |
|---|---|
| `.artifacts/b13-review-2/review.md` §1 第 3 项、§6 | 历史独立复核采用相对路径 `biome.log`、`biome.json` 作为 exit 0 的证据对；其审计脚本 `audit.mjs` 按 `out+name+'.json'` 写该路径。不能重跑该旧脚本覆盖/重新生成误命名证据 |
| `.artifacts/b13-closure-review/supplement.mjs:16` | `json('.artifacts/b13-review-2/biome.json')` 是直接的固定路径消费者；裸重命名将使原样复跑读取失败 |
| `.artifacts/b13-closure-review/review.md:27,37` | C1 明确原始日志身份、完整 check exit 1；要求另行精确授权处理文件名（保留字节及索引） |
| `.artifacts/b23/audit.mjs:19`、`before.json:166–168`、`after.json:166–168` | B-23 保护快照把历史原路径、144B、上述完整 SHA 绑定；原路径有可复现核验消费者，不等于九冻结，但不宜无授权破坏固定路径检查 |
| `docs/downstream/b13-closure-report.md:79` 及 §4/5 末尾 | 完整 check 历史 exit 1，明确另获精确授权后才消除名称冲突 |
| `docs/downstream/gap-register-2026-12-03.md:9` | 现行缺口明确“另获精确授权后”，是当前保留决定的直接依据 |
| `docs/downstream/plan-b-status.md:30` | 历史未移动、IN_REVIEW 及实际补证前置，保持不变 |
| `docs/downstream/b14-implementation-report.md:23`、`b15-implementation-report.md:9`、`b16-implementation-report.md:9` | 该原路径及历史完整 check 失败；B-14 含完整 144B/SHA 记录 |
| `.artifacts/m2-b14-b16-dependency-gate/commands.txt:5,8,34` | 旧检查把原路径作为保护对象，记录 OK |
| `.artifacts/b13-closure/check.log:5,35,66,97,128`、`docs/downstream/b33-evidence/biome-check.txt:1,31,62,93,124` | 五个未知配置键的实际失败定位；旧报告、日志中的名称不应回填或删除 |

综上，本次任务对普通证据管理有条件授权，但明确要求在有固定路径或需精确 owner 授权时保留。实际文件满足“非跟踪、非实际配置”，不满足无固定路径约束：**不重命名**。不以移出整个 `.artifacts`、改 ignore/根 Biome 配置、放宽检查或搬走待检查源码解决冲突。

### 2.3 提交后续的唯一精确决策项（未获批、未执行）

建议 owner 明确批准以下一次可逆证据名称迁移（不是新增 guard/ledger 例外）：

- 唯一原相对路径 `.artifacts/b13-review-2/biome.json` → 同目录唯一新相对路径 `.artifacts/b13-review-2/biome-command.json`。
- 前提：普通、非跟踪、已忽略文件；内容精确 **144 bytes / SHA-256 `f9e78f872e15530ad298906dbb5b19aee848c4965a4a8debe3bf488e046d430e`**，新路径不存在。任何属性/字节变化或同名冲突均停止，不覆盖。
- 批准明确允许历史固定路径消费者在后续核验时通过新旧路径映射读取同一字节；上表是现有索引定位。旧报告、旧脚本、旧判词和旧执行证据保持原字节；不要在生产树旧名留下副本或链接。后续执行者留存前后哈希、字节数、旧新相对路径映射及实测退出码。历史旧脚本若需原样重放，应先另行决定受控复现环境，不能在生产树自动重放而重新生成原误命名文件。
- 可逆方法：获批迁移后如需回退，先确认旧路径仍不存在且新文件仍为上述字节，再将新路径改回旧路径，并复算哈希。回退会恢复 Biome 名称冲突，不能在完整 check 前当作通过状态。**本轮未执行这两个方向的改名**。

此项与 v4 双路径授权、G2/G3 无关，不要求重复批准它们。若 owner 要求旧脚本直接固定路径仍存，须先裁决如何同时满足 Biome 配置发现和旧脚本重放，不以绕过完整检查处理。

## 3. B-21 最小类型修复

生产模块 `packages/coding-agent/src/extensions/harness/b21-skills/manifest.ts` 原有 `const fail = (reason: string): never => {...}`。TypeScript 控制流分析不能仅凭这类推断的变量类型确认调用必然抛出。例如 `if (!record(manifest.source)) fail(...)` 后 `source` 仍是 unknown，`if (!Array.isArray(manifest.skills)... ) fail(...)` 后数组仍是 unknown。当前实际 tsc 得到与 B-33 历史日志相同五处 TS18046：42:69、43:14、44:69（source），51:22（manifest.skills），63:21（manifest.files）。

采用局部 `function fail(reason: string): never { throw ... }` 声明，保持同一错误内容及抛出位置，使失败分支成为可识别的控制流终点；删除初始 `Record<string, unknown>` 强制转换，直接使用已验证的 `value`；数组校验成功后用 `unknown[]` 引用，元素依然逐项通过现有 record/text/safePath 检查而不是使用 any 推断。保留原始最终返回、所有校验条件、顺序、错误消息、文件指纹算法和只读验证逻辑。目标 Biome 另整理本文件 imports 和格式（修复前已测得这两项格式/组织错误），无其它源码改动。

不增加依赖、无 `any`/ts-ignore/忽略指令，不关闭 strict、erasableSyntaxOnly 或 lint，不更改生产 tsconfig。路径、重复与排序、必需文件、SHA-256 格式、长度和内容检查全部保留；未重生成锁定 manifest 或种子资产。seed 发布与 health 检查代码本轮未改。

在同模块 `manifest.test.mjs` 新增 1 项回归、包含 13 条独立精确异常断言：无效 source/upstream（null、array、非字符串字段）、伪数组/非数组、null 元素、字符串字节数必须触发原定 Invalid seed manifest 错误，而不能跌入隐式 TypeError；合法对象仍解析成功。原有测试包含不合法相对路径、重复、排序、缺失、hash、篡改及链接拒绝，未删减断言。三文件共 14 项（原 13 项 + 新 1 项）。

## 4. 实际执行及结果

证据目录为 `.artifacts/layer-23-preflight/`（忽略目录）。本轮 `run.mjs` 为命令执行/完整日志保留器，单次新建隔离 HOME/TEMP 等环境，不继承模型凭据；每个标签保存 `<label>.json`（命令、cwd、Node/平台、起止时间、退出码、signal）及 `<label>.log` 完整输出。未生成新的 `biome.json`/`biome.jsonc`。下表 `P` 表示完整生产相对路径 `packages/coding-agent/src/extensions/harness/b21-skills`，`E` 表示 `.artifacts/layer-23-preflight`；实际执行参数全量见对应 JSON。

| 标签/命令（在生产根，另注 cwd 者除外） | 退出码 | 实测 |
|---|---:|---|
| `node --version`；`node node_modules/typescript/bin/tsc --version`；`node node_modules/@biomejs/biome/bin/biome --version` | 0/0/0 | v24.22.3 / 7.0.2 / 2.3.5 |
| `node E/snapshot.mjs before` | 0 | 226 已知保护路径、固定 L3 相关源 56、seed 55；原文件与 B-21 历史指纹相符 |
| `tsc-before`: `node node_modules/typescript/bin/tsc --noEmit -p E/tsconfig.b21.json` | 1 | 实际生产文件 5 个 TS18046 |
| `lint-before`: `node node_modules/@biomejs/biome/bin/biome check --error-on-warnings P/manifest.ts` | 1 | 1 文件，2 errors（imports、format），无写入 |
| `lint-fix`: 同上加 `--write` | 0 | 只修复指定 manifest.ts，Fixed 1 file |
| `tsc-after`: 同 `tsc-before` | 0 | 0 诊断 |
| `lint-after`: 同 `lint-before`（无 `--write`） | 0 | 1 文件，无修复、无错误/警告/info |
| `module-tests`: `node --test P/manifest.test.mjs P/seed.test.mjs P/health.test.mjs` | 0 | 14 pass，fail/cancelled/skipped/todo 均 0；健康命令各正常/异常出口由原测试断言 |
| `l3-formal`: `node --test tests/v1/skills.test.mjs`，cwd `.artifacts/b04/dist/source` | 0 | 实际未修改的固定 L3 正式测试 25 pass，fail/cancelled/skipped/todo 均 0 |
| `l3-cross`: `node E/cross-check.mjs` | 0 | 真实 L3 scanner、L3 seeder 与生产 B-21 互操作全部断言通过 |
| `node E/snapshot.mjs after` | 0 | 226 保护路径全等；L3 56 条和 seed 55 再次通过；HEAD/index 相同；冲突文件原位/字节不变 |
| `tsc-config`: `node node_modules/typescript/bin/tsc --showConfig -p E/tsconfig.b21.json` | 0 | `strict=true`、`noEmit=true`、`erasableSyntaxOnly=true`，实际输入 health/index/manifest/seed 四个生产 TS |

复现后置检查（重新运行时使用新的标签，以免覆盖原始日志）：

```sh
node .artifacts/layer-23-preflight/run.mjs repeat-tsc node_modules/typescript/bin/tsc --noEmit -p .artifacts/layer-23-preflight/tsconfig.b21.json
node .artifacts/layer-23-preflight/run.mjs repeat-lint node_modules/@biomejs/biome/bin/biome check --error-on-warnings packages/coding-agent/src/extensions/harness/b21-skills/manifest.ts
node .artifacts/layer-23-preflight/run.mjs repeat-unit --test packages/coding-agent/src/extensions/harness/b21-skills/manifest.test.mjs packages/coding-agent/src/extensions/harness/b21-skills/seed.test.mjs packages/coding-agent/src/extensions/harness/b21-skills/health.test.mjs
node .artifacts/layer-23-preflight/run.mjs repeat-formal --cwd .artifacts/b04/dist/source --test tests/v1/skills.test.mjs
node .artifacts/layer-23-preflight/run.mjs repeat-cross .artifacts/layer-23-preflight/cross-check.mjs
```

目标 tsconfig 仅 `extends: "../../tsconfig.json"` 并缩小 include 到该私有模块；未更改 compilerOptions，未替代根 tsc。目标 Biome 使用生产真实配置直接检查 manifest.ts；既有根配置不纳入 `.mjs` 格式检查，局部测试文件由实际 Node test 执行。本轮不对其它模块做自动格式修复，也不声称根 lint/tsc 已通过。

### 4.1 固定 L3 与锁定资源的真实性

实际使用项目 B-04 固定副本 `.artifacts/b04/dist/source`，登记 commit `a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23`、版本 0.1.10；用 `docs/downstream/b04-evidence/source-manifest.json` 对本票相关源文件 56/56 复算（55 个 skills 资源 + 原 `tests/v1/skills.test.mjs`），B-21 锁定 seed 55/55 又与该 B-04 哈希相符。另 4 个已存在真实 build/core 运行文件前后 SHA/bytes 全等；不把这四个构建文件的现态指纹当成源文件提交哈希。仅核验本票相关项，不宣称本轮重建、重核验整个 L3 archive 或其它 361 个登记源文件。原 B-21 `seed/manifest.json` 11489B / `5637725e516c5a6c9b6482555485113e44e8ed53f96016a63859ee5e3948e47f` 不变。

真实互操作测试复用原 B-21 cross-check 关键断言，在本次新建独立 fixture 中运行，不重初始化旧测试环境。真实 `scanSkills` 接纳 bundled bytes、27 个技能/7 组，revision `d9bcbd9c0d9c2cc74ecf1fa1a04bb0e7cf91f879220b451c082da9419dcd5063` 与锁定 manifest 相同；L3 seed → 下游 health matched 55/healthy；两 seeder 均不覆盖既有空根；下游 seed → 真实 L3 scanner 接纳且 revision 一致。正式测试和互操作仅读取技能正文/附件作为数据，未执行随附 shell/技能脚本、未使用真实用户根，未调用 LLM。

## 5. 修复路径精确指纹、回滚及交接

| 生产相对路径 | 开工 bytes / SHA-256 | 结束 bytes / SHA-256 |
|---|---|---|
| `packages/coding-agent/src/extensions/harness/b21-skills/manifest.ts` | 6547 / `ac29391641a3387cd0cf0bf1a088bf3b98c817cb417d1fe0179cb673f369601a` | 6638 / `e0559074322f50c375e59666869c9ccafd9347c61ec9f938a9c36ce153c8a1a4` |
| `packages/coding-agent/src/extensions/harness/b21-skills/manifest.test.mjs` | 6702 / `40e32d8cb077c99e8f58e30077a7f7c2650a71c455c21c6409dd270a27550405` | 8398 / `b1d5b480929dc90057c2fe48690d1997b5ad67076a13177595c200ec9d915bbe` |

两者均为相对 v1.7.0 的私有新增路径（`git ls-files` 精确查询无输出），符合既有 `src/extensions/harness/` type A addition 谓词；本报告属 `docs/downstream/` type A。留待后续精确登记，未改策略、ledger 或为路径自授权。旧 B-21 报告及指纹留其历史身份，新指纹只由本增量报告、`before.json`/`after.json` 衔接。原始两文件完整字节备份在 `E/manifest.ts.original` 和 `E/manifest.test.mjs.original`，回滚仅在确认当前生产文件仍等于上表结束指纹且确需撤回本轮增量时，将备份按各自原路径恢复并复算开工指纹；不删整个模块或用户根，不用 Git reset/stash。

保护核验范围：`before.json` / `after.json` 的 226 个限定已知路径，包含前驱 B-21 的 46 保护路径、B-23 的 41 保护路径（去重并扩展相关证据）、九冻结文件、v1–v4 既有记录、两 v4 当前字节、真实配置、入口、guard、ledger/status/gap、package/lock、B-21 未改交付与旧日志、固定 L3 相关源和运行文件。快照仅比对已知清单，不声称全盘无变化。Git index 开工/结束 609223B / `d91e3a9729a6eda2fe1722eb3d261bf0463a3ac1ae5969191ed187fbe108d4f4`；HEAD、基线不变。未 stage/commit/push/publish。仅涉及上述两生产文件、本报告及隔离证据/本轮测试夹具；没有修改旧报告、门禁、已锁资源、真实配置或本地凭据，没有清理其它缓存、停止服务/杀进程。

## 6. 尚存阻断及后续工作

1. **配置名冲突仍在**：必须先按 §2.3 获得针对固定路径的精确决策；本轮的目标 lint 成功不代表完整 Biome 扫描能够绕过该配置，不能据此关闭 B-13 C1。
2. **B-21 五个类型错误已局部实证解除**：稳定树 Work 需在合法路径登记、实际生产树上完成原样完整 `npm run check`、`npm run build:offline`、两 guard，并保存真实退出码。因本任务明确禁止共享最终 check，此处未运行这些命令，不预测其它模块的全量结果。
3. 全量装配、票级独立复核与最终发行包真实安装/启动仍待各后续任务；未重做 B-13 G1/G2/G3 或历史安装测试，不升格既有判词。
4. **跨平台待补**：当前所有新增运行证据均来自 Windows，Linux/macOS 留待后补，不能降低完整 check/build/guard/安装启动门槛。
