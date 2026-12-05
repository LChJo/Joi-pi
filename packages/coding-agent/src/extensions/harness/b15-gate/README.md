# Downstream execution gate and finite continuation budget

This is the B-15 local increment for the downstream Harness, not a wired product gate. It reuses the real B-12 `BindingMachine`/`Binding` seam and the real B-13 `AskUserResult` shape; it does not implement B-14 body injection and does not claim a complete M2 loop.

`registerExecutionGate(pi, machine, limit?)` returns an `ExecutionGate` and registers `input`, `tool_call`, `turn_end`, `agent_before_settle` and `agent_settled` handlers. Nothing runs at import or registration. The shared assembly (`downstream/index.ts`) is unchanged; an unapplied wiring proposal lives in `.artifacts/b15-candidate/index.patch`.

## Decisions

- Default deny. Every tool except `harness_ask_user` needs a present binding, a `read`/`executing` phase, a non-empty frozen selection archive (`batchId` and `archiveHash`) and an explicit authorization covering that binding. Asking is always admitted and never grants execution.
- Authorization comes only from `grantFromAnswer`: an `answered` confirm with `answer === true`, bound to the current binding's `taskId`/`worktreeId`/`requestId`. Select/input answers, every `waiting` reason (cancel, timeout, abort, no UI, invalid question, UI error) and malformed persisted grants never authorize. `parseGrant` validates the persisted trust boundary; `grantCovers` compares identity fields one by one.
- Finite budget. `ContinuationBudget` defaults to 3 granted continuations per run and rejects any configuration outside the integer range 0..3 (the B-05 measured clean-stop limit). `turn_end` and `agent_before_settle` share one counter; an exhausted budget overrides `continue:true` to `false`. Aborted/error outcomes, missing runnable context, pending user input, cancelled authorization and `waiting`/`failed`/`paused` phases also force `false`. Overriding keeps the boundary entries as the audit trail.
- Reentry. `ReentryGuard` swallows extension resubmission of any prompt admitted inside the current window (preflight plus run), and clears the window on settlement. Interactive and rpc input always passes, so a residual window can never block a real user.
- Cancellation. `gate.cancel(reason)` withdraws authorization; an aborted `agent_settled` cancels automatically. `gate.reset()` forgets authorization and counters without touching the binding machine.

## Boundaries

The module grants no new execution permission, registers no tool, performs no file, command or network action itself, and never auto-approves a user request. Because B-14 is not implemented, real bindings carry `batchId`/`archiveHash` as null and the gate therefore denies controlled execution in the live tree; that is the intended fail-closed state, not a defect. Formal assembly, full `test:harness` and the M2 joint run remain pending.

## Verify without network access

From the repository root, run the four `*.test.mjs` files in this directory with `node --test`. Tests use synthetic bindings, answers, boundary states and harmless local marker files under the OS temp directory; no host, L3 service, provider or network is touched. `scripts/downstream/b15-verify.mjs verify <new numeric attempt>` records test, Biome and targeted TypeScript evidence after its `start` phase; `finish` compares protected fingerprints and forms the unapplied candidate.

No new runtime dependencies: Node built-ins and the existing downstream source packages only. Private nested source package, not an extra workspace or install target. To disable, omit registration; no persistent data requires rollback.
