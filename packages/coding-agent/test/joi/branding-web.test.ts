import { randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import type { Server } from "node:http";
import { join, resolve } from "node:path";
import { type AutocompleteProvider, setKeybindings, Text, visibleWidth } from "@earendil-works/pi-tui";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { defaultEditorTheme } from "../../../tui/test/test-themes.ts";
import { VirtualTerminal } from "../../../tui/test/virtual-terminal.ts";
import { ENV_AGENT_DIR, getPackageDir } from "../../src/config.ts";
import { KeybindingsManager } from "../../src/core/keybindings.ts";
import { BUILTIN_SLASH_COMMANDS } from "../../src/core/slash-commands.ts";
import { agentEdition, setAgentEdition } from "../../src/joi/edition.ts";
import { runJoi } from "../../src/joi/launcher.ts";
import { checkForNewAgentVersion } from "../../src/joi/release.ts";
import { startWebServer } from "../../src/joi/server.ts";
import * as service from "../../src/joi/service.ts";
import { main } from "../../src/main.ts";
import { CustomEditor } from "../../src/modes/interactive/components/custom-editor.ts";
import { FirstTimeSetupComponent } from "../../src/modes/interactive/components/first-time-setup.ts";
import { JoiStartup, welcomeLines } from "../../src/modes/interactive/components/joi-startup.ts";
import {
	formatStartupBrand,
	piLogoLines,
	startupLogo,
	startupTitle,
} from "../../src/modes/interactive/components/pi-logo.ts";
import { createInteractiveTui, InteractiveMode } from "../../src/modes/interactive/interactive-mode.ts";
import { initTheme } from "../../src/modes/interactive/theme/theme.ts";
import { openBrowser } from "../../src/utils/open-browser.ts";

vi.mock("../../src/main.ts", () => ({ main: vi.fn() }));
vi.mock("../../src/extensions/index.ts", () => ({ useJoiBuiltInExtensions: vi.fn() }));
vi.mock("../../src/utils/open-browser.ts", () => ({ openBrowser: vi.fn() }));

const stripAnsi = (text: string) => text.replace(/\x1b\[[0-9;]*m/g, "");

describe("Joi startup and /web", () => {
	const roots: string[] = [];
	const servers: Server[] = [];
	function root(): string {
		const parent = resolve(getPackageDir(), "../../.artifacts/joi-branding-tests");
		mkdirSync(parent, { recursive: true });
		const path = service.canonicalRoot(mkdtempSync(join(parent, "root-")));
		mkdirSync(service.serviceDirectory(path));
		roots.push(path);
		return path;
	}
	function submission(agentDir: string) {
		const defaultEditor = { onSubmit: async (_text: string) => {} };
		const mode = {
			defaultEditor,
			openJoiWeb: Reflect.get(InteractiveMode.prototype, "openJoiWeb"),
			editor: { setText: vi.fn() },
			runtimeHost: { services: { agentDir } },
			showError: vi.fn(),
			showStatus: vi.fn(),
		};
		Reflect.apply(Reflect.get(InteractiveMode.prototype, "setupEditorSubmitHandler"), mode, []);
		return mode;
	}
	beforeAll(() => initTheme("dark"));
	afterEach(async () => {
		setAgentEdition("pi");
		vi.restoreAllMocks();
		vi.clearAllMocks();
		vi.unstubAllGlobals();
		vi.unstubAllEnvs();
		for (const server of servers.splice(0)) {
			server.closeAllConnections();
			await new Promise<void>((done) => server.close(() => done()));
		}
		for (const path of roots.splice(0))
			rmSync(path, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 });
	});
	it("activates Joi before native main with the explicit independent root", async () => {
		const path = root();
		vi.stubEnv(ENV_AGENT_DIR, undefined);
		vi.stubEnv("PI_SKIP_VERSION_CHECK", undefined);
		vi.spyOn(service, "ensureWeb").mockRejectedValueOnce(new Error("unavailable"));
		vi.spyOn(console, "error").mockImplementation(() => {});
		vi.mocked(main).mockImplementationOnce(async () => {
			expect(agentEdition).toBe("joi");
			expect(process.env[ENV_AGENT_DIR]).toBe(path);
		});
		await runJoi(["--agent-dir", path]);
		expect(main).toHaveBeenCalledOnce();
	});
	it("uses only the Joi release channel when running online", async () => {
		const path = root();
		vi.stubEnv(ENV_AGENT_DIR, undefined);
		vi.stubEnv("PI_OFFLINE", undefined);
		vi.stubEnv("PI_SKIP_VERSION_CHECK", undefined);
		const fetchMock = vi.fn(async () =>
			Response.json({
				tag_name: "joi-v1.7.0-agent.99",
				draft: false,
				prerelease: false,
				assets: [
					{
						name: `joi-1.7.0-agent.99-${process.platform}-${process.arch}.tgz`,
						state: "uploaded",
						digest: `sha256:${"a".repeat(64)}`,
						size: 100,
					},
				],
			}),
		);
		vi.stubGlobal("fetch", fetchMock);
		vi.spyOn(service, "ensureWeb").mockRejectedValueOnce(new Error("unavailable"));
		vi.spyOn(console, "error").mockImplementation(() => {});
		vi.mocked(main).mockImplementationOnce(async () => {
			await expect(checkForNewAgentVersion("1.7.0-agent.6")).resolves.toEqual({ version: "1.7.0-agent.99" });
		});
		await runJoi(["--agent-dir", path]);
		expect(main).toHaveBeenCalledOnce();
		expect(fetchMock).toHaveBeenCalledOnce();
		expect(fetchMock).toHaveBeenCalledWith(
			"https://api.github.com/repos/LChJo/Joi-pi/releases/latest",
			expect.anything(),
		);
	});
	it("keeps Pi's logo and uses the distinct Joi mark and text fallback", () => {
		expect(startupLogo(true)).toEqual(piLogoLines().join("\n"));
		setAgentEdition("joi");
		expect(startupTitle()).toBe("Joi");
		expect(stripAnsi(startupLogo(false))).toBe("Joi");
		expect(startupLogo(true)).not.toBe(piLogoLines().join("\n"));
		expect(stripAnsi(formatStartupBrand("1.7.0", "hints", true))).toContain("Joi v1.7.0");
		expect(stripAnsi(formatStartupBrand("1.7.0", "hints", false))).toBe("Joi v1.7.0\nhints");
		for (const width of [3, 8, 20, 80]) {
			for (const line of new Text(formatStartupBrand("1.7.0", "hints", true), 1, 0).render(width)) {
				expect(visibleWidth(line)).toBeLessThanOrEqual(width);
			}
		}
	});
	const example = {
		model: "MiniMax-M4",
		provider: "joi-network:private-id",
		context: 1,
		skills: 20,
		templates: 7,
		tokens: 8000,
	};
	function useJoi() {
		setAgentEdition("joi");
		setKeybindings(new KeybindingsManager());
		vi.stubEnv("TERM", "xterm-256color");
		vi.stubEnv("TERM_PROGRAM", "WezTerm");
		vi.stubEnv("NO_COLOR", undefined);
		vi.stubEnv("REDUCE_MOTION", undefined);
		return new JoiStartup("1.8.0-agent.12", () => "Full help", false);
	}

	it("keeps the mark fixed during a single sweep, clips long names and fits both startup surfaces", () => {
		const header = useJoi();
		const projects = [{ name: "开发".repeat(48), started: Date.now() }];
		for (const width of [44, 56, 67, 68, 74, 84]) {
			const render = (p: number) => welcomeLines(width, "1.8.0-agent.12", example, projects, 29, p);
			const start = render(0);
			expect(start).toHaveLength(15);
			expect(start.every((row) => visibleWidth(row) === width)).toBe(true);
			const plain = stripAnsi(start.join("\n"));
			expect(plain).toContain("Joi network");
			expect(plain).toContain("20 skills");
			expect(plain).toContain("F1 LLM settings");
			expect(plain).toContain("F2 Harness");
			if (width >= 68) expect(plain).toContain("Type to begin");
			expect(plain).toContain("开发");
			expect(plain).not.toContain("private-id");
			expect(plain).toBe(stripAnsi(render(0.45).join("\n")));
			expect(render(0.45)).not.toEqual(start);
			expect(render(1)).toEqual(start);
		}
		for (const width of [3, 15, 31, 32, 44, 74, 120]) {
			const lines = header.render(width);
			expect(lines).toHaveLength(2);
			expect(lines.every((line) => visibleWidth(line) <= width)).toBe(true);
			if (width >= 32) expect(stripAnsi(lines[1])).toContain("ctrl+o more");
		}
		expect(stripAnsi(header.render(120)[1])).toContain("/ commands");
		header.setExpanded(true);
		expect(stripAnsi(header.render(72).join(""))).toContain("Full help");
		header.setExpanded(false);
		vi.stubEnv("NO_COLOR", "1");
		header.invalidate();
		expect(stripAnsi(header.render(74)[0]).trim()).toBe("Joi  v1.8.0-agent.12");
	});

	it.each(["regular", "fullscreen"] as const)("leaves %s input focused through overlay dismissal", async (tuiMode) => {
		const header = useJoi();
		const terminal = new VirtualTerminal(74, 20);
		const ui = createInteractiveTui({ tuiMode, showHardwareCursor: false, terminal, logDirectory: process.cwd() });
		const dir = root();
		writeFileSync(
			join(dir, "2026-01-01.jsonl"),
			JSON.stringify({ type: "session", cwd: join(dir, "工作区"), timestamp: new Date().toISOString() }) +
				"\nnot a valid message",
		);
		const editor = { render: () => [""], invalidate: () => {}, handleInput: vi.fn() };
		ui.addChild(header);
		ui.addChild(editor);
		ui.setFocus(editor);
		ui.start();
		try {
			header.start(ui, { ...example, customSessionDir: dir });
			await vi.waitFor(async () => {
				ui.renderNow();
				const visible = (await terminal.flushAndGetViewport()).join("\n");
				expect(visible).toContain("Welcome back");
				expect(visible).toContain("工作区");
			});
			terminal.sendInput("\x1b[I");
			expect(ui.hasOverlay()).toBe(true);
			editor.handleInput.mockClear();
			const key = tuiMode === "regular" ? "/" : "\x1b[200~你好\x1b[201~";
			terminal.sendInput(key);
			expect(editor.handleInput).toHaveBeenCalledExactlyOnceWith(key);
			expect(ui.hasOverlay()).toBe(false);
			ui.renderNow();
			expect((await terminal.flushAndGetViewport()).join("\n")).not.toContain("Welcome back");
		} finally {
			header.dispose();
			ui.stop();
		}
	});

	it("opens the two authenticated Web tabs using editor actions without submitting or clearing a draft", async () => {
		const piKeys = new KeybindingsManager();
		expect(piKeys.getKeys("app.joi.llmSettings")).toEqual([]);
		expect(piKeys.getKeys("app.joi.harness")).toEqual([]);
		const header = useJoi();
		const path = root();
		servers.push(await startWebServer(path, randomUUID()));
		const descriptor = await service.inspectWeb(path);
		if (!descriptor) throw new Error("Isolated service unavailable");
		const terminal = new VirtualTerminal(74, 20);
		const ui = createInteractiveTui({
			tuiMode: "regular",
			terminal,
			showHardwareCursor: false,
			logDirectory: process.cwd(),
		});
		const editor = new CustomEditor(ui, defaultEditorTheme, new KeybindingsManager());
		const mode = { ...submission(path), ui, editor, defaultEditor: editor, isBashMode: false };
		Reflect.apply(Reflect.get(InteractiveMode.prototype, "setupKeyHandlers"), mode, []);
		ui.addChild(header);
		ui.addChild(editor);
		ui.setFocus(editor);
		ui.start();
		try {
			header.start(ui, { ...example, customSessionDir: path });
			terminal.sendInput("\x1bOP");
			await vi.waitFor(() => expect(openBrowser).toHaveBeenCalledTimes(1));
			expect(ui.hasOverlay()).toBe(false);
			expect(vi.mocked(openBrowser).mock.calls[0][0] === service.webUrl(descriptor)).toBe(true);
			editor.setText("pending draft");
			terminal.sendInput("\x1bOQ");
			await vi.waitFor(() => expect(openBrowser).toHaveBeenCalledTimes(2));
			expect(vi.mocked(openBrowser).mock.calls[1][0] === `${service.webUrl(descriptor)}&tab=harness`).toBe(true);
			expect(editor.getText()).toBe("pending draft");
			expect(mode.showError).not.toHaveBeenCalled();
		} finally {
			header.dispose();
			ui.stop();
		}
	});

	it("advertises remapped Web keys and omits disabled shortcuts", () => {
		useJoi();
		setKeybindings(new KeybindingsManager({ "app.joi.llmSettings": "f6", "app.joi.harness": [] }));
		const footer = stripAnsi(welcomeLines(74, "1", example, [], 29, 1).at(-1) ?? "");
		expect(footer).toContain("F6 LLM settings");
		expect(footer).not.toContain("Harness");
		expect(footer).not.toContain("F1");
	});

	it("stops sweeping, times out, and clears timers on early shutdown", () => {
		const header = useJoi();
		const ui = createInteractiveTui({
			tuiMode: "regular",
			terminal: new VirtualTerminal(74, 20),
			showHardwareCursor: false,
			logDirectory: process.cwd(),
		});
		// xterm schedules its own write when hiding the hardware cursor. Isolate the startup timers.
		vi.spyOn(ui.terminal, "hideCursor").mockImplementation(() => {});
		const render = vi.spyOn(ui, "requestRender").mockImplementation(() => {});
		const data = { ...example, customSessionDir: root() };
		vi.useFakeTimers();
		try {
			header.start(ui, data);
			render.mockClear();
			vi.advanceTimersByTime(999);
			expect(render).toHaveBeenCalledTimes(10);
			vi.advanceTimersByTime(29001);
			expect(ui.hasOverlay()).toBe(false);
			vi.advanceTimersByTime(325);
			expect(vi.getTimerCount()).toBe(0);
			vi.stubEnv("REDUCE_MOTION", "1");
			header.start(ui, data);
			render.mockClear();
			vi.advanceTimersByTime(999);
			expect(render).not.toHaveBeenCalled();
			header.dispose();
			expect(ui.hasOverlay()).toBe(false);
			expect(vi.getTimerCount()).toBe(0);
		} finally {
			header.dispose();
			vi.useRealTimers();
		}
	});

	it("yields to Powerline's own welcome, initial input and resumed sessions", () => {
		const mode = {
			shouldShowStartupDetails: () => true,
			getStartupExpansionState: () => false,
			options: { initialMessage: "" },
			editor: { getText: () => "" },
			pendingUserInputs: [],
			settingsManager: { getSettings: () => ({ powerline: { welcome: true } }) },
			session: {
				messages: [] as string[],
				systemPrompt: "text",
				promptTemplates: [],
				resourceLoader: {
					getExtensions: () => ({
						extensions: [{ path: "extension.ts", sourceInfo: { source: "npm:pi-powerline-footer@0.22.0" } }],
					}),
					getAgentsFiles: () => ({ agentsFiles: [] }),
					getAppendSystemPromptSources: () => [],
					getSystemPromptSource: () => undefined,
					getSkills: () => ({ skills: [] }),
				},
			},
			sessionManager: { getCustomSessionDir: () => undefined },
		};
		const read = () => Reflect.apply(Reflect.get(InteractiveMode.prototype, "joiWelcomeData"), mode, []);
		expect(read()).toBeUndefined();
		mode.settingsManager.getSettings = () => ({ powerline: { welcome: false } });
		expect(read()).toMatchObject({ tokens: 1 });
		mode.options.initialMessage = "hello";
		expect(read()).toBeUndefined();
		mode.options.initialMessage = "";
		mode.session.messages.push("resumed");
		expect(read()).toBeUndefined();
	});
	it("sets the actual terminal title and first-time header to Joi", () => {
		setAgentEdition("joi");
		const setTitle = vi.fn();
		const mode = {
			sessionManager: { getCwd: () => join(getPackageDir(), "project"), getSessionName: () => "session" },
			ui: { terminal: { setTitle } },
		};
		Reflect.apply(Reflect.get(InteractiveMode.prototype, "updateTerminalTitle"), mode, []);
		expect(setTitle).toHaveBeenCalledWith("Joi - session - project");
		setKeybindings(new KeybindingsManager());
		const component = new FirstTimeSetupComponent({ onSubmit: vi.fn(), onCancel: vi.fn() });
		expect(stripAnsi(component.render(80).join("\n"))).toContain("Welcome to Joi");
	});
	it("puts web first in real slash suggestions without changing Pi or fuzzy search", async () => {
		const mode = {
			session: { promptTemplates: [], extensionRunner: { getRegisteredCommands: () => [] } },
			settingsManager: { getEnableSkillCommands: () => false },
			skillCommands: new Map(),
			sessionManager: { getCwd: () => getPackageDir() },
			fdPath: null,
		};
		const suggestions = async (line: string) => {
			const provider: AutocompleteProvider = Reflect.apply(
				Reflect.get(InteractiveMode.prototype, "createBaseAutocompleteProvider"),
				mode,
				[],
			);
			return (
				await provider.getSuggestions([line], 0, line.length, { signal: new AbortController().signal })
			)?.items.map((item) => item.value);
		};
		const original = BUILTIN_SLASH_COMMANDS.map((command) => command.name);
		expect(await suggestions("/")).toEqual(original);
		setAgentEdition("joi");
		expect(await suggestions("/")).toEqual(["web", "clear", ...original]);
		expect((await suggestions("/mod"))?.[0]).toBe("model");
		expect((await suggestions("/we"))?.[0]).toBe("web");
		expect((await suggestions("/cl"))?.[0]).toBe("clear");
	});
	it("runs /clear as a new session in the Joi edition and leaves Pi's editor path untouched", async () => {
		const path = root();
		const newSession = vi.fn(async () => ({ cancelled: false }));
		const pending: string[] = [];
		const mode = submission(path);
		Object.assign(mode, {
			clearStatusIndicator: vi.fn(),
			runtimeHost: { services: { agentDir: path }, newSession },
			chatContainer: { addChild: vi.fn() },
			ui: { requestRender: vi.fn() },
			session: { isCompacting: false, isStreaming: false },
			flushPendingBashComponents: vi.fn(),
			pendingUserInputs: pending,
			handleClearCommand: Reflect.get(InteractiveMode.prototype, "handleClearCommand"),
		});
		Object.assign(mode.editor, { addToHistory: vi.fn() });
		await mode.defaultEditor.onSubmit("/clear");
		expect(newSession).not.toHaveBeenCalled();
		expect(pending).toEqual(["/clear"]);
		setAgentEdition("joi");
		await mode.defaultEditor.onSubmit("/clear");
		expect(newSession).toHaveBeenCalledOnce();
		expect(mode.editor.setText).toHaveBeenCalledWith("");
		expect(pending).toEqual(["/clear"]);
	});
	it("submits /web to the verified service for the runtime root, not the environment root", async () => {
		setAgentEdition("joi");
		const path = root();
		const other = root();
		vi.stubEnv(ENV_AGENT_DIR, other);
		servers.push(await startWebServer(path, randomUUID()), await startWebServer(other, randomUUID()));
		const descriptor = await service.inspectWeb(path);
		if (!descriptor) throw new Error("Isolated service unavailable");
		const mode = submission(path);
		await mode.defaultEditor.onSubmit("/web");
		expect(mode.editor.setText).toHaveBeenCalledWith("");
		expect(openBrowser).toHaveBeenCalledOnce();
		expect(vi.mocked(openBrowser).mock.calls[0]?.[0] === service.webUrl(descriptor)).toBe(true);
		expect(mode.showError).not.toHaveBeenCalled();
	});
	it("reports start and browser failures without exposing the bootstrap capability", async () => {
		setAgentEdition("joi");
		const path = root();
		const mode = submission(path);
		const ensure = vi.spyOn(service, "ensureWeb").mockRejectedValueOnce(new Error("private test marker"));
		await mode.defaultEditor.onSubmit("/web");
		expect(ensure).toHaveBeenCalledWith(path);
		expect(openBrowser).not.toHaveBeenCalled();
		expect(mode.showError).toHaveBeenCalledWith(expect.stringContaining("Joi web"));
		expect(mode.showError).not.toHaveBeenCalledWith(expect.stringContaining("private test marker"));
		servers.push(await startWebServer(path, randomUUID()));
		vi.mocked(openBrowser).mockImplementationOnce(() => {
			throw new Error("private test marker");
		});
		await mode.defaultEditor.onSubmit("/web");
		expect(mode.showError).toHaveBeenLastCalledWith(expect.stringContaining("browser"));
		expect(mode.showError).not.toHaveBeenCalledWith(expect.stringContaining("private test marker"));
		vi.mocked(openBrowser).mockImplementationOnce((_url, onFailure) => onFailure?.());
		await mode.defaultEditor.onSubmit("/web");
		expect(mode.showError).toHaveBeenCalledTimes(3);
		expect(mode.showError).toHaveBeenLastCalledWith(expect.stringContaining("browser"));
	});
});
