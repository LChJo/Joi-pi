// Read-only installation health: compare a skills root against the locked builtin manifest without writing it.
import { createHash } from "node:crypto";
import type { Stats } from "node:fs";
import { lstat, readdir, readFile, realpath } from "node:fs/promises";
import path from "node:path";
import type { SeedManifest } from "./manifest.ts";

export type SkillsHealth = { root: string } & (
	| { kind: "absent" }
	| { kind: "invalid"; reason: string }
	| { kind: "empty" }
	| {
			kind: "present";
			matched: number;
			modified: string[];
			missing: string[];
			extra: string[];
			license: boolean;
			upstream: boolean;
	  }
);

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Report builtin coverage of an installed root; user edits and additions are listed, never repaired. */
export async function checkSkillsHealth(targetRoot: string, manifest: SeedManifest): Promise<SkillsHealth> {
	const root = path.resolve(targetRoot);
	let stat: Stats;
	try {
		stat = await lstat(root);
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === "ENOENT") return { root, kind: "absent" };
		throw error;
	}
	// A seeded root is a junction/symlink to the published entity; resolve it before judging the directory.
	let actual = root;
	if (stat.isSymbolicLink()) {
		try {
			actual = await realpath(root);
			stat = await lstat(actual);
		} catch {
			return { root, kind: "invalid", reason: "The skills root link cannot be resolved" };
		}
	}
	if (!stat.isDirectory()) return { root, kind: "invalid", reason: "The skills root must be a directory" };
	if ((await readdir(actual)).length === 0) return { root, kind: "empty" };
	const found = new Map<string, { bytes: number; sha256: string }>();
	let problem: string | undefined;
	async function walk(dir: string, prefix: string): Promise<void> {
		for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => compare(a.name, b.name))) {
			const full = path.join(dir, entry.name);
			const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
			if (entry.isSymbolicLink()) problem ??= `Symbolic link inside the skills root: ${relative}`;
			else if (entry.isDirectory()) await walk(full, relative);
			else if (entry.isFile()) {
				const bytes = await readFile(full);
				found.set(relative, { bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") });
			} else problem ??= `Unsupported file type inside the skills root: ${relative}`;
		}
	}
	await walk(actual, "");
	if (problem) return { root, kind: "invalid", reason: problem };
	let matched = 0;
	const modified: string[] = [];
	const missing: string[] = [];
	const locked = new Set(manifest.files.map((file) => file.path));
	for (const file of manifest.files) {
		const current = found.get(file.path);
		if (!current) missing.push(file.path);
		else if (current.bytes === file.bytes && current.sha256 === file.sha256) matched += 1;
		else modified.push(file.path);
	}
	const extra = [...found.keys()].filter((file) => !locked.has(file)).sort(compare);
	return {
		root,
		kind: "present",
		matched,
		modified,
		missing,
		extra,
		license: found.has("LICENSE"),
		upstream: found.has("UPSTREAM.md"),
	};
}

/** A healthy installation keeps every builtin file, the license and the provenance record; user edits are allowed. */
export function healthyInstallation(health: SkillsHealth): boolean {
	return health.kind === "present" && health.missing.length === 0 && health.license && health.upstream;
}
