// Shared isolated fixtures for B-33 tests: temporary roots, minimal environment and a mock npm.
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const b33ArtifactsRoot = path.resolve(".artifacts", "b33");

/** Create a fresh test root under the gitignored B-33 artifacts directory. */
export async function makeTestRoot(name) {
	await mkdir(b33ArtifactsRoot, { recursive: true });
	return mkdtemp(path.join(b33ArtifactsRoot, `${name}-`));
}

/** Environment for child processes: no provider credentials, npm auth files or user config. */
export function minimalEnv(extra = {}) {
	const env = {
		PATH: process.env.PATH ?? "",
		...(process.env.SystemRoot ? { SystemRoot: process.env.SystemRoot } : {}),
		...(process.env.TEMP ? { TEMP: process.env.TEMP } : {}),
		...(process.env.TMP ? { TMP: process.env.TMP } : {}),
		...extra,
	};
	return env;
}

/** Write a mock npm that records argv and implements `root -g`, `view` and `install`. */
export async function writeMockNpm(root) {
	const script = path.join(root, "mock-npm.mjs");
	const body = `import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
const args = process.argv.slice(2);
appendFileSync(process.env.B33_CALLS, JSON.stringify(args) + "\\n");
if (args[0] === "root" && args[1] === "-g") {
	console.log(process.env.B33_GLOBAL_ROOT);
	process.exit(0);
}
if (args[0] === "view") {
	if (process.env.B33_VIEW_FAIL === "1") process.exit(1);
	const feed = JSON.parse(readFileSync(process.env.B33_FEED, "utf8"));
	console.log(JSON.stringify(feed.version));
	process.exit(0);
}
if (args[0] === "install") {
	const spec = args[args.length - 1];
	const version = spec.slice(spec.lastIndexOf("@") + 1);
	mkdirSync(process.env.B33_INSTALL_ROOT, { recursive: true });
	writeFileSync(path.join(process.env.B33_INSTALL_ROOT, "package.json"), JSON.stringify({
		name: "@harnessl3-pi/pi-coding-agent",
		version,
	}));
	process.exit(0);
}
process.exit(1);
`;
	await writeFile(script, body);
	return script;
}

export async function writeJson(file, value) {
	await mkdir(path.dirname(file), { recursive: true });
	await writeFile(file, `${JSON.stringify(value, null, 2)}\n`);
}

export async function readCalls(file) {
	try {
		const text = await readFile(file, "utf8");
		return text
			.split(/\r?\n/)
			.filter(Boolean)
			.map((line) => JSON.parse(line));
	} catch (error) {
		if (error && error.code === "ENOENT") return [];
		throw error;
	}
}
