import { basename } from "node:path";
import { childPath, decodeUtf8, listFiles, readBytes } from "./paths.mjs";
import { sha256 } from "./notebooks.mjs";

const documentPattern = /\.(?:md|txt)$/i;
const releasePattern = /^joi-pi-(?:joi|local)-1\.7\.0-local\.([1-9][0-9]{0,8})\.tgz$/;
export const DOCUMENT_LIMIT = 256 * 1024;
export const RELEASE_LIMIT = 32 * 1024 * 1024;

// Only printable text and line breaks reach the renderer, even for malformed terminal sequences.
export function plainText(text) {
	return text.replace(/\r\n?/g, "\n").replace(/\t/g, "   ").replace(/[^\S\n]|[\p{Cc}\p{Cf}\p{Cs}]/gu, (char) => char === "\n" ? "\n" : " ");
}

export function documentNames(root) {
	return listFiles(root, (name) => documentPattern.test(name));
}

export function readDocument(root, name) {
	if (!documentPattern.test(name)) throw new Error("Expected Markdown or text document");
	const { bytes, modified } = readBytes(childPath(root, name), DOCUMENT_LIMIT);
	const text = plainText(decodeUtf8(bytes));
	const summary = [...text.trim().replace(/\s+/g, " ")].slice(0, 200).join("");
	return { name, bytes: bytes.length, modified, sha256: sha256(bytes), lines: text.split("\n").length, summary, text };
}

export function releaseNames(root) {
	return listFiles(root, (name) => releasePattern.test(name));
}

export function verifyRelease(root, name, expectedHash, currentVersion) {
	const claimed = releasePattern.exec(name);
	if (!claimed) throw new Error("Expected a local edition release filename");
	if (!/^[a-fA-F0-9]{64}$/.test(expectedHash)) throw new Error("Expected independently obtained SHA-256 (64 hex characters)");
	const path = childPath(root, name);
	const { bytes, modified } = readBytes(path, RELEASE_LIMIT);
	const hash = sha256(bytes);
	const currentRevision = Number(currentVersion.split(".").at(-1));
	const revision = Number(claimed[1]);
	return {
		name: basename(path), claimedVersion: `1.7.0-local.${revision}`, bytes: bytes.length, modified, sha256: hash,
		match: hash === expectedHash.toLowerCase(),
		relation: revision > currentRevision ? "newer" : revision < currentRevision ? "older" : "same",
	};
}
