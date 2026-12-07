# B-33 downstream release identity and self-update policy

Problem: a thin Pi fork that keeps the upstream package name can be overwritten by `pi update`, which
resolves the official release feed and installs `@earendil-works/pi-coding-agent`. The downstream build
needs its own package name, command, install root and channel, and it must fail closed when the install
layout is unknown.

This module is the testable policy layer. It does not publish, download or modify an existing Pi
installation. Integration into the CLI and the release pipeline is a separate, reviewed step (see
`docs/downstream/b33-implementation-report.md`).

## Identity

| Object | Value |
|---|---|
| Package | `@harnessl3-pi/pi-coding-agent` |
| Version | `<upstream>+harness.<revision>`, for example `1.7.0+harness.1` |
| Command | `harness-pi` |
| Managed install root | platform data directory + `harness-pi` |
| Channel | npm dist-tag `harness-latest` on the downstream package |

The version uses build metadata, so semver treats `1.7.0+harness.1` as equal to `1.7.0`; the module
compares the `+harness.N` revision itself. The official package name is rejected anywhere in an update
command.

## Policy

`runDownstreamSelfUpdate` reads the downstream release, then:

1. Refuses a running package that is not a downstream build.
2. Uses only the downstream npm dist-tag; a missing feed disables the update.
3. Disables unknown install methods, compiled Bun binaries, unmanaged package-manager installs, managed
   roots that contain the running package outside their release tree, and Windows yarn/bun installs.
4. Builds an exact-version command (`@harnessl3-pi/pi-coding-agent@<version>`) for npm, pnpm, yarn or bun,
   or the downstream managed updater.
5. Honors an explicit `PI_SELF_UPDATE_COMMAND`/`selfUpdateCommand` only after expanding downstream
   placeholders and rejecting the official package name.

An unknown install method is checked before the channel is read, so it cannot cause network access or a
package-manager command.

## Tests and integration

Run the module tests from the repository root:

```text
node --test packages/coding-agent/src/extensions/harness/b33-release/*.test.mjs
```

Tests use isolated directories under `.artifacts/b33/` and a mock npm executable. They never read local
credentials, contact a registry or modify a real installation.
