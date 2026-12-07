// Run the pinned L3 skills formal test copy against the fixed source with B-04 isolation.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { initialize, isolatedEnvironment, layout } from "../../tools/l3/environment.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const paths = layout(path.join(root, ".artifacts/b21/formal"));
paths.source = path.join(root, ".artifacts/b04/dist/source");
await initialize(paths);
const result = spawnSync(process.execPath, ["--test", "tests/v1/skills.test.mjs"], {
	cwd: paths.source,
	env: isolatedEnvironment(paths),
	encoding: "utf8",
	maxBuffer: 64 * 1024 * 1024,
	windowsHide: true,
});
process.stdout.write(result.stdout ?? "");
process.stderr.write(result.stderr ?? "");
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
