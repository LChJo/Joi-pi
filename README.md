# Joi

Joi 是基于 [Pi](https://github.com/earendil-works/pi) 的 coding agent 发行版。它沿用 Pi 的 CLI、扩展、skills 和 SDK，并增加常驻本机配置网页与内置 HarnessL3 工作流。Joi 用自己的 GitHub Release 渠道发行，命令名是 `joi`，npm 包名是 `@joi-pi/joi`。

发行页：<https://github.com/LChJo/Joi-pi/releases>

本文前半部分面向要安装和使用 Joi 的人与 agent。后半部分是上游 Pi 的 README 原文。

## 安装

Joi CLI 只从 GitHub Release 发行，每个平台一个 `.tgz`，用 npm 安装。

在 Node.js 项目中嵌入 Joi，请看 [Joi SDK 安装与示例](docs/downstream/joi-sdk.md)。SDK 独立发版，同一版本提供 `@joi-pi/pi-harness`、`@joi-pi/pi-agent`、`@joi-pi/pi-agent-core` 和 `@joi-pi/pi-ai`；`pi-harness` 内嵌 HarnessL3，`pi-agent` 与它相同但不含 HarnessL3。

### 前置条件

| 条件 | 要求 | 核对命令 |
| --- | --- | --- |
| Node.js | 24.12 至 24.x | `node -v` |
| npm | 随 Node 提供 | `npm -v` |
| 平台 | win32、linux、darwin，架构 x64 或 arm64 | `node -p "process.platform + '-' + process.arch"` |
| 网络 | 能访问 github.com 和 registry.npmjs.org | |

安装时 npm 会从 registry 拉取 3 个依赖：`jiti`、`@silvia-odwyer/photon-node`、`quickjs-wasi`。HarnessL3 已内置在 `.tgz` 里，不需要另装。

### 第 1 步：取最新已发布版本号

```bash
node -e "fetch('https://github.com/LChJo/Joi-pi/releases/latest',{redirect:'follow'}).then(r=>console.log(r.url))"
```

输出形如 `https://github.com/LChJo/Joi-pi/releases/tag/joi-v1.8.0-agent.1`，末尾的 `joi-v1.8.0-agent.1` 就是标签。去掉 `joi-v` 前缀就是版本号，下文记作 `<version>`。

有 `gh` 时可以用 `gh release view --repo LChJo/Joi-pi --json tagName --jq .tagName`。`api.github.com` 未认证时每小时限 60 次，这里不用它。

完成标准：得到以 `joi-v` 开头的标签。

### 第 2 步：下载并校验

资产名是 `joi-<version>-<platform>-<arch>.tgz`，同一个 Release 里还有 `SHA256SUMS`。单个资产约 53 MB 至 67 MB。

Linux 和 macOS：

```bash
version=<version>
platform=$(node -p "process.platform + '-' + process.arch")
base="https://github.com/LChJo/Joi-pi/releases/download/joi-v$version"
name="joi-$version-$platform.tgz"
curl -fLO "$base/$name"
curl -fLO "$base/SHA256SUMS"
grep " $name\$" SHA256SUMS | sha256sum -c -
```

macOS 没有 `sha256sum`，最后一行换成 `shasum -a 256 -c -`。

Windows PowerShell：

```powershell
$version = '<version>'
$platform = node -p "process.platform + '-' + process.arch"
$base = "https://github.com/LChJo/Joi-pi/releases/download/joi-v$version"
$name = "joi-$version-$platform.tgz"
Invoke-WebRequest "$base/$name" -OutFile $name
Invoke-WebRequest "$base/SHA256SUMS" -OutFile SHA256SUMS
$expected = (Select-String -Path SHA256SUMS -Pattern ([regex]::Escape($name) + '$')).Line.Split(' ')[0]
if ((Get-FileHash -Algorithm SHA256 $name).Hash.ToLower() -ne $expected) { throw 'SHA-256 不一致，停止安装' }
```

完成标准：POSIX 输出 `OK`，PowerShell 没有抛错。校验不过就换一份重新下载，不要继续安装。

### 第 3 步：安装

全局安装。后续 `joi update` 要求这种安装：

```bash
npm install -g --ignore-scripts "./joi-$version-$platform.tgz"
```

隔离安装，不改全局环境：

```bash
npm install --prefix "$HOME/.joi" --ignore-scripts "./joi-$version-$platform.tgz"
"$HOME/.joi/node_modules/.bin/joi" --version
```

`--ignore-scripts` 必须保留。Joi 的运行不依赖任何依赖的生命周期脚本，实包验证也是禁用脚本安装的。

也可以把 Release 资产的 URL 直接交给 npm，跳过第 2 步的下载。这样装之前无法核对 SHA-256。

完成标准：`joi --version` 输出的版本等于 `<version>`。

2026-12-10 在 Windows x64、Node 24.22.3 上实测过隔离安装，`joi --version` 输出 `1.8.0-agent.1`。全局安装没有实测。

### 不支持的安装方式

- `npm install -g @joi-pi/joi`：npm registry 上没有这个包，2026-12-10 查询返回 404。
- `npm install github:LChJo/Joi-pi`：仓库根包是 private monorepo，没有 `joi` 命令。`@joi-pi/joi` 的配方在 `scripts/downstream/agent-edition/`，不在 workspaces 里，要先构建才能打包。
- `npm install -g @earendil-works/pi-coding-agent`：这是上游 Pi，命令是 `pi`，没有 Joi 的网页和内置 HarnessL3。

### 更新

`joi update` 从 Joi 仓库的最新 Release 取当前平台的包，核对大小和 SHA-256 后用 npm 安装。它要求当前 Joi 是全局 npm 安装的 `@joi-pi/joi`。

`joi update --extensions` 和 `joi update --models` 的用途不变。`PI_SKIP_VERSION_CHECK=1` 关闭启动时的版本提示，`PI_OFFLINE=1` 禁止更新联网。没有更新器的旧版按上面的步骤重装。

### 版本现状

2026-12-10 核对：最新已发布版本是 `1.8.0-agent.1`。仓库 `main` 的配方版本是 `1.8.0-agent.5`，还没有发布。按上面的步骤装到的是已发布版本，不是 `main`。

## 使用

配置根默认是 `~/.joi/agent`，与 Pi 的 `~/.pi` 相互独立。用 `--agent-dir <目录>` 或环境变量 `PI_CODING_AGENT_DIR`、`JOI_CODING_AGENT_DIR` 覆盖。

```bash
cd /path/to/project
joi
```

进入交互模式后用 `/login` 连接订阅或 API key，然后给任务。

除 `joi web` 和 `joi harness` 外，`joi` 的任何命令都会先在配置根启动常驻网页服务，并把地址打到 stderr。地址的 fragment 里带 token，不要贴进日志。

| 命令 | 作用 |
| --- | --- |
| `joi web status` | 输出网页服务的 JSON 状态，可用时含地址 |
| `joi web start` | 启动网页服务并输出地址 |
| `joi web stop` | 停止该配置根的网页服务 |
| `joi harness --help` | 内置 HarnessL3 CLI |
| `joi update` | 更新 Joi 本身 |

网页服务只监听 `127.0.0.1`，CLI 退出后仍在后台运行。要停掉它，运行 `joi web stop --agent-dir <目录>`。

## 从源码构建

发行包不在仓库里，也不能从仓库直接安装。构建步骤：

1. 把 HarnessL3 源码检出到 Joi-pi 工作区之外的目录。提交号取 `scripts/downstream/agent-edition/package.json` 的 `joiHarnessCommit`，检出后运行 `npm ci --ignore-scripts` 和 `npm run build`。
2. 在本仓库运行 `npm ci --ignore-scripts` 和 `npm run build:offline`。
3. 把 `JOI_HARNESS_SOURCE` 指向第 1 步的目录，运行 `node scripts/downstream/agent-edition/pack.mjs <新的 .artifacts 子目录>`。

发行流程和实包验证见 [docs/downstream/joi-release.md](docs/downstream/joi-release.md)。

## 文档

Joi 的文档在 `docs/downstream/`：

- [joi-release.md](docs/downstream/joi-release.md)：发行与更新
- [joi-agent-contract.md](docs/downstream/joi-agent-contract.md)：agent 版产品合同
- [joi-task-workflow-release.md](docs/downstream/joi-task-workflow-release.md)：任务工作流的发行记录
- [joi-model-network-contract.md](docs/downstream/joi-model-network-contract.md)：模型网络配置
- [joi-harness-model.md](docs/downstream/joi-harness-model.md)：内置 HarnessL3 与 AGENTS 边界
- [joi-cli-branding-web.md](docs/downstream/joi-cli-branding-web.md)：启动标识与 `/web`

[joi-user-guide.zh-CN.md](docs/downstream/joi-user-guide.zh-CN.md) 是旧 local edition（`1.7.0-local.2`）的说明书，不适用于当前的 agent 版。

Pi 的文档在 `packages/coding-agent/docs/`，CLI、扩展、skills、prompt 模板、主题和 SDK 都适用。

---

以下为上游 Pi 的 README 原文。

<p align="center">
  <a href="https://pi.dev">
    <img alt="pi logo" src="https://pi.dev/logo-auto.svg" width="128">
  </a>
</p>
<p align="center">
  <a href="https://discord.com/invite/3cU7Bz4UPx"><img alt="Discord" src="https://img.shields.io/badge/discord-community-5865F2?style=flat-square&logo=discord&logoColor=white" /></a>
  <a href="https://www.npmjs.com/package/@earendil-works/pi-coding-agent"><img alt="npm" src="https://img.shields.io/npm/v/@earendil-works/pi-coding-agent?style=flat-square" /></a>
</p>

> New issues and PRs from new contributors are auto-closed by default. Maintainers review auto-closed issues daily. See [CONTRIBUTING.md](CONTRIBUTING.md).

# Pi

Pi is a minimal, extensible agent harness that you can make your own.

Adapt Pi to your workflows, not the other way around. Customize Pi with [extensions](packages/coding-agent/docs/extensions.md), [skills](packages/coding-agent/docs/skills.md), [prompt templates](packages/coding-agent/docs/prompt-templates.md), and [themes](packages/coding-agent/docs/themes.md). Bundle them as [Pi packages](packages/coding-agent/docs/packages.md) and share via npm or git.

Pi ships with powerful defaults but skips features like sub-agents and plan mode. Ask Pi to build what you want, or install a package that does it your way.

Use Pi [interactively](packages/coding-agent/docs/usage.md), automate it in [print or JSON mode](packages/coding-agent/docs/cli.md), control it over [RPC](packages/coding-agent/docs/rpc.md), or build apps with the [Pi TypeScript SDK](packages/coding-agent/docs/sdk.md). See [OpenClaw](https://github.com/OpenClaw/OpenClaw) for a real-world integration.

## Getting started

Install the command-line interface:

```bash
curl -fsSL https://pi.dev/install.sh | sh
```

On Windows:

```shell
powershell -c "irm https://pi.dev/install.ps1 | iex"
```

The installer pins all dependencies and updates Pi with `pi update`. Alternatively, install directly with npm, which does not pin transitive dependencies:

```bash
npm install -g --ignore-scripts @earendil-works/pi-coding-agent
```

Pi requires Node.js 22.19 or newer. The macOS, Linux, and Windows installers can install it if needed. Pi does not require dependency lifecycle scripts for a normal npm installation.

Start Pi in the directory where you want it to work:

```bash
cd /path/to/project
pi
```

For a built-in AI provider, run `/login` inside Pi to connect a subscription or API key. Then give Pi a task.

See the [documentation](https://pi.dev/docs/latest) for full setup and usage instructions, or [visit pi.dev](https://pi.dev) for demos.

## Run with Nix

```bash
nix run github:earendil-works/pi/stable
```

`stable` points at the latest release. Install it with `nix profile add github:earendil-works/pi/stable` and update with `nix profile upgrade pi`. Use a release tag such as `github:earendil-works/pi/v1.0.0` to pin a version, or `github:earendil-works/pi` for unreleased changes on `main`. Nix builds Pi from source.

Supports ARM64 and x86-64 on Linux and macOS. Use `nix build .` or `nix run .` to build or run your checkout.

Nix builds are offline, so the bundled model data comes from a pi.dev model catalog revision pinned in `nix/model-catalog.json`. At runtime, Pi still overlays newer catalog data from pi.dev as usual. The Nix workflow replaces the pin on `main` when it no longer matches the checkout, for example after a provider is added or gains a new model type. To refresh it by hand:

```bash
npm run update:model-catalog-pin
```

## Packages

This monorepo contains the Pi CLI and its supporting libraries.

| Package | Description |
|---------|-------------|
| **[@earendil-works/chord](packages/chord)** | Object runtime for apps across processes: contracts, documents, a store, links, plugins with hot reload, HTTP, workers, web and terminal clients |
| **[@earendil-works/pi-telemetry](packages/telemetry)** | Vendor-neutral telemetry contracts, reference adapter, conformance tests, and typed schemas |
| **[@earendil-works/pi-ai](packages/ai)** | Unified multi-provider LLM API (OpenAI, Anthropic, Google, etc.) |
| **[@earendil-works/pi-durable](packages/durable)** | Durable conversation, task, and document runtime |
| **[@earendil-works/pi-agent-core](packages/agent)** | Agent runtime with tool calling and state management |
| **[@earendil-works/pi-coding-agent](packages/coding-agent)** | Interactive coding agent CLI |
| **[@earendil-works/pi-tui](packages/tui)** | Terminal UI library with differential rendering |

For Slack/chat automation and workflows see [earendil-works/pi-chat](https://github.com/earendil-works/pi-chat).

## Permissions & Containerization

Pi does not include a built-in permission system for restricting filesystem, process, network, or credential access. By default, it runs with the permissions of the user and process that launched it.

If you need stronger boundaries, containerize or sandbox Pi. See [packages/coding-agent/docs/containerization.md](packages/coding-agent/docs/containerization.md) for three patterns:

- **Gondolin extension**: keep `pi` and provider auth on the host while routing built-in tools and `!` commands into a local Linux micro-VM.
- **Plain Docker**: run the whole `pi` process in a local container for simple isolation.
- **OpenShell**: run the whole `pi` process in a policy-controlled sandbox.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines and [AGENTS.md](AGENTS.md) for project-specific rules (for both humans and agents).  Longer term plans for Pi can also be found in [RFCs](https://rfc.earendil.com/keyword/pi).

## Development

```bash
npm install --ignore-scripts  # Install all dependencies without running lifecycle scripts
npm run build         # Refresh model data, then build all packages
npm run build:offline # Rebuild using existing model data without network access
npm run check         # Lint, format, and type check
./test.sh            # Run tests (skips LLM-dependent tests without API keys)
./pi-test.sh         # Run pi from sources (can be run from any directory)
```

### Using local packages outside the monorepo

Build every public package into one coherent local artifact set:

```bash
npm run pack:packages -- --out .artifacts/pi-packages
```

This refreshes model data before building `pi-ai`. To avoid network access when
model data is already hydrated, pass `--offline-model-data`.

Then configure an external project to consume one package and resolve all of
its Pi dependencies from the same artifact set. npm is the default:

```bash
node scripts/use-local-packages.mjs \
  --manifest .artifacts/pi-packages/manifest.json \
  --consumer ../my-project \
  --package @earendil-works/pi-durable \
  --package @earendil-works/pi-agent-core
cd ../my-project
npm install --ignore-scripts
```

For a pnpm project, point `--consumer` at the workspace root:

```bash
node scripts/use-local-packages.mjs \
  --manifest .artifacts/pi-packages/manifest.json \
  --consumer ../my-project \
  --package @earendil-works/pi-agent-core \
  --package-manager pnpm
cd ../my-project
pnpm install --ignore-scripts
```

Repeat `--package` for each direct dependency. The command updates the
consumer's `package.json` with content-addressed local `file:` references. It
writes transitive overrides to `package.json` for npm or `pnpm-workspace.yaml`
for pnpm. Keep the artifact directory available while installing or updating
the consumer. Re-run both commands after changing Pi source.

## Building standalone binaries from release source

GitHub releases include a versioned source archive covered by the release's `SHA256SUMS` file. Extract it and run the same build script used for the official standalone binaries:

```bash
VERSION="<release-version>"
tar -xzf "pi-${VERSION}-source.tar.gz"
cd "pi-${VERSION}"
./scripts/build-binaries.sh --offline-model-data --platform linux-x64 --out "$PWD/out"
```

The archive includes release model data and native prebuilds. `--offline-model-data` uses that model data without refreshing provider catalogs. The script installs dependencies and builds the executable with its runtime assets; pass `--skip-install` if dependencies are already provided.

## Supply-chain hardening

We treat npm dependency changes as reviewed code changes.

- Direct external dependencies are pinned to exact versions. Internal workspace packages remain version-ranged.
- `.npmrc` sets `save-exact=true` and `min-release-age=2` to avoid same-day dependency releases during npm resolution.
- `package-lock.json` is the dependency ground truth. Pre-commit blocks accidental lockfile commits unless `PI_ALLOW_LOCKFILE_CHANGE=1` is set.
- `npm run check` verifies pinned direct deps, native TypeScript import compatibility, and the generated coding-agent install lock.
- The pi.dev installer installs from `packages/coding-agent/install-lock/`, generated from the root lockfile, to pin transitive deps. The npm package does not pin transitive deps.
- Local release smoke tests and npm publication use the same tarball packer; npm publishes the validated tarballs rather than repacking workspace directories.
- Local release installs, documented npm installs, and `pi update --self` use `--ignore-scripts` where supported.
- CI installs with `npm ci --ignore-scripts`, and a scheduled GitHub workflow runs `npm audit --omit=dev` plus `npm audit signatures --omit=dev`.
- Install lock generation has an explicit allowlist for dependency lifecycle scripts; new lifecycle-script deps fail checks until reviewed.

## Share your OSS coding agent sessions

If you use Pi or other coding agents for open source work, please share your sessions.

Public OSS session data helps improve coding agents with real-world tasks, tool use, failures, and fixes instead of toy benchmarks.

For the full explanation, see [this post on X](https://x.com/badlogicgames/status/2037811643774652911).

To publish sessions, use [`badlogic/pi-share-hf`](https://github.com/badlogic/pi-share-hf). Read its README.md for setup instructions. All you need is a Hugging Face account, the Hugging Face CLI, and `pi-share-hf`.

You can also watch [this video](https://x.com/badlogicgames/status/2041151967695634619), where I show how I publish my `pi-mono` sessions.

I regularly publish my own `pi-mono` work sessions here:

- [badlogicgames/pi-mono on Hugging Face](https://huggingface.co/datasets/badlogicgames/pi-mono)

## License

MIT

### Forks and the Google AI Ultra plan sign-in

pi's Google AI Ultra plan sign-in uses a Google OAuth client that Google approved for pi only (`PI_GOOGLE_AI_ULTRA_CLIENT` in [`packages/coding-agent/src/core/client-identity.ts`](packages/coding-agent/src/core/client-identity.ts)). Forks and other apps built on pi's packages must register their own Google OAuth client and replace pi's. `@earendil-works/pi-ai` ships no client; see "OAuth Providers" in [`packages/ai/README.md`](packages/ai/README.md#oauth-providers).

<p align="center">
  <a href="https://pi.dev">pi.dev</a> domain graciously donated by
  <br /><br />
  <a href="https://exe.dev"><img src="packages/coding-agent/docs/images/exy.png" alt="Exy mascot" width="48" /><br />exe.dev</a>
</p>
