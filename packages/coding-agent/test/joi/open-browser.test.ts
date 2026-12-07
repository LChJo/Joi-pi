import { type ChildProcess, spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { openBrowser } from "../../src/utils/open-browser.ts";

vi.mock("node:child_process", () => ({ spawn: vi.fn() }));

describe("platform browser launcher", () => {
	let child: EventEmitter & { unref: ReturnType<typeof vi.fn> };
	beforeEach(() => {
		child = Object.assign(new EventEmitter(), { unref: vi.fn() });
		vi.mocked(spawn)
			.mockReset()
			.mockReturnValue(child as unknown as ChildProcess);
	});
	it("passes the target as a single argument without a shell", () => {
		const target = "http://127.0.0.1:1234/#synthetic";
		const [cmd, args] =
			process.platform === "win32"
				? ["rundll32", ["url.dll,FileProtocolHandler", target]]
				: [process.platform === "darwin" ? "open" : "xdg-open", [target]];
		const failed = vi.fn();
		openBrowser(target, failed);
		expect(spawn).toHaveBeenCalledExactlyOnceWith(cmd, args, { stdio: "ignore", detached: true, cwd: "/" });
		expect(child.unref).toHaveBeenCalledOnce();
		child.emit("exit", 0, null);
		expect(failed).not.toHaveBeenCalled();
	});
	it("reports asynchronous launcher errors and keeps existing callers best-effort", () => {
		const failed = vi.fn();
		openBrowser("http://127.0.0.1:1234/", failed);
		child.emit("error", new Error("launcher unavailable"));
		child.emit("exit", 1, null);
		expect(failed).toHaveBeenCalledOnce();
		openBrowser("http://127.0.0.1:1234/");
		expect(() => child.emit("error", new Error("launcher unavailable"))).not.toThrow();
	});
	it("reports a nonzero launcher exit", () => {
		const failed = vi.fn();
		openBrowser("http://127.0.0.1:1234/", failed);
		child.emit("exit", 1, null);
		expect(failed).toHaveBeenCalledOnce();
	});
});
