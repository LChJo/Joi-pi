# Joi task workflow release

Approved by the project owner on 2026-12-08: release the Joi task workflow, the enabled-by-default 75% context compaction threshold, and the Harness-specific receipt and terminal presentation improvements, including the dependent Harness runtime changes. Leave the local `AGENTS.md` edit and `.harness/` project model uncommitted.

- `task-workflow.ts` uses Pi's extension API for plan approval, branch-local todos and conversation checkpoints; no new dependencies and no Git working-tree restoration.
- The existing built-in extension registry wires it only into Joi. The settings-manager seam changes the default reserve for Joi models with a known context window; explicit settings and Pi's defaults remain valid.
- The existing Joi Harness workflow and runtime handle receipt compaction, request reconciliation and presentation, without editing the HarnessL3 CLI or other tool renderers.
- The Joi default system prompt adds brief progress update rules in `core/system-prompt.ts`, covered by `test/system-prompt.test.ts`; the Pi prompt stays unchanged.
- The release includes the focused tests, settings and compaction documentation, and changelog. The patch ledger allows only the specific new product and test files plus the exact settings/documentation seams.

Verification: run `npm run check` and the focused `test/suite/joi-agent.test.ts`, `test/suite/joi-task-workflow.test.ts`, `test/joi/harness-render.test.ts`, and `test/settings-manager-compaction.test.ts` tests. The repository-owned Joi release workflow verifies the exact patch inventory and builds and smoke-tests the native package on each supported platform.
