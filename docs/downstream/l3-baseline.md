# HarnessL3 固定基线（B-04）

核验日期：2026-12-02。详细验收、决策与命令见 [b04-report.md](b04-report.md)。

- 来源：本地真实仓库 `I:/AI/HarnessL3`，origin `git@github.com:LChJo/HarnessL3.git`，对应 URL：https://github.com/LChJo/HarnessL3 。本次未查询远端或下载其他版本。
- HEAD：`a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23`；取源前工作树干净；固定对象为该 commit 的 Git archive，不依赖浮动 main/tag。
- 包：`harnessl3@0.1.10`；许可：Apache-2.0，副本保留 LICENSE。
- 运行时：实际 Node `v24.22.3`，满足源要求 `>=24.12.0 <25`；沿用 npm，不采用 pnpm。
- 固定归档：`.artifacts/b04/harnessl3-source.tar`。
- 归档 SHA-256：`e789dda61e9515ddce488b3ba1b7631cda46da76d883ffabf255b4e8ef5e045c`。
- 工作副本：`.artifacts/b04/dist/source/`；CLI 产物：`build/cli/main.js`；Web 产物：`build/web/index.html`。
- `package.json` SHA-256：`600373b8a2ebabe4b9dffd86a89d71420bbc0af606f43b054d5fc2baf530c308`。
- `package-lock.json` SHA-256：`218cfd0cb26f3a2f59eff847124c0b595e12ac4746542d2e328f5bfdf2dde257`；未修改依赖或锁文件，使用 `npm ci --ignore-scripts` 安装。
- 全文件校验：`b04-evidence/source-manifest.json` 分别保存副本、原工作树、Git blob 的 SHA-256；导出属性/Windows 换行转换造成部分字节不同，校验允许的差别仅为 CRLF/LF，非代码差异。归档 hash 为本机实际字节，不承诺跨平台重新导出相同 hash；优先复用固定归档。
- 归档没有 `.git`；构建时设置 Git ceiling，防止 build-info 误记父层 Pi 的 commit。运行时报告 `sourceCommit:null` 是归档行为，来源由上述独立清单固定。

原 H 报告不在本任务已有材料中，无法声称本次 hash 与 H 历史选定值一致。是否以本次 commit 正式替代 H 所指快照，待 owner 确认；当前方案可逆且不修改外部源。
