// Copy the reviewed fixed L3 skills into the b21 seed resource and lock a per-file byte manifest.
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile, lstat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const args = process.argv.slice(2);
const sourceFlag = args.indexOf("--source");
const source = path.resolve(root, sourceFlag >= 0 ? args[sourceFlag + 1] : ".artifacts/b04/dist/source/skills");
const moduleDir = path.join(root, "packages/coding-agent/src/extensions/harness/b21-skills");
const seedDir = path.join(moduleDir, "seed", "skills");
const manifestFile = path.join(moduleDir, "seed", "manifest.json");
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const namePattern = /^[a-z0-9][a-z0-9-]*$/;

// Provenance gate: every copied byte must match the B-04 fixed-copy fingerprint list.
const b04 = JSON.parse(await readFile(path.join(root, "docs/downstream/b04-evidence/source-manifest.json"), "utf8"));
const locked = new Map(b04.files.filter((entry) => entry.file.startsWith("skills/")).map((entry) => [entry.file.slice("skills/".length), entry.sha256]));

const files = [];
async function walk(dir, prefix = "") {
	for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => compare(a.name, b.name))) {
		const full = path.join(dir, entry.name);
		const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
		if (entry.isSymbolicLink()) throw new Error(`Seed source contains a symbolic link: ${relative}`);
		if (entry.isDirectory()) await walk(full, relative);
		else if (entry.isFile()) {
			const bytes = await readFile(full);
			const hash = sha256(bytes);
			const expected = locked.get(relative);
			if (!expected) throw new Error(`Seed source file is not in the B-04 locked list: ${relative}`);
			if (hash !== expected) throw new Error(`Seed source byte drift against B-04: ${relative}`);
			files.push({ path: relative, bytes: bytes.length, sha256: hash });
		} else throw new Error(`Unsupported seed source file type: ${relative}`);
	}
}
await walk(source);
files.sort((a, b) => compare(a.path, b.path));
if (files.length !== locked.size) throw new Error(`Seed source has ${files.length} files; B-04 locks ${locked.size}`);

const skills = [];
for (const file of files) {
	const match = file.path.match(/^([a-z0-9][a-z0-9-]*)\/([a-z0-9][a-z0-9-]*)\/SKILL\.md$/);
	if (!match) continue;
	const [, group, folder] = match;
	const text = (await readFile(path.join(source, file.path), "utf8")).replace(/^\uFEFF/, "");
	const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
	if (!frontmatter) throw new Error(`Missing YAML frontmatter: ${file.path}`);
	const name = frontmatter[1].match(/^name:[ \t]*(.+?)[ \t]*$/m);
	if (!name || !name[1].trim()) throw new Error(`Missing frontmatter name: ${file.path}`);
	skills.push({ id: `${group}/${folder}`, group, name: name[1].trim() });
}
skills.sort((a, b) => compare(a.id, b.id));
const groups = new Set(skills.map((skill) => skill.group)).size;
if (skills.length !== 27 || groups !== 7) throw new Error(`Reviewed library shape drifted: ${skills.length} skills / ${groups} groups; expected 27 / 7`);
for (const required of ["LICENSE", "UPSTREAM.md", "README.md", "FILE-REFERENCES.md"]) {
	if (!files.some((file) => file.path === required)) throw new Error(`Seed source is missing ${required}`);
}
// The bundled skills subtree carries its own MIT license, distinct from the Apache-2.0 L3 container package.
const licenseText = await readFile(path.join(source, "LICENSE"), "utf8");
if (!licenseText.startsWith("MIT License")) throw new Error("Bundled skills LICENSE is not the reviewed MIT text");

// L3 catalog revision: sha256 of canonical JSON {schemaVersion, kind, content} with sorted keys.
const catalogEntries = [];
for (const skill of skills) {
	for (const file of files.filter((item) => item.path.startsWith(`${skill.id}/`))) {
		catalogEntries.push({ hash: file.sha256, path: `${skill.id}/${file.path.slice(skill.id.length + 1)}` });
	}
}
catalogEntries.sort((a, b) => compare(a.path, b.path));
const catalogRevision = sha256(JSON.stringify({ content: catalogEntries, kind: "skill-catalog", schemaVersion: 1 }));

await rm(seedDir, { recursive: true, force: true });
async function copy(dir, destination, prefix = "") {
	await mkdir(destination, { recursive: true });
	for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => compare(a.name, b.name))) {
		const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
		const output = path.join(destination, entry.name);
		if (entry.isDirectory()) await copy(path.join(dir, entry.name), output, relative);
		else await writeFile(output, await readFile(path.join(dir, entry.name)), { flag: "wx" });
	}
}
await copy(source, seedDir);

const manifest = {
	schemaVersion: 1,
	source: {
		repository: b04.source,
		commit: b04.commit,
		package: `harnessl3@${b04.version}`,
		upstream: {
			repository: "https://github.com/mattpocock/skills",
			version: "1.3.2",
			commit: "4ae2317ddb22b046e26455e4f9c9b3aaaf62212d",
		},
	},
	license: "MIT",
	groups,
	skillCount: skills.length,
	skills,
	catalogRevision,
	files,
};
await mkdir(path.dirname(manifestFile), { recursive: true });
await writeFile(manifestFile, `${JSON.stringify(manifest, null, "\t")}\n`);
const copied = await lstat(seedDir);
if (!copied.isDirectory()) throw new Error("Seed copy failed");
console.log(`source ${source}`);
console.log(`files ${files.length} skills ${skills.length} groups ${groups}`);
console.log(`catalogRevision ${catalogRevision}`);
console.log(`manifest ${manifestFile}`);
