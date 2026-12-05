import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { checkedDirectory, childPath, decodeUtf8, listFiles, readBytes, writeNew } from "./paths.mjs";

export const MAX_BACKUP = 1024 * 1024;
const ROOT_NAME = "joi-pi-local-data";
const MARKER = "identity.json";
const marker = { application: "joi-pi-local", schema: 1, kind: "data-root" };
const notebookPattern = /^notebook-([a-z0-9][a-z0-9-]{0,39})\.json$/;

export function sha256(bytes) {
	return createHash("sha256").update(bytes).digest("hex");
}

function exactKeys(value, keys) {
	return value !== null && typeof value === "object" && !Array.isArray(value) &&
		Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

export function dataLocation(parent) {
	return join(checkedDirectory(parent), ROOT_NAME);
}

export function initialize(parent) {
	const root = dataLocation(parent);
	mkdirSync(root, { mode: 0o700 });
	writeNew(root, MARKER, JSON.stringify(marker) + "\n");
	return root;
}

function store(parent) {
	const root = checkedDirectory(dataLocation(parent));
	const actual = JSON.parse(decodeUtf8(readBytes(childPath(root, MARKER), 4096).bytes));
	if (!exactKeys(actual, Object.keys(marker)) || Object.entries(marker).some(([key, value]) => actual[key] !== value)) {
		throw new Error("Unknown application data directory identity");
	}
	return root;
}

export function notebookName(id) {
	if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(id)) throw new Error("Use 1-40 lowercase letters, digits or hyphens; start with a letter or digit");
	return `notebook-${id}.json`;
}

export function listNotebooks(parent) {
	return listFiles(store(parent), (name) => notebookPattern.test(name));
}

function validateNote(note) {
	if (!exactKeys(note, ["title", "body"]) || typeof note.title !== "string" || typeof note.body !== "string" ||
		!note.title.trim() || Buffer.byteLength(note.title) > 512 || Buffer.byteLength(note.body) > 32768 ||
		!note.title.isWellFormed() || !note.body.isWellFormed()) {
		throw new Error("Invalid note: title must be nonempty (512 bytes max), body at most 32768 bytes");
	}
	return { title: note.title, body: note.body };
}

// The digest covers the UTF-8 JSON encoding of the notes array with title/body in fixed order.
// It detects accidental corruption; it is not a signature or proof of authorship.
export function makeNotebook(notes) {
	if (!Array.isArray(notes) || notes.length < 1 || notes.length > 100) throw new Error("Expected 1-100 notes");
	const normalized = notes.map(validateNote);
	const envelope = { schema: 1, notes: normalized, sha256: sha256(JSON.stringify(normalized)) };
	if (Buffer.byteLength(JSON.stringify(envelope) + "\n") > MAX_BACKUP) throw new Error("Notebook exceeds 1 MiB");
	return envelope;
}

export function parseNotebook(bytes) {
	if (bytes.length > MAX_BACKUP) throw new Error("Notebook exceeds 1 MiB");
	const value = JSON.parse(decodeUtf8(bytes));
	if (!exactKeys(value, ["schema", "notes", "sha256"]) || value.schema !== 1 || typeof value.sha256 !== "string" ||
		!/^[a-f0-9]{64}$/.test(value.sha256)) throw new Error("Unknown notebook schema");
	const checked = makeNotebook(value.notes);
	if (checked.sha256 !== value.sha256) throw new Error("Notebook integrity mismatch");
	return checked;
}

export function readNotebook(parent, name) {
	if (!notebookPattern.test(name)) throw new Error("Invalid notebook name");
	const { bytes } = readBytes(childPath(store(parent), name), MAX_BACKUP);
	return parseNotebook(bytes);
}

export function readImport(path) {
	return parseNotebook(readBytes(path, MAX_BACKUP).bytes);
}

export function saveNotebook(parent, id, notebook) {
	const name = notebookName(id);
	const bytes = Buffer.from(JSON.stringify(notebook) + "\n");
	parseNotebook(bytes);
	return writeNew(store(parent), name, bytes);
}

export function exportNotebook(parent, id, notebook) {
	notebookName(id);
	const bytes = Buffer.from(JSON.stringify(notebook) + "\n");
	parseNotebook(bytes);
	return writeNew(store(parent), `backup-${id}.json`, bytes);
}
