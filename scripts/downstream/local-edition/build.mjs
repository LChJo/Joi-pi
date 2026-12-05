import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build, version } from "esbuild";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const source = "scripts/downstream/local-edition";
const artifacts = join(root, ".artifacts/layer-34-joi");
const stage = join(artifacts, "stage");
const baseline = "fb0fe823539f6d04850f6e34748c01f01f212e1f";
const inputs = [
	`${source}/cli.mjs`, `${source}/library.mjs`, `${source}/notebooks.mjs`, `${source}/paths.mjs`, `${source}/package.json`,
	"packages/tui/src/components/text.ts", "packages/tui/src/utils.ts",
	"node_modules/get-east-asian-width/index.js", "node_modules/get-east-asian-width/lookup.js",
	"node_modules/get-east-asian-width/lookup-data.js", "node_modules/get-east-asian-width/utilities.js",
];
const externals = ["node:crypto", "node:fs", "node:path", "node:readline", "node:url"];
const anchored = ["packages/tui/src/components/text.ts", "packages/tui/src/utils.ts", "packages/tui/package.json", "LICENSE"];

function fingerprint(bytes) {
	return { bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") };
}

assert.equal(version, "0.28.2");
assert.equal(JSON.parse(readFileSync(join(root, "node_modules/get-east-asian-width/package.json"), "utf8")).version, "1.6.0");
assert.equal(execFileSync("git", ["rev-parse", "baseline/v1.7.0"], { cwd: root, encoding: "utf8" }).trim(), baseline);
for (const path of anchored) {
	assert.deepEqual(readFileSync(join(root, path)), execFileSync("git", ["show", `${baseline}:${path}`], { cwd: root }));
}

const result = await build({
	absWorkingDir: root,
	entryPoints: [`${source}/cli.mjs`],
	outfile: join(stage, "dist/cli.mjs"),
	bundle: true,
	platform: "node",
	format: "esm",
	target: "node24",
	legalComments: "inline",
	metafile: true,
	write: false,
	logLevel: "info",
});
assert.equal(result.warnings.length, 0);
assert.deepEqual(Object.keys(result.metafile.inputs).sort(), [...inputs].sort());
const outputs = Object.values(result.metafile.outputs);
assert.equal(outputs.length, 1);
assert.deepEqual([...new Set(outputs[0].imports.map((item) => {
	assert.equal(item.external, true);
	return item.path;
}))].sort(), externals);
assert.equal(result.outputFiles.length, 1);

mkdirSync(artifacts, { recursive: true });
mkdirSync(stage);
mkdirSync(join(stage, "dist"));
const bundle = result.outputFiles[0].contents;
assert.equal(resolve(result.outputFiles[0].path), join(stage, "dist/cli.mjs"));
writeFileSync(join(stage, "dist/cli.mjs"), bundle, { flag: "wx" });
for (const file of ["package.json", "README.md"]) copyFileSync(join(root, source, file), join(stage, file));
copyFileSync(join(root, "LICENSE"), join(stage, "LICENSE"));
const thirdParty = readFileSync(join(root, "node_modules/get-east-asian-width/license"));
writeFileSync(join(stage, "THIRD-PARTY-LICENSES.txt"), Buffer.concat([Buffer.from("get-east-asian-width 1.6.0\n\n"), thirdParty]));
const provenance = {
	application: "joi", package: "@joi-pi/joi", version: "1.7.0-local.2", upstream: "Pi v1.7.0", baseline,
	builder: { name: "esbuild", version },
	inputs: Object.fromEntries(inputs.map((path) => [path, fingerprint(readFileSync(join(root, path)))])),
	baselineAnchors: Object.fromEntries(anchored.map((path) => [path, fingerprint(readFileSync(join(root, path)))])),
	licenseInputs: { "node_modules/get-east-asian-width/license": fingerprint(thirdParty) },
	externals, bundle: fingerprint(bundle),
};
writeFileSync(join(stage, "UPSTREAM.json"), JSON.stringify(provenance, null, 2) + "\n");
writeFileSync(join(artifacts, "build-meta.json"), JSON.stringify(result.metafile, null, 2) + "\n", { flag: "wx" });
console.log(JSON.stringify(provenance, null, 2));
console.log("Built one bundle; exact input closure and baseline byte anchors verified.");
