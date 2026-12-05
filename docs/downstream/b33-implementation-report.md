# B-33 实施报告：下游发行身份与自更新安全接管

日期：2026-12-03。范围：真实 Pi v1.7.0 薄 fork，基线 `fb0fe823539f6d04850f6e34748c01f01f212e1f`。环境：Windows x64 / Node v24.22.3。

## 结论

已交付可独立测试的下游发行身份与自更新策略模块、隔离候选树中的真实构建与启动验证，以及既有 `package`/`config`/`lock` 文件的完整候选审批包。**B-33 不标 DONE**：CLI 集成、patch ledger 登记、共享入口修改和正式发行流水线尚未批准；本报告只声明新增允许面内的实现和隔离环境中的真实执行结果。

未修改任何既有受限字节，未改 guard、ledger、状态板或共享入口，未提交、推送或发布，未读取或操作本地凭据与用户数据。

## 1. 发行策略

| 对象 | 定稿值 | 理由 |
|---|---|---|
| 发行包 | `@harnessl3-pi/pi-coding-agent` | 与官方包名精确分离，避免 `npm uninstall/install` 命中官方包 |
| 版本 | `<upstream>+harness.<revision>`，首个候选 `1.7.0+harness.1` | 保留上游 semver 基线；build metadata 使 semver 排序等于上游，revision 由模块自行比较 |
| 命令 | `harness-pi` | 不与官方 `pi` shim 争用；`harness-pi update` 对应票面 `pi update` 语义 |
| 托管安装根 | 平台数据目录下 `harness-pi` | 与官方安装根分离；Windows 使用 `%LOCALAPPDATA%`，macOS 使用 `Application Support`，Linux 使用 `XDG_DATA_HOME` |
| 更新渠道 | 下游包的 npm dist-tag `harness-latest` | 与现有 npm/lockstep 发布链兼容；不接触 `pi.dev` 官方释放源 |
| 内部依赖 | 继续精确 pin 到 `@earendil-works/pi-*@1.7.0` | 薄 fork 复用上游库；`check:pinned-deps` 与 `check:runtime-deps` 通过；官方 coding-agent 不在下游包依赖中 |

版本比较不使用裸 semver：`1.7.0+harness.2` 与 `1.7.0+harness.1` 的 semver 结果相同，模块按 `+harness.N` 的 revision 排序。`1.7.0+harness.1` 视为高于 `1.7.0`，低于 `1.7.1`。

发行身份采用**发布暂存重写**，而不是立即重命名整个 workspace。原因是 coding-agent 的 `package.json` 名称被 126 处示例、扩展和测试导入引用；直接改名会同时牵动根 lock、`packages/evals` 和扩展解析。`scripts/downstream/b33-stage-release.mjs` 在 `.artifacts` 中复制 `dist` 并重写发布 manifest，B-34 决定是否改为全 workspace 改名或提供 `@earendil-works/pi-coding-agent` 别名。该取舍不降低本票的自更新安全语义：运行时身份由包名或版本后缀识别，更新命令只使用下游包名。

## 2. 自更新判定

`runDownstreamSelfUpdate` 在读取渠道之前先做安装资格检查；不满足条件时不产生网络访问或包管理器命令。

| 条件 | 结果 |
|---|---|
| 运行包既非下游包名也无 `+harness.N` 版本 | `not-downstream-install`，拒绝接管官方安装 |
| 安装方式为 `unknown` | `unknown-install-method`，默认禁用 |
| 安装方式为 `bun-binary` | `unsupported-install-method`，不由本渠道替换 |
| npm/pnpm/yarn/bun 但不在受管全局根 | `unmanaged-install`，禁用 |
| Windows 上的 yarn/bun | `unsupported-install-method`，仅允许 npm/pnpm |
| 托管根存在但运行包不在其 release 树内 | `managed-root-mismatch` |
| 托管根存在但无下游 updater | `managed-updater-missing` |
| 渠道无响应或版本非法 | `channel-unavailable` / `invalid-release-version` |
| 渠道返回官方包名 | `wrong-release-package`，拒绝 |
| 显式命令出现官方包名 | `official-package-reference`，拒绝 |

默认命令使用精确版本，而不是移动的 dist-tag：`@harnessl3-pi/pi-coding-agent@<version>`。npm/pnpm/yarn/bun 分别使用 `--ignore-scripts` 和最短发布年龄 0 的既有风格参数；托管安装调用下游 updater，不调用 npm。`PI_SELF_UPDATE_COMMAND`/`selfUpdateCommand` 仍然作为显式用户意图处理：占位符只填充下游包名、版本和 install spec，命令中出现官方包名即拒绝。

## 3. 实际实现

新增模块：`packages/coding-agent/src/extensions/harness/b33-release/`，为私有嵌套源码包，不新增 workspace 或依赖。

| 文件 | 作用 |
|---|---|
| `identity.ts` | 包名、命令、版本映射、安装根、路径包含判定 |
| `release-channel.ts` | 只读下游 npm dist-tag；官方包名直接拒绝 |
| `update-policy.ts` | 资格判定、更新计划、显式命令展开、revision 比较 |
| `run.ts` | 读取渠道、计划、执行、结果分类 |
| `index.ts` | 公共出口 |
| `*.test.mjs` | 身份、渠道、策略、执行、暂存与 install-lock 测试 |
| `test-support.mjs` | 隔离目录、最小环境、mock npm |
| `README.md` | 语义与运行说明 |

新增脚本：

- `scripts/downstream/b33-stage-release.mjs`：从已构建的 coding-agent 生成下游发布暂存目录，写入 `release-identity.json`，不发布。
- `scripts/downstream/b33-stage-install-lock.mjs`：重写 install-lock 候选，使安装根指向下游 CLI 包。

## 4. 真实验证

全部命令在 `I:\AI\Joi-pi` 执行。证据位于 `docs/downstream/b33-evidence/`。

| 验证 | 命令 | 退出码 | 结果 |
|---|---|---:|---|
| 模块测试 | `node --test packages/coding-agent/src/extensions/harness/b33-release/*.test.mjs` | 0 | 35 tests / 35 pass / 0 fail / 0 skip |
| 目标类型检查 | `npx tsc --noEmit -p .artifacts/b33-typecheck/tsconfig.json` | 0 | B-33 模块无错误 |
| 候选构建类型检查 | `npx tsc -p .artifacts/b33-build/packages/coding-agent/tsconfig.build.json` | 2 | 仅 5 个既有 B-21 `manifest.ts` 错误；B-33 0 错误；`dist` 已发出 |
| 候选 bundle | `node .artifacts/b33-build/scripts/build-coding-agent-bundle.mjs` | 0 | 89 个文件，9.7 MiB，Harness inlined |
| `--version` | 候选 bundle | 0 | `1.7.0+harness.1` |
| 未知安装方式 | 候选 bundle `update self` | 1 | `pi self-update disabled: Install method is unknown; refusing to replace files` |
| npm 受管更新 | 隔离 fake global + mock npm | 0 | 实际调用 `view @harnessl3-pi/pi-coding-agent@harness-latest`，再安装精确版本 `1.7.0+harness.2`；无官方包调用 |
| 显式更新命令 | `PI_SELF_UPDATE_COMMAND` + 隔离脚本 | 0 | 展开为 `install:@harnessl3-pi/pi-coding-agent@1.7.0+harness.2`，npm 只执行 root/view |
| npm pack 预演 | `npm pack --dry-run --json --ignore-scripts` | 0 | `@harnessl3-pi/pi-coding-agent@1.7.0+harness.1`，tarball 8,033,267 字节，shasum `10b6fcd4...` |
| 隔离真实安装（发布暂存包） | `npm install --ignore-scripts <tarball>` 到空目录 | 0 | 新增 130 个包，约 40 秒；`node_modules/@earendil-works/pi-coding-agent` 不存在 |
| 安装后启动（发布暂存包） | `node_modules/.bin/harness-pi --version` | 0 | `1.7.0+harness.1` |
| 候选构建隔离安装 | 同一安装流程，使用候选源码构建的 tarball | 0 | 新增 130 个包，约 38 秒；`harness-pi --version` 为 `1.7.0+harness.1` |
| 候选构建安装后更新 | 本地安装执行 `harness-pi update self` | 1 | `self-update disabled: Package is not owned by a managed global package-manager root`，未访问渠道 |
| 候选 patch 可应用性 | `git apply --check <patch>` × 6 | 0 | 六个候选 diff 均可在当前 base 上干净应用，未实际写入 |

隔离更新证据中的调用记录：

```text
["root","-g"]
["view","@harnessl3-pi/pi-coding-agent@harness-latest","version","--json"]
["install","-g","--ignore-scripts","--min-release-age=0","@harnessl3-pi/pi-coding-agent@1.7.0+harness.2"]
```

未出现 `@earendil-works/pi-coding-agent` 的安装请求。fake global 中的包版本从 `1.7.0+harness.1` 变为 `1.7.0+harness.2`，未触碰任何真实用户安装。

隔离真实安装使用空目录、临时 `HOME`、空 npm userconfig/globalconfig 和临时 cache；安装后只存在 `@harnessl3-pi/pi-coding-agent`，官方 coding-agent 包缺席。`install.txt` 记录了打包、安装和启动的原始输出。

发布暂存包仍使用当前未合并的 `dist`，因此它的 `update self` 会落到旧的官方 `getSelfUpdatePlan`；本次离线执行只得到 `Could not determine latest pi version`，只证明离线路径未拉回，未集成的正式产物在联网时仍可能按官方计划更新，因此必须合并候选。候选源码构建的 tarball 安装了新分支，`update self` 在本地非全局安装上直接禁用，未访问渠道。`install-candidate.txt` 是该分支的真实安装证据。

已通过的非写入检查：`check:pinned-deps` 退出 0、`check:runtime-deps` 退出 0、`check:ts-imports` 退出 0、`check:entry-graphs` 退出 0、当前 install-lock 一致性检查退出 0。

**完整 `npm run check` 未通过，也未运行。** 当前工作树存在 B-21 `packages/coding-agent/src/extensions/harness/b21-skills/manifest.ts` 的 5 个既有 TypeScript 错误，以及 `.artifacts` 下历史 `biome.json` 被 Biome 当作配置读取的既有问题；`npm run check` 的 Biome 阶段带 `--write`，运行会写入非本票文件，因此本轮只运行了目标检查和非写入检查。B-33 自身模块的目标类型检查为 0 错误。

## 5. 候选审批包

候选文件、diff、字节数和 SHA-256 位于 `.artifacts/b33-candidate/`，索引为 `candidate.json`。所有候选均未应用；现有文件字节保持不变。

| 目标路径 | 类型 | base bytes / SHA-256 | candidate bytes / SHA-256 | diff |
|---|---|---:|---:|---|
| `packages/coding-agent/src/package-manager-cli.ts` | M | 43184 / `883af5bdf933783569bb5c10641651bb9f1bf08501c393fbda6a1910b13dc2c4` | 44919 / `9e72530dfa88ee3a52d750eb57bc296503f969b604e22613d3621074ee9524fb` | `package-manager-cli.patch` |
| `packages/coding-agent/src/utils/version-check.ts` | M | 3567 / `23279d94eae94dc19b1221c58a7993677327a47a8b6e37c9c1e4201f3adcf983` | 3995 / `d6951dad60d63f6b757db118b82263b6e672d35844d4d554ca6b59b01683559b` | `version-check.patch` |
| `packages/coding-agent/src/config.ts` | M | 25306 / `b50d92eaee9d5ce12528f87e85cc3fcd7aac96bc6559e796ba9b237506935662` | 25313 / `1e5d7b0711044b15688d82437dfdbe50303f460e04677089bede03769f2e8521` | `config.patch` |
| `packages/coding-agent/package.json` | M | 3969 / `032cb167937cb453b3d3d8565ce1e4d91cc05ccbaa01169a4794988373477583` | 1491 / `211e8219522fc410eb25f0e8ac7beb84aa5d21db9928fd0daefebadbb0763cee` | `package-json.patch` |
| `packages/coding-agent/install-lock/package.json` | M | 317 / `d7624bfaff7ffc52e677d48b005ce73f6507d1a57bfdcdaf6b4c328166c16202` | 333 / `750984a41d7744bde4a7b61f1782e2dc308bc15f7087b7f3b2852c553be8fa63` | `install-lock-package-json.patch` |
| `packages/coding-agent/install-lock/package-lock.json` | M | 52151 / `b5a15d21f7805cbbb35165202a1177675b675aadf7fca73a4baf24f81527dc82` | 52199 / `ce352f013ff89e51a11e03444e78147358c8b1c73ba718fb24620f651488f799` | `install-lock-package-lock.patch` |

新增文件与候选文件的完整字节数/SHA-256 见 `docs/downstream/b33-evidence/fingerprints.json`；该文件同时记录证据日志的哈希。

候选内容：

- `package-manager-cli.ts`：在官方 `getSelfUpdatePlan` 之前加入下游分支，传入 `detectInstallMethod`、全局根归属、下游渠道和显式命令；未知/不受管安装由模块返回禁用。
- `version-check.ts`：下游身份不访问官方 `pi.dev` 释放源，避免通知或回退路径把官方版本带入更新计划。
- `config.ts`：仅导出既有的 `isManagedByGlobalPackageManager`，行为不变。
- `package.json`：发布暂存 manifest，名称/版本/命令为下游值；保留精确 pin 的上游依赖，移除 `devDependencies`、workspace scripts 和官方 repository 元数据。
- `install-lock/*`：安装根依赖改为 `@harnessl3-pi/pi-coding-agent@1.7.0+harness.1`，官方 coding-agent lock 条目被替换，其余上游 pin 与 integrity 不变。

应用顺序：先合并模块和两个 stage 脚本；再应用 `config.ts`、`version-check.ts`、`package-manager-cli.ts`；然后由 B-34 的发布流水线应用 `package.json`/install-lock 候选；最后登记 ledger 并重跑完整 check、build、安装与双 guard。

## 6. 缺口与 B-34 前置

1. CLI 集成未批准：候选 `package-manager-cli.ts` 分支未应用到共享入口，因此 B-33 不能标记 DONE。
2. 托管安装路径未接入 CLI：模块支持托管布局，但候选分支暂未读取 `PI_MANAGED_INSTALL_ROOT` 的下游 marker；B-34 需定义 marker、updater 和安装根布局。
3. install-lock 生成器未改：候选 lock 由 `b33-stage-install-lock.mjs` 生成；B-34 需让 `scripts/generate-coding-agent-install-lock.mjs` 接受暂存包身份，而不是当前 workspace 名称。
4. 全 workspace 改名未决：126 处自导入和根 lock 需要 B-34 选择改名 sweep 或 npm 别名；本票的 stage 方案只改发布产物。
5. ledger/guard/状态板未更新：按本轮边界明确不做；应用候选后必须登记精确路径并重跑双 guard。
6. 完整 `npm run check` 未取得退出 0：当前被 B-21 既有 TypeScript 错误和历史 `.artifacts/biome.json` 阻断，不属于 B-33 代码；整合轮需先处理或隔离这些既有问题。
7. 跨平台待补：本轮只在 Windows 实测；Linux/macOS 的安装根、路径大小写和包管理器行为未验证。
8. 未做真实 LLM 调用、真实发布、真实用户安装更新或外部渠道变更。

## 7. 回滚

删除新增的 `b33-release` 模块、两个 stage 脚本、本报告和 `b33-evidence/` 即可；候选目录可整体删除。既有 `package.json`、`config.ts`、`version-check.ts`、`package-manager-cli.ts` 和 install-lock 字节未变，因此无需回滚既有文件。应用候选后回滚按候选 diff 反向应用，不触碰用户安装。

## 8. 证据索引

- `docs/downstream/b33-evidence/tests.txt`：35/35 模块测试。
- `docs/downstream/b33-evidence/tsc-candidate.txt`：候选构建类型检查（仅 B-21 错误）。
- `docs/downstream/b33-evidence/build-candidate.txt`：候选 bundle 构建。
- `docs/downstream/b33-evidence/version.txt`：`--version` 下游身份。
- `docs/downstream/b33-evidence/update-unknown.txt`：未知安装方式禁用。
- `docs/downstream/b33-evidence/update-npm.txt`：mock npm 受管更新调用链。
- `docs/downstream/b33-evidence/update-configured.txt`：显式 `PI_SELF_UPDATE_COMMAND` 展开。
- `docs/downstream/b33-evidence/pack-dry-run.json`：npm 打包预演。
- `docs/downstream/b33-evidence/install.txt`：发布暂存包的隔离安装与启动。
- `docs/downstream/b33-evidence/install-candidate.txt`：候选构建包的隔离安装、启动与更新禁用。
- `docs/downstream/b33-evidence/update-isolated-install.txt`：未集成暂存包的离线更新行为。
- `docs/downstream/b33-evidence/scoped-checks.txt`：pinned/runtime/install-lock 检查。
- `docs/downstream/b33-evidence/scoped-checks-2.txt`：ts-imports/entry-graphs 检查。
- `docs/downstream/b33-evidence/candidate-apply-check.txt`：六个候选 patch 的 `git apply --check`。
- `docs/downstream/b33-evidence/commands.json`：命令与退出码汇总。
- `docs/downstream/b33-evidence/fingerprints.json`：新增文件、候选文件与证据日志的完整字节数/SHA-256。
- `docs/downstream/b33-evidence/biome-check.txt`：完整 Biome 检查被历史 `.artifacts/biome.json` 配置阻断的原始输出。
- `.artifacts/b33-candidate/candidate.json`：候选审批索引。

**跨平台待补。B-33 保持 IN_REVIEW，不标 DONE。**
