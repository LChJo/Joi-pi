# Plan B · B-01 实际基线记录

## 来源与检出

- 执行根：`I:/AI/Joi-pi`。
- 官方仓库 / upstream：`https://github.com/earendil-works/pi.git`。
- 上游 tag：`v1.7.0`。
- HEAD / 基线 commit：`fb0fe823539f6d04850f6e34748c01f01f212e1f`。
- 当前检出分支：`plan-b`；本地发布线：`downstream/main`；本地固定 tag：`baseline/v1.7.0`。三者目前指向上述 commit。
- 取源日期：2026-12-02（Asia/Shanghai）。方式：在已有 Git 仓库中完整 fetch 官方所有分支和 tags，然后从固定 commit 创建分支；未使用浅克隆或 tarball。
- `git rev-list --count HEAD`：**9009**。
- `git rev-parse --is-shallow-repository`：`false`。
- 保留原有 `main`、`origin`（`git@github.com:LChJo/Joi-pi.git`）；新增 `upstream`（上述官方 URL）。未执行 push，也未创建 GitHub 远端 fork。
- 本地 `core.longpaths=true`；Windows checkout 成功，无长路径错误。

## package.json 原文事实

根 `package.json` 不存在 `packageManager` 字段。不能把开发依赖当作包管理器声明。

```json
"engines": {
    "node": ">=22.19.0"
}
```

根开发依赖另有 `"pnpm": "11.15.1"`。本票未执行任何依赖安装、构建、应用启动或测试。

## 顶层结构（核验时）

```text
.git/                 .gitattributes        .github/
.gitignore            .husky/               .npmrc
.pi/                  AGENTS.md             apps/
biome.json            CONTRIBUTING.md       docs/
flake.lock            flake.nix             LICENSE
nix/                  package-lock.json     package.json
packages/             pi-test.bat           pi-test.ps1
pi-test.sh            README.md             scripts/
SECURITY.md           test.sh               tsconfig.base.json
tsconfig.json         vitest.base.ts
```

真实上游工作区源码位于 `packages/`、`apps/`；原 Plan B 文档保留在 `docs/`。原根 LICENSE（Apache-2.0 文本）和 `.gitignore` 已逐字节备份到 `docs/downstream/original-root/`，根目录这两个文件采用上游原文件。原仓库历史仍由 `main` 保留。

## 文档未改动核验

操作前后 SHA-256 相同：

- `docs/plan-b-tickets.md`：`6cf1cd0409eb76981bf4a8a2258f7ca312a4a77a64060de51b6fb009ebea0a1f`。
- `docs/plan-b-tickets-digest.md`：`feaf1afd4ab45f86e7f5f3940dfb4b2301319cdba65a16c626ce8887cf63eaa2`。

原票据仍含 **957 个 LF 换行符**，末尾无换行；按换行分隔的文本行段计数为 958。任务所述“957 行”在此按 LF 计数记录；未为凑行数修改文件。操作前快照见 `downstream/baseline-before.json`（其中 `lines` 按文本行段计数）。

## 原票要求的最新版本复核

2026-12-02：GitHub `releases/latest` 实际 HTTP 200 跳转到 `https://github.com/earendil-works/pi/releases/tag/v1.7.0`；官方 npm registry 查询 `@earendil-works/pi-coding-agent@latest` 返回 `1.7.0`。版本号与固定基线无差异。本票未作额外版本源码差异调研。

GitHub API latest 请求 HTTP 403（共享 IP 超出匿名速率限制），原始响应保存在 `downstream/baseline-release-check.json`；已通过上述 release 页面完成复核，记录在 `downstream/baseline-release-page-check.json`。

## 关键执行命令

```sh
git config core.longpaths true
git remote add upstream https://github.com/earendil-works/pi.git
git fetch --no-recurse-submodules --tags upstream '+refs/heads/*:refs/remotes/upstream/*'
# 首次工具在 240 秒中断；重试完整 fetch：
git -c http.lowSpeedLimit=1024 -c http.lowSpeedTime=120 fetch --progress --no-recurse-submodules --tags upstream '+refs/heads/*:refs/remotes/upstream/*'
git switch --no-track -c plan-b fb0fe823539f6d04850f6e34748c01f01f212e1f
git tag baseline/v1.7.0 fb0fe823539f6d04850f6e34748c01f01f212e1f
git branch downstream/main fb0fe823539f6d04850f6e34748c01f01f212e1f
git -C . rev-parse HEAD
git rev-list --count HEAD
git status --porcelain
git remote -v
git rev-parse baseline/v1.7.0 downstream/main
git rev-parse --is-shallow-repository
npm view @earendil-works/pi-coding-agent@latest version --registry=https://registry.npmjs.org --fetch-retries=0 --fetch-timeout=20000
```

首次 fetch 日志为空，工具报告超时，另记在 `downstream/baseline-fetch-attempts.log`；重试完整输出见 `downstream/baseline-fetch-retry.log`（退出码 0）。Git 核验原始输出见 `downstream/baseline-git-verification.log`，顶层条目/字段/哈希见 `downstream/baseline-files-verification.log`。

核验时 `git status --porcelain` 输出：

```text
?? docs/
```

`git diff` 无输出；本票文档保留为未跟踪文件，未创建下游提交，以满足 HEAD 固定在上游 commit 的要求。未执行安装、构建或运行，不能据 B-01 结果宣称项目可安装运行。

## 与本次指令的补充差异

按原票补建 `baseline/v1.7.0`、`downstream/main`、`docs/downstream/branching.md` 和 `docs/downstream/baseline.md`，并复核 latest；同时按本次指令保留 `plan-b` 检出及本文档。分支维护约定见 `downstream/branching.md`。
