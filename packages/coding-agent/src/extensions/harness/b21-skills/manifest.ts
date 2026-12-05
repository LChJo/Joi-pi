// Locked seed manifest: source identity and per-file byte fingerprints for the bundled reviewed skills.
import { createHash } from "node:crypto";
import { lstat, readdir, readFile, realpath } from "node:fs/promises";
import path from "node:path";

export interface SeedFile {
	path: string;
	bytes: number;
	sha256: string;
}
export interface SeedManifest {
	schemaVersion: 1;
	source: {
		repository: string;
		commit: string;
		package: string;
		upstream: { repository: string; version: string; commit: string };
	};
	license: string;
	groups: number;
	skillCount: number;
	skills: { id: string; group: string; name: string }[];
	catalogRevision: string;
	files: SeedFile[];
}
export type ResourceCheck = { kind: "verified"; files: number } | { kind: "corrupt"; problems: string[] };

const namePattern = /^[a-z0-9][a-z0-9-]*$/;
const skillPattern = /^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*$/;
const hex64 = /^[a-f0-9]{64}$/;
const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Validate a manifest read from disk; every field is checked at this file trust boundary. */
export function parseSeedManifest(value: unknown): SeedManifest {
	function fail(reason: string): never {
		throw new Error(`Invalid seed manifest: ${reason}`);
	}
	if (!record(value) || value.schemaVersion !== 1) fail("schemaVersion must be 1");
	const manifest = value;
	if (!record(manifest.source)) fail("source is required");
	const source = manifest.source;
	for (const field of ["repository", "commit", "package"])
		if (!text(source[field])) fail(`source.${field} must be a nonempty string`);
	if (!record(source.upstream)) fail("source.upstream is required");
	for (const field of ["repository", "version", "commit"])
		if (!text(source.upstream[field])) fail(`source.upstream.${field} must be a nonempty string`);
	if (!text(manifest.license)) fail("license must be a nonempty string");
	if (!positive(manifest.groups) || !positive(manifest.skillCount))
		fail("groups and skillCount must be positive integers");
	if (!text(manifest.catalogRevision) || !hex64.test(manifest.catalogRevision))
		fail("catalogRevision must be a SHA-256 hex digest");
	if (!Array.isArray(manifest.skills) || manifest.skills.length !== manifest.skillCount)
		fail("skills must list exactly skillCount entries");
	const skills: unknown[] = manifest.skills;
	const ids = new Set<string>();
	const groups = new Set<string>();
	for (const skill of skills) {
		if (
			!record(skill) ||
			!text(skill.id) ||
			!skillPattern.test(skill.id) ||
			!text(skill.group) ||
			!namePattern.test(skill.group) ||
			!text(skill.name)
		)
			fail("each skill needs a lowercase group/name id and a nonempty display name");
		if (skill.group !== skill.id.split("/")[0]) fail(`skill group does not match id: ${skill.id}`);
		if (ids.has(skill.id)) fail(`duplicate skill id: ${skill.id}`);
		ids.add(skill.id);
		groups.add(skill.group);
	}
	if (groups.size !== manifest.groups) fail("groups does not match the distinct skill groups");
	if (!Array.isArray(manifest.files) || manifest.files.length === 0) fail("files must be a nonempty array");
	const files: unknown[] = manifest.files;
	const paths = new Set<string>();
	let previous = "";
	for (const file of files) {
		if (
			!record(file) ||
			!safePath(file.path) ||
			!Number.isSafeInteger(file.bytes) ||
			(file.bytes as number) < 0 ||
			!text(file.sha256) ||
			!hex64.test(file.sha256)
		)
			fail("each file needs a safe relative path, a byte count and a SHA-256 hex digest");
		if (paths.has(file.path)) fail(`duplicate file path: ${file.path}`);
		if (previous !== "" && compare(previous, file.path) >= 0) fail("files must be sorted by path and unique");
		paths.add(file.path);
		previous = file.path;
	}
	for (const required of ["LICENSE", "UPSTREAM.md"]) if (!paths.has(required)) fail(`files must include ${required}`);
	for (const id of ids) if (!paths.has(`${id}/SKILL.md`)) fail(`missing SKILL.md entry for ${id}`);
	// All version-one fields have been validated at the manifest file boundary.
	return value as unknown as SeedManifest;
}

/** Read-only fingerprint check of a bundled seed directory against its locked manifest. */
export async function verifySeedResource(seedRoot: string, manifest: SeedManifest): Promise<ResourceCheck> {
	const problems: string[] = [];
	const expected = new Map(manifest.files.map((file) => [file.path, file]));
	const seen = new Set<string>();
	let base: string;
	try {
		base = await realpath(path.resolve(seedRoot));
		if (!(await lstat(base)).isDirectory()) problems.push("Seed root is not a directory");
	} catch {
		return { kind: "corrupt", problems: [`Seed root is missing or unreadable: ${seedRoot}`] };
	}
	async function walk(dir: string, prefix: string): Promise<void> {
		for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => compare(a.name, b.name))) {
			const full = path.join(dir, entry.name);
			const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
			if (entry.isSymbolicLink()) {
				problems.push(`Symbolic link is not a bundled seed file: ${relative}`);
				continue;
			}
			if (entry.isDirectory()) await walk(full, relative);
			else if (entry.isFile()) {
				const bytes = await readFile(full);
				seen.add(relative);
				const file = expected.get(relative);
				if (!file) problems.push(`Extra file is not in the locked manifest: ${relative}`);
				else if (file.bytes !== bytes.length || file.sha256 !== createHash("sha256").update(bytes).digest("hex"))
					problems.push(`Byte fingerprint mismatch: ${relative}`);
			} else problems.push(`Unsupported seed file type: ${relative}`);
		}
	}
	if (problems.length === 0) await walk(base, "");
	for (const file of manifest.files) if (!seen.has(file.path)) problems.push(`Missing locked file: ${file.path}`);
	return problems.length === 0 ? { kind: "verified", files: seen.size } : { kind: "corrupt", problems };
}

function record(value: unknown): value is Record<string, unknown> {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}

function text(value: unknown): value is string {
	return typeof value === "string" && value.trim().length > 0;
}

function positive(value: unknown): value is number {
	return Number.isSafeInteger(value) && (value as number) > 0;
}

function safePath(value: unknown): value is string {
	return (
		typeof value === "string" &&
		value.length > 0 &&
		!value.startsWith("/") &&
		!value.includes("\\") &&
		!value.includes(":") &&
		!value.includes("//") &&
		!/[\u0000-\u001f]/.test(value) &&
		!value.split("/").some((part) => part === "." || part === ".." || part === "")
	);
}
