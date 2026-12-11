# Joi shell watchdog

Approved by the project owner on 2026-12-12: stop a shell call that was not given a timeout and stopped producing output, so a blocked command cannot hold the whole run, and allow the exact agent, extension API, Joi and test seams it touches.

- `packages/agent` gives each top-level tool call its own abort signal (`AgentLoopConfig.registerToolCallAbort`, `Agent.abortToolCall`). The run's own abort still reaches every call; a call another tool made keeps the run's signal.
- `packages/coding-agent` exposes `ctx.abortToolCall(toolCallId)` on the extension context.
- `src/joi/tool-watchdog.ts` stops a `bash` or `powershell` call without an explicit timeout once it has run 90 seconds and then printed nothing new for 30 seconds. Only that call ends, the run continues, and its tool result says why it stopped and how to run it again.
- The Joi default system prompt asks for an explicit timeout on shell commands that can run long.
- The patch ledger allows only these exact seams.

Verification: `npm run check`, `npm run check:patch-ledger`, `node --test scripts/downstream/verify-patch-ledger.test.mjs`, `test/joi/tool-watchdog.test.ts`, `test/extensions-runner.test.ts`, `test/system-prompt.test.ts` and the `packages/agent` loop tests. No interactive terminal run has exercised the watchdog end to end.
