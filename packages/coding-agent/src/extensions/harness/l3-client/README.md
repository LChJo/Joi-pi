# @harnessl3-pi/l3-client

B-11: public CLI JSON adapter for pinned HarnessL3 0.1.10. Like the sibling
`downstream` package, this is a private nested source package, not a new npm
workspace. No dependencies or lockfile changes. The root TypeScript check and
coding-agent unbundled build include `index.ts`. B-12 owns extension integration;
this ticket does not enable new hooks or alter the running Harness.

## Configuration

Import `L3Client` from `./index.ts` in source, or `./index.js` in built output.
Supply absolute `nodeExecutable`, `cliPath`, `cwd`, `dataRoot`, an explicit `env`,
and `timeoutMs` (1..3600000). The executable is probed independently with
`--version` and must be Node 24.12–24.x. It need not be Pi's Node executable.
Do not pass Pi's full environment: use an OS-variable allowlist and dedicated
HOME, platform config, temp, Git config, skills and data paths. Production data
root selection and backup must follow B-08's D1 decision; this adapter never
reads markers, descriptors, SQLite or service credentials. L3's original CLI
controller owns discovery, authentication and exclusive service admission.

Methods: `start(title, requestId?)`, `select(taskId, input, requestId)`,
`read(taskId, input, requestId)`, `close(taskId, requestId?)`,
`handoff(taskId, requestId?)`, `requestStatus(originalRequestId)`,
`validateModel(requestId?)`, `verifySync(input, requestId)`.
Selection, read and sync inputs are JSON objects matching L3's published
selection-input, file-read and sync-proof schemas. The explicit request ID
replaces the input object's request ID so stdin and argv always agree. Schema
validation of operation-specific payloads remains in the authoritative CLI.

## Results and recovery

- `kind: response`: a version-1 envelope matching the sent request ID.
  Preserve `exitCode`, `envelope.ok`, replay flag, data status and item errors
  separately. `ok:true` with `data.status:partial` exits **4**, not 0.
- `kind: uncertain`: process failure, killed CLI, malformed/incompatible envelope,
  mismatched ID or output limit. The original request ID is still available.
- Raw stdout and stderr remain separate; no automatic logging, shell or retry.
  Output is bounded at 32 MiB per stream. Local process wait is the CLI deadline
  plus 2 seconds; killing that process is not cancellation of service work.
- `REQUEST_TIMEOUT` with `outcome:unknown` is a valid error envelope, not proof
  that a write failed. For it or an uncertain result, **first call
  `requestStatus(originalRequestId)` in the same worktree/data root**. A completed
  result contains `data.result.receipt`; use that receipt. A pending/unknown
  result or a failed status query stays unresolved: keep waiting/reconciling,
  never automatically create a new ID and resubmit. Same-ID replay is only an
  explicit caller decision using identical intent. Durable orchestration is B-18.
- Runtime launch/version errors reject the operation promise before CLI dispatch.
  Callers must catch them and put Harness into a waiting/error state.

## Verification (repository root)

```sh
node --test packages/coding-agent/src/extensions/harness/l3-client/client.test.mjs
npm run build:offline
npm run check
```

Tests require the B-04 installed/built fixed copy at
`.artifacts/b04/dist/source` and Node 24.12–24.x. They create isolated roots under
`.artifacts/b11`, initialize real nested Git worktrees, and stop each service.
They retain ignored fixtures for diagnosis; do not publish these directories.
The actual L3 integration covers all eight operations, same-ID replay, partial
reads, stale bindings and a proxy that withholds a committed write response.
Unit-only wire fixtures are explicitly separate from real-service tests.

The ticket additionally requires, in the fixed L3 copy, with isolated HOME,
platform/config/temp/data variables (see `tools/l3/environment.mjs`):

```sh
node --test tests/v1/task-cli.test.mjs tests/v1/request-recovery.test.mjs
```

Windows is the measured baseline; 跨平台待补. No model provider is required by
this CLI ticket. Removing this package disables the client without changing L3
formats or user data; dependent callers must enter waiting state, not delete data.
