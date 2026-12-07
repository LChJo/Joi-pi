// Verify the locked seed manifest boundary and bundled resource fingerprints without writing the seed.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parseSeedManifest, verifySeedResource } from "./index.ts";

const moduleDir = fileURLToPath(new URL(".", import.meta.url));
const repoRoot = path.resolve(moduleDir, "../../../../../..");
const seedRoot = path.join(moduleDir, "seed", "skills");
const manifestPath = path.join(moduleDir, "seed", "manifest.json");
const parent = path.join(repoRoot, ".artifacts/b21");
await mkdir(parent, { recursive: true });

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function fixture(t) {
	const root = await mkdtemp(path.join(parent, "manifest-"));
	t.after(() => rm(root, { recursive: true, force: true }));
	return root;
}

function entry(relative, bytes) {
	return { path: relative, bytes: bytes.length, sha256: sha256(bytes) };
}

function miniManifest(files) {
	return {
		schemaVersion: 1,
		source: {
			repository: "https://github.com/LChJo/HarnessL3",
			commit: "a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23",
			package: "harnessl3@0.1.10",
			upstream: { repository: "https://github.com/mattpocock/skills", version: "1.3.2", commit: "4ae2317ddb22b046e26455e4f9c9b3aaaf62212d" },
		},
		license: "MIT",
		groups: 1,
		skillCount: 1,
		skills: [{ id: "quality/demo", group: "quality", name: "demo" }],
		catalogRevision: "0".repeat(64),
		files,
	};
}

test("bundled manifest parses and every bundled file matches its locked fingerprint", async () => {
	const manifest = parseSeedManifest(JSON.parse(await readFile(manifestPath, "utf8")));
	assert.equal(manifest.schemaVersion, 1);
	assert.equal(manifest.source.commit, "a4bc94fa64b6f4170139a86fd2239cf0a8cb2b23");
	assert.equal(manifest.source.package, "harnessl3@0.1.10");
	assert.equal(manifest.license, "MIT");
	assert.equal(manifest.skillCount, 27);
	assert.equal(manifest.groups, 7);
	assert.equal(manifest.skills.length, 27);
	assert.equal(manifest.files.length, 55);
	assert.match(manifest.catalogRevision, /^[a-f0-9]{64}$/);
	assert.ok(manifest.files.some((file) => file.path === "LICENSE"));
	assert.ok(manifest.files.some((file) => file.path === "UPSTREAM.md"));
	assert.ok(manifest.files.some((file) => file.path === "development/pr/CREDITS.md"));
	for (const skill of manifest.skills) assert.ok(manifest.files.some((file) => file.path === `${skill.id}/SKILL.md`), skill.id);
	const check = await verifySeedResource(seedRoot, manifest);
	assert.deepEqual(check, { kind: "verified", files: 55 });
});

test("parse rejects malformed manifests at the file boundary", async () => {
	const good = miniManifest([entry("LICENSE", Buffer.from("MIT")), entry("UPSTREAM.md", Buffer.from("source")), entry("quality/demo/SKILL.md", Buffer.from("body"))]);
	const bad = [
		null,
		[],
		{ ...good, schemaVersion: 2 },
		{ ...good, source: undefined },
		{ ...good, license: "" },
		{ ...good, skillCount: 2 },
		{ ...good, groups: 2 },
		{ ...good, catalogRevision: "xyz" },
		{ ...good, skills: [{ id: "quality/demo", group: "quality", name: "" }] },
		{ ...good, skills: [{ id: "Quality/Demo", group: "Quality", name: "demo" }] },
		{ ...good, files: [] },
		{ ...good, files: good.files.map((file) => ({ ...file, sha256: "short" })) },
		{ ...good, files: good.files.map((file) => ({ ...file, bytes: -1 })) },
		{ ...good, files: [...good.files, entry("../escape.md", Buffer.from("x"))] },
		{ ...good, files: [...good.files, entry("/absolute.md", Buffer.from("x"))] },
		{ ...good, files: [...good.files, entry("quality\\demo.md", Buffer.from("x"))] },
		{ ...good, files: [...good.files, entry("quality/demo/SKILL.md", Buffer.from("duplicate"))] },
		{ ...good, files: [good.files[2], good.files[1], good.files[0]] },
		{ ...good, files: good.files.filter((file) => file.path !== "LICENSE") },
		{ ...good, files: good.files.filter((file) => file.path !== "UPSTREAM.md") },
		{ ...good, files: good.files.filter((file) => file.path !== "quality/demo/SKILL.md") },
	];
	for (const value of bad) assert.throws(() => parseSeedManifest(value), /manifest/i, JSON.stringify(value)?.slice(0, 120));
	assert.deepEqual(parseSeedManifest(good), good);
});

test("parse rejects invalid nested sources and collection shapes with manifest errors", () => {
	const good = miniManifest([entry("LICENSE", Buffer.from("MIT")), entry("UPSTREAM.md", Buffer.from("source")), entry("quality/demo/SKILL.md", Buffer.from("body"))]);
	const cases = [
		[{ ...good, source: null }, "source is required"],
		[{ ...good, source: [] }, "source is required"],
		[{ ...good, source: { ...good.source, commit: 1 } }, "source.commit must be a nonempty string"],
		[{ ...good, source: { ...good.source, upstream: null } }, "source.upstream is required"],
		[{ ...good, source: { ...good.source, upstream: [] } }, "source.upstream is required"],
		[{ ...good, source: { ...good.source, upstream: { ...good.source.upstream, version: false } } }, "source.upstream.version must be a nonempty string"],
		[{ ...good, skills: null }, "skills must list exactly skillCount entries"],
		[{ ...good, skills: { length: 1 } }, "skills must list exactly skillCount entries"],
		[{ ...good, skills: [null] }, "each skill needs a lowercase group/name id and a nonempty display name"],
		[{ ...good, files: "LICENSE" }, "files must be a nonempty array"],
		[{ ...good, files: { length: 3 } }, "files must be a nonempty array"],
		[{ ...good, files: [null] }, "each file needs a safe relative path, a byte count and a SHA-256 hex digest"],
		[{ ...good, files: [{ ...good.files[0], bytes: "3" }] }, "each file needs a safe relative path, a byte count and a SHA-256 hex digest"],
	];
	for (const [value, reason] of cases) {
		assert.throws(() => parseSeedManifest(value), { name: "Error", message: `Invalid seed manifest: ${reason}` });
	}
	assert.deepEqual(parseSeedManifest(good), good);
});

test("verify reports missing, extra, modified and linked files without writing the seed", async (t) => {
	const root = await fixture(t);
	const body = Buffer.from("---\nname: demo\ndescription: Demo method\n---\nBody\n");
	const license = Buffer.from("MIT License\n");
	const upstream = Buffer.from("# Upstream\n");
	await mkdir(path.join(root, "quality/demo"), { recursive: true });
	await writeFile(path.join(root, "quality/demo/SKILL.md"), body);
	await writeFile(path.join(root, "LICENSE"), license);
	await writeFile(path.join(root, "UPSTREAM.md"), upstream);
	const manifest = miniManifest([entry("quality/demo/SKILL.md", body), entry("LICENSE", license), entry("UPSTREAM.md", upstream)].sort((a, b) => (a.path < b.path ? -1 : 1)));
	assert.deepEqual(await verifySeedResource(root, manifest), { kind: "verified", files: 3 });

	await writeFile(path.join(root, "quality/demo/SKILL.md"), Buffer.from("tampered"));
	const modified = await verifySeedResource(root, manifest);
	assert.equal(modified.kind, "corrupt");
	assert.ok(modified.problems.some((problem) => problem.includes("quality/demo/SKILL.md")));
	assert.equal(await readFile(path.join(root, "quality/demo/SKILL.md"), "utf8"), "tampered");

	await writeFile(path.join(root, "quality/demo/SKILL.md"), body);
	await rm(path.join(root, "UPSTREAM.md"));
	await writeFile(path.join(root, "extra.txt"), "extra");
	const missing = await verifySeedResource(root, manifest);
	assert.equal(missing.kind, "corrupt");
	assert.ok(missing.problems.some((problem) => problem.includes("UPSTREAM.md") && /missing/i.test(problem)));
	assert.ok(missing.problems.some((problem) => problem.includes("extra.txt") && /extra/i.test(problem)));

	await writeFile(path.join(root, "UPSTREAM.md"), upstream);
	await rm(path.join(root, "extra.txt"));
	try {
		await symlink(path.join(root, "LICENSE"), path.join(root, "link.md"));
	} catch (error) {
		if (error.code === "EPERM") return t.skip("OS does not grant symlink creation");
		throw error;
	}
	const linked = await verifySeedResource(root, manifest);
	assert.equal(linked.kind, "corrupt");
	assert.ok(linked.problems.some((problem) => /link|symbolic/i.test(problem)));

	const absent = await verifySeedResource(path.join(root, "absent"), manifest);
	assert.equal(absent.kind, "corrupt");
});
