import assert from "node:assert/strict";
import { existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import manifest from "./package.json" with { type: "json" };
import { DOCUMENT_LIMIT, documentNames, plainText, readDocument, releaseNames, verifyRelease } from "./library.mjs";
import { MAX_BACKUP, dataLocation, exportNotebook, initialize, listNotebooks, makeNotebook, notebookName, parseNotebook, readImport, readNotebook, saveNotebook, sha256 } from "./notebooks.mjs";
import { checkedDirectory, childPath, readBytes, writeNew } from "./paths.mjs";

const artifacts = fileURLToPath(new URL("../../../.artifacts/layer-34-joi/identity-work/", import.meta.url));
mkdirSync(artifacts, { recursive: true });

function fixture(t) {
	const directory = mkdtempSync(join(artifacts, "unit-"));
	t.diagnostic(`Fixture retained: ${directory}`);
	return directory;
}

const note = { title: "Garden", body: "Plant notes\n春天" };
const envelope = () => makeNotebook([note]);
const encode = (value) => Buffer.from(JSON.stringify(value) + "\n");

test("joi package has one command, exact pack files and no dependencies or lifecycle scripts", () => {
	assert.equal(manifest.name, "@joi-pi/joi");
	assert.equal(manifest.version, "1.7.0-local.2");
	assert.equal(manifest.private, true);
	assert.deepEqual(manifest.bin, { joi: "dist/cli.mjs" });
	assert.deepEqual(manifest.files, ["dist/cli.mjs", "README.md", "LICENSE", "THIRD-PARTY-LICENSES.txt", "UPSTREAM.json"]);
	assert.deepEqual(Object.keys(manifest).sort(), ["bin", "description", "engines", "files", "license", "name", "private", "type", "version"]);
});

test("document list is shallow and excludes hidden, unrelated and linked files", (t) => {
	const directory = fixture(t);
	writeFileSync(join(directory, "a.md"), "# Garden");
	writeFileSync(join(directory, "b.TXT"), "Text");
	writeFileSync(join(directory, ".hidden.txt"), "Hidden sample");
	writeFileSync(join(directory, "c.json"), "{}");
	mkdirSync(join(directory, "nested"));
	writeFileSync(join(directory, "nested", "other.txt"), "Other");
	writeFileSync(join(directory, "target.data"), "Link sample");
	linkSync(join(directory, "target.data"), join(directory, "linked.txt"));
	assert.deepEqual(documentNames(directory), ["a.md", "b.TXT"]);
	assert.throws(() => readDocument(directory, "linked.txt"), /linked/);
	assert.throws(() => readDocument(directory, ".hidden.txt"), /Invalid file name/);
	assert.throws(() => readDocument(directory, "c.json"), /Markdown or text/);
});

test("document digest covers original UTF-8 bytes; display is inert text", (t) => {
	const directory = fixture(t);
	const text = "# 春天\r\nGarden\x1b[31m\x07\u009b\u202e\tEnd";
	const data = Buffer.from(text);
	const path = join(directory, "notes.md");
	writeFileSync(path, data);
	const result = readDocument(directory, "notes.md");
	assert.equal(result.bytes, data.length);
	assert.equal(result.sha256, sha256(data));
	assert.equal(result.lines, 2);
	assert.match(result.summary, /春天 Garden/);
	assert.match(result.text, /^# 春天\nGarden/);
	assert.equal(/[\x00-\x09\x0b-\x1f\x7f-\x9f\p{Cf}]/u.test(result.text), false);
	assert.deepEqual(readFileSync(path), data);
	assert.equal(plainText("a\r\nb\rc\td"), "a\nb\nc   d");
});

test("invalid UTF-8 and oversized text rejected without mutation", (t) => {
	const directory = fixture(t);
	writeFileSync(join(directory, "bad.txt"), Buffer.from([0xff]));
	writeFileSync(join(directory, "big.md"), Buffer.alloc(DOCUMENT_LIMIT + 1, 97));
	assert.throws(() => readDocument(directory, "bad.txt"), { code: "ERR_ENCODING_INVALID_ENCODED_DATA" });
	assert.throws(() => readDocument(directory, "big.md"), /exceeds/);
});

test("reject nonlocal, traversal, alternate stream, reserved and malformed names", (t) => {
	const directory = fixture(t);
	assert.throws(() => checkedDirectory("."), /absolute/);
	assert.throws(() => checkedDirectory(`${directory}/../${directory.split(/[\\/]/).at(-1)}`), /Invalid path/);
	assert.throws(() => checkedDirectory("\\\\server\\share"), /absolute/);
	for (const name of ["../sample.txt", "x:y.txt", "aux.txt", "file. ", "a/b.txt", "a\\b.txt", ".hidden", "x\u202e.txt"]) {
		assert.throws(() => childPath(directory, name), /Invalid file name/);
	}
});

test("directory links and their descendants rejected", (t) => {
	const directory = fixture(t);
	const target = join(directory, "target");
	mkdirSync(target);
	writeFileSync(join(target, "a.txt"), "sample");
	const alias = join(directory, "alias");
	symlinkSync(target, alias, process.platform === "win32" ? "junction" : "dir");
	assert.throws(() => checkedDirectory(alias), /linked/);
	assert.throws(() => readBytes(join(alias, "a.txt"), 100), /linked/);
	assert.throws(() => writeNew(alias, "new.txt", "new"), /linked/);
	assert.equal(existsSync(join(target, "new.txt")), false);
});

test("exclusive creation never overwrites existing bytes", (t) => {
	const directory = fixture(t);
	const path = writeNew(directory, "one.txt", "first");
	assert.throws(() => writeNew(directory, "one.txt", "second"), { code: "EEXIST" });
	assert.equal(readFileSync(path, "utf8"), "first");
});

test("data root initialization is explicit, exclusive and marker checked", (t) => {
	const parent = fixture(t);
	assert.equal(existsSync(dataLocation(parent)), false);
	assert.throws(() => listNotebooks(parent), { code: "ENOENT" });
	const root = initialize(parent);
	assert.deepEqual(listNotebooks(parent), []);
	const marker = readFileSync(join(root, "identity.json"));
	assert.throws(() => initialize(parent), { code: "EEXIST" });
	assert.deepEqual(readFileSync(join(root, "identity.json")), marker);
	writeFileSync(join(root, "identity.json"), '{"schema":2}');
	assert.throws(() => saveNotebook(parent, "note", envelope()), /Unknown application/);
	assert.equal(existsSync(join(root, "notebook-note.json")), false);
});

test("existing unrelated root is not adopted", (t) => {
	const parent = fixture(t);
	const root = dataLocation(parent);
	mkdirSync(root);
	writeFileSync(join(root, "ordinary.txt"), "keep");
	assert.throws(() => initialize(parent), { code: "EEXIST" });
	assert.throws(() => saveNotebook(parent, "note", envelope()), { code: "ENOENT" });
	assert.equal(readFileSync(join(root, "ordinary.txt"), "utf8"), "keep");
});

test("notebook schema validates fields, lengths, and Unicode", () => {
	assert.deepEqual(parseNotebook(encode(envelope())), envelope());
	for (const invalid of [[], [null], [{ ...note, extra: 1 }], [{ title: "", body: "body" }],
		[{ title: "大".repeat(172), body: "body" }], [{ title: "title", body: "x".repeat(32769) }],
		[{ title: "title", body: "\ud800" }], Array(101).fill(note)]) {
		assert.throws(() => makeNotebook(invalid));
	}
	assert.throws(() => makeNotebook(Array(33).fill({ title: "title", body: "x".repeat(32768) })), /exceeds/);
	assert.throws(() => parseNotebook(Buffer.alloc(MAX_BACKUP + 1)), /exceeds/);
});

test("unknown schema, wrong digest, extra keys and corrupt bytes rejected", () => {
	const value = envelope();
	for (const invalid of [{ ...value, schema: 2 }, { ...value, extra: 1 }, { ...value, sha256: 42 }, { ...value, notes: [{ title: "changed", body: "body" }] }]) {
		assert.throws(() => parseNotebook(encode(invalid)), /schema|integrity/);
	}
	assert.throws(() => parseNotebook(Buffer.from([0xff])), { code: "ERR_ENCODING_INVALID_ENCODED_DATA" });
	assert.throws(() => parseNotebook(Buffer.from("{")), SyntaxError);
});

test("save, read, export, import and no-overwrite round trip", (t) => {
	const parent = fixture(t);
	initialize(parent);
	const original = saveNotebook(parent, "garden", envelope());
	const first = readFileSync(original);
	assert.deepEqual(listNotebooks(parent), ["notebook-garden.json"]);
	const saved = readNotebook(parent, "notebook-garden.json");
	assert.deepEqual(saved, envelope());
	const backup = exportNotebook(parent, "garden", saved);
	const backupBytes = readFileSync(backup);
	const imported = readImport(backup);
	const other = saveNotebook(parent, "restored", imported);
	assert.deepEqual(readFileSync(other), first);
	assert.deepEqual(listNotebooks(parent), ["notebook-garden.json", "notebook-restored.json"]);
	assert.throws(() => saveNotebook(parent, "garden", makeNotebook([{ title: "changed", body: "new" }])), { code: "EEXIST" });
	assert.throws(() => exportNotebook(parent, "garden", saved), { code: "EEXIST" });
	assert.deepEqual(readFileSync(original), first);
	assert.deepEqual(readFileSync(backup), backupBytes);
});

test("invalid notebook ID and corrupt import cannot create a new file", (t) => {
	const parent = fixture(t);
	const root = initialize(parent);
	for (const id of ["", "../x", "UPPER", "a_b", "a".repeat(41)]) assert.throws(() => notebookName(id));
	const invalid = { ...envelope(), sha256: "0".repeat(64) };
	assert.throws(() => saveNotebook(parent, "bad", invalid), /integrity/);
	assert.throws(() => exportNotebook(parent, "bad", invalid), /integrity/);
	const source = join(parent, "backup-bad.json");
	writeFileSync(source, encode(invalid));
	assert.throws(() => readImport(source), /integrity/);
	assert.deepEqual(listNotebooks(parent), []);
	assert.equal(existsSync(join(root, "backup-bad.json")), false);
});

test("manual release verification is read-only and treats version as filename claim", (t) => {
	const directory = fixture(t);
	const name = "joi-pi-local-1.7.0-local.2.tgz";
	const sample = Buffer.from("ordinary release digest fixture");
	writeFileSync(join(directory, name), sample);
	writeFileSync(join(directory, "unrelated.tgz"), "ignore");
	assert.deepEqual(releaseNames(directory), [name]);
	const ok = verifyRelease(directory, name, sha256(sample).toUpperCase(), "1.7.0-local.1");
	assert.equal(ok.match, true);
	assert.equal(ok.relation, "newer");
	assert.equal(ok.claimedVersion, "1.7.0-local.2");
	assert.equal(verifyRelease(directory, name, "0".repeat(64), "1.7.0-local.2").match, false);
	assert.equal(verifyRelease(directory, name, sha256(sample), "1.7.0-local.2").relation, "same");
	assert.equal(verifyRelease(directory, name, sha256(sample), "1.7.0-local.3").relation, "older");
	assert.throws(() => verifyRelease(directory, name, "not-a-digest", "1.7.0-local.1"), /SHA-256/);
	assert.throws(() => verifyRelease(directory, "unrelated.tgz", sha256(sample), "1.7.0-local.1"), /filename/);
	assert.deepEqual(readFileSync(join(directory, name)), sample);
});

test("both release name families compare numeric revisions and reject malformed claims", (t) => {
	const directory = fixture(t);
	const sample = Buffer.from("ordinary digest fixture; not a tar archive");
	const names = ["joi-pi-joi-1.7.0-local.1.tgz", "joi-pi-joi-1.7.0-local.2.tgz", "joi-pi-joi-1.7.0-local.10.tgz", "joi-pi-local-1.7.0-local.1.tgz", "joi-pi-local-1.7.0-local.2.tgz", "joi-pi-local-1.7.0-local.10.tgz"];
	for (const name of names) writeFileSync(join(directory, name), sample);
	const invalid = ["joi-pi-joi-1.7.0-local.0.tgz", "joi-pi-joi-1.7.0-local.02.tgz", "joi-pi-joi-1.7.0-local.1000000000.tgz", "joi-pi-joi-1.8.0-local.2.tgz", "joi-pi-joi-1.7.0-local.2.tgz.js", "other-1.7.0-local.2.tgz"];
	for (const name of invalid) {
		writeFileSync(join(directory, name), sample);
		assert.throws(() => verifyRelease(directory, name, sha256(sample), manifest.version), /filename/);
	}
	assert.deepEqual(releaseNames(directory), [...names].sort());
	for (const [index, name] of names.entries()) {
		const result = verifyRelease(directory, name, sha256(sample).toUpperCase(), manifest.version);
		assert.equal(result.match, true);
		assert.equal(result.relation, ["older", "same", "newer"][index % 3]);
		assert.equal(result.claimedVersion, `1.7.0-local.${[1, 2, 10][index % 3]}`);
		assert.equal(verifyRelease(directory, name, "0".repeat(64), manifest.version).match, false);
		assert.deepEqual(readFileSync(join(directory, name)), sample);
	}
});

test("schema-1 data marker, notebook and backup remain compatible with joi", (t) => {
	const parent = fixture(t);
	const root = join(parent, "joi-pi-local-data");
	mkdirSync(root);
	const marker = Buffer.from('{"application":"joi-pi-local","schema":1,"kind":"data-root"}\n');
	const notes = [{ title: "Legacy", body: "Saved local text" }];
	const bytes = encode({ schema: 1, notes, sha256: sha256('[{"title":"Legacy","body":"Saved local text"}]') });
	writeFileSync(join(root, "identity.json"), marker);
	writeFileSync(join(root, "notebook-legacy.json"), bytes);
	writeFileSync(join(root, "backup-legacy.json"), bytes);
	assert.equal(dataLocation(parent), root);
	assert.deepEqual(listNotebooks(parent), ["notebook-legacy.json"]);
	const saved = readNotebook(parent, "notebook-legacy.json");
	assert.deepEqual(saved.notes, notes);
	const imported = readImport(join(root, "backup-legacy.json"));
	assert.deepEqual(imported, saved);
	assert.deepEqual(readFileSync(saveNotebook(parent, "restored", imported)), bytes);
	assert.deepEqual(readFileSync(exportNotebook(parent, "restored", saved)), bytes);
	assert.throws(() => initialize(parent), { code: "EEXIST" });
	assert.throws(() => saveNotebook(parent, "legacy", saved), { code: "EEXIST" });
	for (const name of ["notebook-legacy.json", "backup-legacy.json"]) assert.deepEqual(readFileSync(join(root, name)), bytes);
	assert.deepEqual(readFileSync(join(root, "identity.json")), marker);
	writeFileSync(join(root, "identity.json"), '{"application":"joi","schema":1,"kind":"data-root"}\n');
	assert.throws(() => listNotebooks(parent), /Unknown application/);
});
