// Verify the pinned official release catalog before hydrating ignored provider data.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const catalog = new URL("../../docs/downstream/b02-path-a/catalog/models.all.json", import.meta.url);
const lock = JSON.parse(readFileSync(new URL("lock.json", catalog), "utf8"));
// The archived input and lock are file trust boundaries; neither may silently select live data.
const expected = "85500ddb11453851d2a5ca425944ef3113d4365dad6fe6c58e428e051f3b0a21";
assert.equal(lock.package, "@earendil-works/pi-ai@1.7.0");
assert.equal(lock.inputSha256, expected);
assert.equal(createHash("sha256").update(readFileSync(catalog)).digest("hex"), expected);
console.log(`Pinned @earendil-works/pi-ai@1.7.0 catalog SHA-256 verified: ${expected}`);
const result = spawnSync(process.execPath, ["packages/ai/scripts/hydrate-model-catalog.ts", fileURLToPath(catalog)], {
	cwd: root,
	stdio: "inherit",
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
console.log("Pinned catalog hydrated; provider data validated by upstream hydrator.");
