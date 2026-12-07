// Validate the fields B-14 consumes from the fixed L3 JSON contract.
import type { CliResult } from "../l3-client/index.ts";

export interface FileRef {
	path: string;
	hash: string;
	bytes: number;
	encoding: "utf8" | "base64";
}
export interface CatalogSkill {
	id: string;
	name: string;
	description: string;
	contentHash: string;
	files: FileRef[];
}
export interface L3Binding {
	projectId: string;
	worktreeId: string;
	modelRevision: string;
	catalogRevision: string;
	mode: "snapshot";
	sourceVersion: { head: null; treeHash: null; status: "unknown" };
	sourceScanRevision: null;
}

export function object(value: unknown): Record<string, unknown> {
	if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid L3 receipt object");
	return value as Record<string, unknown>;
}

export function text(value: unknown): string {
	if (typeof value !== "string" || !value.trim()) throw new Error("Invalid L3 receipt text");
	return value;
}

export function hash(value: unknown): string {
	const result = text(value);
	if (!/^[a-f0-9]{64}$/.test(result)) throw new Error("Invalid L3 hash");
	return result;
}

export function array(value: unknown): unknown[] {
	if (!Array.isArray(value)) throw new Error("Invalid L3 receipt array");
	return value;
}

export function targetMatches(value: unknown, binding: L3Binding): void {
	const target = object(value);
	if (target.projectId !== binding.projectId || target.worktreeId !== binding.worktreeId)
		throw new Error("L3 target mismatch");
}

export function parseL3Binding(value: unknown): L3Binding {
	const b = object(value);
	const source = object(b.sourceVersion);
	// B-11 starts snapshot tasks. Verified-source selection requires an independent proof path.
	if (
		b.mode !== "snapshot" ||
		b.sourceScanRevision !== null ||
		source.head !== null ||
		source.treeHash !== null ||
		source.status !== "unknown"
	)
		throw new Error("Unsupported L3 source binding");
	return {
		projectId: text(b.projectId),
		worktreeId: text(b.worktreeId),
		modelRevision: hash(b.modelRevision),
		catalogRevision: hash(b.catalogRevision),
		mode: "snapshot",
		sourceVersion: { head: null, treeHash: null, status: "unknown" },
		sourceScanRevision: null,
	};
}

export function fileRef(value: unknown): FileRef {
	const f = object(value);
	const p = text(f.path);
	if (
		p.includes("\\") ||
		p.includes(":") ||
		/[\p{Cc}]/u.test(p) ||
		p.split("/").some((part) => !part || part === "." || part === "..")
	)
		throw new Error("Invalid L3 file path");
	if (
		typeof f.bytes !== "number" ||
		!Number.isSafeInteger(f.bytes) ||
		f.bytes < 0 ||
		(f.encoding !== "utf8" && f.encoding !== "base64")
	)
		throw new Error("Invalid L3 file reference");
	return { path: p, hash: hash(f.hash), bytes: f.bytes, encoding: f.encoding };
}

export function parseSkills(value: unknown): CatalogSkill[] {
	const ids = new Set<string>(),
		names = new Set<string>();
	return array(value).map((raw) => {
		const s = object(raw);
		const id = text(s.id),
			name = text(s.name);
		if (
			!/^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*$/.test(id) ||
			ids.has(id) ||
			names.has(name) ||
			s.group !== id.split("/")[0]
		)
			throw new Error("L3 catalog identity conflict");
		ids.add(id);
		names.add(name);
		const files = array(s.files).map(fileRef);
		if (new Set(files.map((f) => f.path)).size !== files.length || !files.some((f) => f.path === "SKILL.md"))
			throw new Error("L3 catalog missing body or conflicting files");
		return { id, name, description: text(s.description), contentHash: hash(s.contentHash), files };
	});
}

export function complete(result: CliResult, kind: string, binding?: L3Binding): Record<string, unknown> {
	if (result.kind !== "response") throw new Error("L3 outcome uncertain; reconcile request before retry");
	if (!result.envelope.ok) throw new Error(`L3 ${result.envelope.error.code}`);
	const data = result.envelope.data;
	if (result.exitCode !== 0 || data.kind !== kind || data.status !== "complete")
		throw new Error(`Incomplete L3 ${kind} receipt`);
	if (binding) targetMatches(result.envelope.target, binding);
	return data;
}

export function sameFiles(a: readonly FileRef[], b: readonly FileRef[]): boolean {
	return (
		a.length === b.length &&
		a.every((f) =>
			b.some((g) => f.path === g.path && f.hash === g.hash && f.bytes === g.bytes && f.encoding === g.encoding),
		)
	);
}
