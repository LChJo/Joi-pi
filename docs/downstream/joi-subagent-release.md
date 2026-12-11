# Joi built-in subagent extension

Approved by the project owner on 2026-12-10: ship the `subagent` tool as a replaceable built-in extension, and allow the exact upstream example files it replaces to be removed.

- `src/extensions/subagent/` holds the built-in `scout`, `planner`, `reviewer` and `worker` agents and the `subagent` tool. The registry in `src/extensions/index.ts` wires it only into Joi and lets an extension that registers the same tool take over.
- The upstream example `examples/extensions/subagent/` is removed. Its documentation rows leave the example and extension docs, and `examples/tsconfig.json` no longer type-checks the moved tests against the extension view.
- `test/subagent-extension.test.ts` and `test/suite/regressions/8261-subagent-project-trust.test.ts` cover the built-in extension where the example tests covered the example.
- The patch ledger allows only these exact new product and test files, the exact documentation and configuration seams, and the exact removed example files.

Verification: run `npm run check`, `npm run check:patch-ledger` and `node --test scripts/downstream/verify-patch-ledger.test.mjs`. The repository-owned Joi-pi downstream CI verifies the exact patch inventory before install, build and check on each supported platform.
