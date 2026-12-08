import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as config from "../../src/config.ts";
import { invokeHarness } from "../../src/joi/harness-runtime.ts";

const startupConflict = {
	code: "SERVICE_CONFLICT",
	details: { state: "conflict", reason: "protocol-or-identity-mismatch", httpStatus: 409, pid: 123 },
};

describe("Joi Harness startup recovery", () => {
	let root: string;
	afterEach(() => {
		vi.restoreAllMocks();
		rmSync(root, { recursive: true, force: true });
	});

	function fixture(errors: object[]): void {
		root = mkdtempSync(join(tmpdir(), "joi-harness-runtime-"));
		const cli = join(root, "fake-harness.mjs");
		writeFileSync(
			cli,
			`import { appendFileSync, existsSync, readFileSync } from "node:fs";
const args = process.argv.slice(2);
const requestId = args.find(arg => arg.startsWith("--request-id=")).slice(13);
const count = existsSync("calls.jsonl") ? readFileSync("calls.jsonl", "utf8").trim().split("\\n").length : 0;
appendFileSync("calls.jsonl", JSON.stringify(args) + "\\n");
const error = ${JSON.stringify(errors)}[count];
console.log(JSON.stringify(error ? { ok: false, error, requestId } : { ok: true, requestId }));
process.exitCode = error ? 3 : 0;`,
		);
		vi.spyOn(config, "getJoiHarnessPath").mockReturnValue(cli);
	}

	function calls(): string[][] {
		return readFileSync(join(root, "calls.jsonl"), "utf8")
			.trim()
			.split("\n")
			.map((line) => JSON.parse(line));
	}

	it("retries the original request when the replacement service becomes ready", async () => {
		fixture([startupConflict]);
		const result = await invokeHarness(["task", "start", "--title=fixture"], root, root);
		expect(result.exitCode).toBe(0);
		expect(calls()).toEqual([calls()[0], calls()[0]]);
		expect(calls()[0]).toContain(`--request-id=${result.requestId}`);
	});

	it("returns a persistent identity conflict rather than looping", async () => {
		fixture([startupConflict, startupConflict]);
		const result = await invokeHarness(["task", "start"], root, root);
		expect(result.exitCode).toBe(3);
		expect(JSON.parse(result.stdout).error).toEqual(startupConflict);
		expect(calls()).toHaveLength(2);
	});

	it.each([
		{ code: "SERVICE_CONFLICT", details: { reason: "authentication-rejected", httpStatus: 401 } },
		{ code: "VERSION_CONFLICT", details: { reason: "protocol-or-identity-mismatch", httpStatus: 409 } },
		{ code: "IO_ERROR", details: { outcome: "unknown" } },
	])("does not replay $code outside the startup-health failure", async (error) => {
		fixture([error]);
		const result = await invokeHarness(["task", "start"], root, root);
		expect(JSON.parse(result.stdout).error).toEqual(error);
		expect(calls()).toHaveLength(1);
	});
});
