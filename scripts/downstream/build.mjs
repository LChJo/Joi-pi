// Build Joi-pi through the upstream package order and external-import bundle validator.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
// npm supplies its JS entry point on all platforms, avoiding Windows shell quoting.
assert.ok(process.env.npm_execpath, 'Run with npm exec --call="node scripts/downstream/build.mjs"');
const result = spawnSync(process.execPath, [process.env.npm_execpath, "run", "build"], {
	cwd: root,
	stdio: "inherit",
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
assert.ok(existsSync(resolve(root, "packages/coding-agent/dist/bundle/cli.js")));
console.log("Joi-pi: upstream build and validateExternalImports completed");
