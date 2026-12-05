#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { Text } from "../../../packages/tui/src/components/text.ts";
import manifest from "./package.json" with { type: "json" };
import { documentNames, plainText, readDocument, releaseNames, verifyRelease } from "./library.mjs";
import { dataLocation, exportNotebook, initialize, listNotebooks, makeNotebook, notebookName, readImport, readNotebook, saveNotebook, sha256 } from "./notebooks.mjs";
import { childPath, listFiles } from "./paths.mjs";

const { version } = manifest;
const name = "joi";
const help = `${name} ${version}
Usage: joi [--docs ABS_DIR] [--data-parent ABS_DIR] [--imports ABS_DIR] [--releases ABS_DIR]
  --help     Show this help
  --version  Show installed identity
Choose explicit local folders. No folder is scanned at startup.
Use the numbered menu; Enter or q cancels a selection. Writes require terminal input and exact YES.
No network, model, shell, update execution, or external file modification.`;
const rootOptions = new Set(["--docs", "--data-parent", "--imports", "--releases"]);

function options(args) {
	const roots = new Map();
	for (let i = 0; i < args.length; i += 2) {
		const flag = args[i];
		if (!rootOptions.has(flag) || !args[i + 1] || roots.has(flag)) throw new Error("Invalid arguments; use --help");
		roots.set(flag, args[i + 1]);
	}
	return roots;
}

function render(text) {
	const width = Math.max(20, Math.min(120, (process.stdout.columns || 80) - 1));
	return new Text(plainText(text), 0, 0).render(width);
}

function print(text) {
	process.stdout.write(render(text).map((line) => line.trimEnd()).join("\n") + "\n");
}

async function menu(roots) {
	const interactive = process.stdin.isTTY === true && process.stdout.isTTY === true;
	const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: interactive, historySize: 0, crlfDelay: Infinity });
	const lines = rl[Symbol.asyncIterator]();
	rl.on("SIGINT", () => rl.close());
	let ended = false;

	async function ask(prompt) {
		if (ended) return null;
		process.stdout.write(prompt + " ");
		const next = await lines.next();
		if (next.done) ended = true;
		return next.done ? null : next.value;
	}

	async function confirm(description) {
		print(description);
		if (!interactive) {
			print("Cancelled: an interactive terminal is required.");
			return false;
		}
		const answer = await ask("Confirm exactly YES (Enter cancels):");
		if (answer !== "YES") print("Cancelled; no data written.");
		return answer === "YES";
	}

	function root(flag) {
		const selected = roots.get(flag);
		if (!selected) throw new Error(`Specify ${flag} ABS_DIR when starting the application`);
		return selected;
	}

	async function choose(names, label) {
		if (!names.length) {
			print(`No ${label} found.`);
			return null;
		}
		let start = 0;
		while (!ended) {
			print(`${label} (${start + 1}-${Math.min(start + 10, names.length)} of ${names.length})\n` +
				names.slice(start, start + 10).map((file, index) => `${start + index + 1}. ${file}`).join("\n"));
			const answer = await ask("Number / n next / p previous / q cancel:");
			if (!answer || answer === "q") return null;
			if (answer === "n") start = Math.min(start + 10, Math.floor((names.length - 1) / 10) * 10);
			else if (answer === "p") start = Math.max(0, start - 10);
			else if (/^[1-9][0-9]*$/.test(answer)) {
				const index = Number(answer) - 1;
				if (index >= start && index < Math.min(start + 10, names.length)) return names[index];
			}
		}
		return null;
	}

	async function pages(content) {
		const rendered = render(content);
		const size = Math.max(4, Math.min(18, (process.stdout.rows || 24) - 5));
		if (!rendered.length) print("(empty)");
		for (let start = 0; start < rendered.length; start += size) {
			process.stdout.write(rendered.slice(start, start + size).map((line) => line.trimEnd()).join("\n") + "\n");
			if (start + size < rendered.length && await ask("Enter for next page; q to return:") !== "") break;
		}
	}

	async function browse() {
		const directory = root("--docs");
		const selected = await choose(documentNames(directory), "Documents");
		if (!selected) return;
		const doc = readDocument(directory, selected);
		print(`${doc.name}\nBytes: ${doc.bytes}\nModified: ${doc.modified}\nSHA-256: ${doc.sha256}\nLines: ${doc.lines}\nSummary (first 200 characters): ${doc.summary}\nContent (plain text):`);
		await pages(doc.text);
	}

	async function init() {
		const parent = root("--data-parent");
		if (await confirm(`Create new application data directory: ${dataLocation(parent)}\nExisting directories will not be adopted or overwritten.`)) {
			print(`Created: ${initialize(parent)}`);
		}
	}

	async function save(parent, notebook) {
		const id = await ask("New notebook ID (lowercase letters, digits, hyphens; Enter cancels):");
		if (!id) return;
		const path = join(dataLocation(parent), notebookName(id));
		print(`Notes: ${notebook.notes.length}\nContent SHA-256: ${notebook.sha256}`);
		if (await confirm(`Create new notebook: ${path}\nExisting files will not be replaced.`)) print(`Saved: ${saveNotebook(parent, id, notebook)}`);
	}

	async function newNote() {
		const parent = root("--data-parent");
		const title = await ask("Note title (Enter cancels):");
		if (!title) return;
		const body = await ask("Note body (one line):");
		if (body === null) return;
		await save(parent, makeNotebook([{ title, body }]));
	}

	async function selectedNotebook(parent) {
		const selected = await choose(listNotebooks(parent), "Notebooks");
		return selected ? readNotebook(parent, selected) : null;
	}

	async function viewNotes() {
		const notebook = await selectedNotebook(root("--data-parent"));
		if (!notebook) return;
		print(`Schema: ${notebook.schema}\nNotes: ${notebook.notes.length}\nContent SHA-256: ${notebook.sha256} (verified)`);
		await pages(notebook.notes.map((note, i) => `${i + 1}. ${note.title}\n${note.body}`).join("\n\n"));
	}

	async function exportNotes() {
		const parent = root("--data-parent");
		const notebook = await selectedNotebook(parent);
		if (!notebook) return;
		const id = await ask("New backup ID (Enter cancels):");
		if (!id) return;
		notebookName(id);
		const path = join(dataLocation(parent), `backup-${id}.json`);
		if (await confirm(`Export ${notebook.notes.length} notes to new backup: ${path}\nContent SHA-256: ${notebook.sha256}\nExisting files will not be replaced.`)) {
			print(`Exported: ${exportNotebook(parent, id, notebook)}`);
		}
	}

	async function importNotes() {
		const parent = root("--data-parent");
		const directory = root("--imports");
		const selected = await choose(listFiles(directory, (file) => /^backup-[a-z0-9][a-z0-9-]{0,39}\.json$/.test(file)), "Backups");
		if (!selected) return;
		const notebook = readImport(childPath(directory, selected));
		print(`Validated backup: ${selected}`);
		await save(parent, notebook);
	}

	function identity() {
		const entry = fileURLToPath(import.meta.url);
		print(`${name} ${version}\nEntry: ${entry}\nEntry SHA-256: ${sha256(readFileSync(entry))}\nPi TUI source baseline: v1.7.0\nLocal private edition; no automatic update.`);
	}

	async function release() {
		const directory = root("--releases");
		const selected = await choose(releaseNames(directory), "Local release files");
		if (!selected) return;
		const expected = await ask("Trusted SHA-256 (64 hex characters; Enter cancels):");
		if (!expected) return;
		const result = verifyRelease(directory, selected, expected, version);
		print(`${result.name}\nBytes: ${result.bytes}\nModified: ${result.modified}\nSHA-256: ${result.sha256}\nDigest: ${result.match ? "MATCH" : "MISMATCH"}\nFilename version claim: ${result.claimedVersion}\nRelative to installed ${version}: ${result.relation}\nFilename is not authenticated package identity. No extraction, install, or update performed.`);
	}

	try {
		while (!ended) {
			print(`${name} ${version}\n1. Browse documents\n2. Initialize data directory\n3. Create notebook\n4. List and view notebooks\n5. Export backup\n6. Import backup as new notebook\n7. Installed identity\n8. Verify local release\nq. Quit`);
			const answer = await ask("Choice:");
			if (answer === null || answer === "q") break;
			try {
				switch (answer) {
					case "1": await browse(); break;
					case "2": await init(); break;
					case "3": await newNote(); break;
					case "4": await viewNotes(); break;
					case "5": await exportNotes(); break;
					case "6": await importNotes(); break;
					case "7": identity(); break;
					case "8": await release(); break;
					default: print("Choose a menu number or q.");
				}
			} catch (error) {
				print(`Rejected: ${error.message}`);
			}
		}
	} finally {
		rl.close();
	}
}

try {
	const args = process.argv.slice(2);
	if (args.length === 1 && args[0] === "--help") print(help);
	else if (args.length === 1 && args[0] === "--version") process.stdout.write(`${name} ${version}\n`);
	else await menu(options(args));
} catch (error) {
	print(`Rejected: ${error.message}`);
	process.exitCode = 1;
}
