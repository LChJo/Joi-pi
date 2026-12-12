# Joi Harness model and AGENTS boundary

The 2026-12-12 request for a reusable two-repository update skill adds exactly [joi-harness-update](../../.agents/skills/joi-harness-update/SKILL.md) as a project document (type A). The HarnessL3 Boundary in `AGENTS.md` points to this workflow for updating both runtime skill copies, the standalone CLI and the embedded engine from the same archive. Other skill paths remain outside this addition. The workflow carries no standing permission to install, commit or push.

The 2026-12-12 owner instruction supersedes the original CLI read-only rule below. Engine work belongs in the independent HarnessL3 repository. The [sync procedure](joi-release.md#同步-harnessl3) builds its clean commit and tracks the verified package in Joi. Installed copies remain read-only. The scope of Joi tool rendering remains unchanged.

Approved by the project owner on 2026-12-08: version the local `AGENTS.md` HarnessL3 Boundary section and the `.harness/` project model that the earlier task-workflow release record left uncommitted. This approval supersedes the "leave the local `AGENTS.md` edit and `.harness/` project model uncommitted" note in `joi-task-workflow-release.md` for exactly the paths below; it does not reopen any other upstream-owned file.

The independent patch-ledger gate is extended to classify only these exact paths, and each ledger entry must reference this record:

- `AGENTS.md` (type M): the HarnessL3 Boundary section only — the HarnessL3 CLI is read-only reference, Joi-side Harness behavior lives in `packages/coding-agent/src/joi/harness-workflow.ts` and `harness-runtime.ts`, and Harness output reduction applies only to the Harness tools.
- `.harness/project.json` (type A): the HarnessL3 project registration for this worktree.
- `.harness/aliases.json` (type A): the HarnessL3 alias table.
- `.harness/evidence.json` (type A): the HarnessL3 evidence bindings for the modeled Joi seams.
- `.harness/model/main.c4` (type A): the LikeC4 project model of the native HarnessL3 integration and Joi transcript presentation.

No source behavior changes are authorized by this record; the product code changes ship under their own existing authorizations. The `.harness/` bytes are the project model maintained by the Harness workflow, not a new product seam.

Verification: run `npm run check:patch-ledger -- --explain` (exact bidirectional inventory and independent path policy) and `node --test scripts/downstream/verify-patch-ledger.test.mjs` (real baseline clone negative cases). The repository-owned Joi downstream CI and release workflows re-run the same gate on each supported platform.
