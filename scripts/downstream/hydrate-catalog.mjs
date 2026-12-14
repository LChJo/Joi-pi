// Verify the pinned official release catalog before hydrating ignored provider data.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const catalog = new URL("../../docs/downstream/catalog/v1.10.0/models.all.json", import.meta.url);
const lock = JSON.parse(readFileSync(new URL("lock.json", catalog), "utf8"));
// The archived input and lock are file trust boundaries; neither may silently select live data.
const expected = "0b75e70e62e2c7fba16fc49a40b08e3d016115090da3382b30dd4705f3ccfc7c";
assert.equal(lock.package, "@earendil-works/pi-ai@1.10.0");
assert.equal(lock.inputSha256, expected);
assert.equal(createHash("sha256").update(readFileSync(catalog)).digest("hex"), expected);
console.log(`Pinned @earendil-works/pi-ai@1.10.0 catalog SHA-256 verified: ${expected}`);
const result = spawnSync(process.execPath, ["packages/ai/scripts/hydrate-model-catalog.ts", fileURLToPath(catalog)], {
	cwd: root,
	stdio: "inherit",
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
console.log("Pinned catalog hydrated; provider data validated by upstream hydrator.");
