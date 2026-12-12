// Joi startup surfaces share a mark and a single, disposable animation clock.
import { open, readdir, stat } from "node:fs/promises";
import { basename, join } from "node:path";
import { isKeyRelease, type TUI, truncateToWidth, visibleWidth } from "@earendil-works/pi-tui";
import { getSessionsDir } from "../../../config.ts";
import { theme } from "../theme/theme.ts";
import { keyDisplayText, keyText } from "./keybinding-hints.ts";
import { joiMark, startupLogo, supportsJoiLogo } from "./pi-logo.ts";
import { ThemedText } from "./themed-text.ts";

interface Project {
	name: string;
	started: number;
}

interface Welcome {
	model: string;
	provider: string;
	context: number;
	skills: number;
	templates: number;
	tokens: number;
	customSessionDir?: string;
}

type StartupUI = Pick<TUI, "showOverlay" | "hasOverlay" | "addInputListener" | "requestRender"> & {
	terminal: { columns: number; rows: number };
};

const fits = (columns: number, rows: number) => columns >= 44 && rows >= 15;
const padLine = (text: string, width: number) => truncateToWidth(text, width, "…", true);
const clean = (text: string) => text.replace(/[\p{Cc}\p{Cf}]/gu, "").trim();
const muted = (text: string) => theme.fg("muted", text);
const accent = (text: string) => theme.fg("accent", text);

export class JoiStartup extends ThemedText {
	private readonly version: string;
	private expanded: boolean;
	private progress = 1;
	private compact?: { width: number; lines: string[] };
	private stop?: () => void;

	constructor(version: string, help: () => string, expanded: boolean) {
		super(help, 1, 0);
		this.version = version;
		this.expanded = expanded;
	}

	setExpanded(value: boolean): void {
		this.expanded = value;
		this.invalidate();
	}

	override invalidate(): void {
		super.invalidate();
		this.compact = undefined;
	}

	override render(width: number): readonly string[] {
		if (this.expanded) return super.render(width);
		if (this.compact?.width !== width) {
			this.compact = { width, lines: headerLines(width, this.version, this.progress) };
		}
		return this.compact.lines;
	}

	dispose(): void {
		this.stop?.();
	}

	start(ui: StartupUI, data?: Welcome): void {
		this.dispose();
		if (this.expanded || ui.hasOverlay()) return;
		const motion = supportsJoiLogo() && !process.env.REDUCE_MOTION;
		let timer: ReturnType<typeof setInterval> | undefined;
		let dismiss: (() => void) | undefined;
		this.stop = () => {
			this.stop = undefined;
			clearInterval(timer);
			dismiss?.();
			this.progress = 1;
			this.invalidate();
		};
		function sweep(frames: number, draw: (progress: number) => void) {
			if (!motion) return;
			let frame = 0;
			draw(0);
			timer = setInterval(() => {
				draw(++frame / frames);
				ui.requestRender();
				if (frame === frames) clearInterval(timer);
			}, 65);
		}
		const showHeader = () => {
			clearInterval(timer);
			dismiss?.();
			dismiss = undefined;
			sweep(5, (progress) => {
				this.progress = progress;
				this.compact = undefined;
			});
		};
		if (!data || !fits(ui.terminal.columns, ui.terminal.rows)) {
			showHeader();
			return;
		}

		let seconds = 30;
		let progress = 1;
		let projects: Project[] | undefined;
		const controller = new AbortController();
		const overlay = ui.showOverlay(
			{
				render: (width) => welcomeLines(width, this.version, data, projects, seconds, progress),
				invalidate() {},
			},
			{ width: 84, visible: fits, nonCapturing: true },
		);
		const remove = ui.addInputListener((input) => {
			// Ignore terminal reports, focus and pointer traffic. The original key or paste continues to the editor.
			if (!isKeyRelease(input) && !/^\x1b(?:\]|\[(?:[IO]|<|\d+;\d+;\d+t|\??[\d;]+[cR]))/.test(input)) showHeader();
			return undefined;
		});
		const countdown = setInterval(() => {
			if (--seconds === 0) showHeader();
			else ui.requestRender();
		}, 1000);
		dismiss = () => {
			controller.abort();
			clearInterval(countdown);
			remove();
			overlay.hide();
		};
		sweep(10, (value) => {
			progress = value;
		});
		void recentProjects(data.customSessionDir, controller.signal).then((result) => {
			if (controller.signal.aborted) return;
			projects = result;
			ui.requestRender();
		});
	}
}

function hints(items: string[][], width: number): string {
	const divider = theme.fg("dim", "  ·  ");
	let line = "";
	for (const [key, label] of items) {
		if (!key) continue;
		const next = (line ? line + divider : "") + accent(key) + muted(` ${label}`);
		if (visibleWidth(next) <= width) line = next;
	}
	return line;
}

function headerLines(width: number, version: string, progress: number): string[] {
	const graphic = width >= 32 && supportsJoiLogo();
	const [top, bottom] = startupLogo(graphic, progress).split("\n");
	const padding = width < 16 ? "" : " ";
	const available = width - padding.length * 2 - (graphic ? 8 : 0);
	const more = [keyText("app.tools.expand"), "more"];
	const keys = [
		[keyText("app.interrupt"), "interrupt"],
		["/", "commands"],
		["!", "bash"],
		[[keyText("app.clear"), keyText("app.exit")].filter(Boolean).join("/"), "clear/exit"],
	];
	const help = hints([more], available);
	const shortcuts = hints(keys, available - (help ? visibleWidth(help) + 5 : 0));
	const line = shortcuts && help ? shortcuts + theme.fg("dim", "  ·  ") + help : shortcuts || help;
	return [
		padLine(padding + top + muted(`  v${version}`), width),
		padLine(padding + (bottom ? `${bottom} ` : "") + line, width),
	];
}

export function welcomeLines(
	width: number,
	version: string,
	data: Welcome,
	projects: Project[] | undefined,
	seconds: number,
	progress: number,
): string[] {
	const edge = (s: string) => theme.fg("borderMuted", s);
	const inside = width - 6;
	const wide = width >= 68;
	const column = wide ? 26 : 0;
	const right = inside - column;
	const center = (s: string, space: number) => " ".repeat(Math.max(0, Math.floor((space - visibleWidth(s)) / 2))) + s;
	const model = clean(data.model);
	const provider = data.provider.startsWith("joi-network:") ? "Joi network" : clean(data.provider);
	const logo = wide && supportsJoiLogo() ? joiMark("large", progress) : ["", "", theme.bold("Joi"), "", ""];
	const left = [...logo, "", theme.bold(model), muted(provider)];
	const row = (line = "") => `${edge("│")}  ${padLine(line, inside)}  ${edge("│")}`;
	const count = (n: number, label: string) => accent(String(n)) + muted(` ${label}${n === 1 ? "" : "s"}`);
	const tokens = data.tokens < 1000 ? String(data.tokens) : `${(data.tokens / 1000).toFixed(1)}k`;
	const gap = edge("  ·  ");
	const title = !wide && supportsJoiLogo() ? joiMark("compact", progress) : undefined;
	const body = [
		(title ? `${title[0]}  ` : "") + theme.bold("Welcome back"),
		...(!wide ? [(title ? `${title[1]}  ` : "") + theme.bold(model) + gap + muted(provider)] : []),
		count(data.context, "context file") + gap + count(data.skills, "skill"),
		count(data.templates, "template") + gap + muted(`≈${tokens} tokens`),
		...(wide ? [""] : []),
		theme.bold("Recent projects"),
	];
	for (let i = 0; i < 3; i++) {
		const project = projects?.[i];
		if (!project) {
			body.push(i === 0 ? muted(projects ? "No recent sessions" : "Loading…") : "");
			continue;
		}
		const minutes = Math.max(0, Math.floor((Date.now() - project.started) / 60000));
		const ago =
			minutes < 1
				? "now"
				: minutes < 60
					? `${minutes}m ago`
					: minutes < 1440
						? `${Math.floor(minutes / 60)}h ago`
						: `${Math.floor(minutes / 1440)}d ago`;
		body.push(`${accent(padLine(project.name, right - ago.length - 1))} ${muted(ago)}`);
	}
	const commands = hints(
		[
			["/", "commands"],
			["!", "bash"],
			[keyDisplayText("app.thinking.cycle"), "thinking"],
		],
		inside,
	);
	const heading =
		theme.bold(" Joi ") + edge("─".repeat(Math.max(0, width - version.length - 13))) + muted(` v${version} `);
	const webKeys = hints(
		[
			[keyDisplayText("app.joi.llmSettings"), "LLM settings"],
			[keyDisplayText("app.joi.harness"), "Harness"],
		],
		width - 13,
	);
	const time = `${String(seconds).padStart(2)}s`;
	const links = webKeys ? ` ${webKeys} ` : "";
	const prompt = ` Type to begin  ·  ${time} `;
	const footer = muted(visibleWidth(links) + prompt.length + 8 <= width ? prompt : ` ${time} `);
	return [
		edge("╭──") + padLine(heading, width - 5) + edge("─╮"),
		row(),
		...body.map((text, index) =>
			row((wide ? `${padLine(center(left[index], column - 2), column - 2)}  ` : "") + text),
		),
		row(),
		row(edge("─".repeat(inside))),
		row(center(commands, inside)),
		row(),
		edge("╰──") +
			links +
			edge("─".repeat(width - visibleWidth(links) - visibleWidth(footer) - 6)) +
			footer +
			edge("──╯"),
	];
}

// Session filenames sort by creation time. Bound discovery separately from the full /resume index:
// sample recent project directories, then read only the first 8 KiB of at most twelve files.
async function recentProjects(customDir: string | undefined, signal: AbortSignal): Promise<Project[]> {
	const projects: Project[] = [];
	try {
		const dirs: string[] = [];
		if (customDir) dirs.push(customDir);
		else {
			const root = getSessionsDir();
			const timestamps: { path: string; time: number }[] = [];
			for (const entry of await readdir(root, { withFileTypes: true })) {
				if (signal.aborted) return [];
				if (!entry.isDirectory()) continue;
				const path = join(root, entry.name);
				const info = await stat(path).catch(() => undefined);
				if (info) timestamps.push({ path, time: info.mtimeMs });
			}
			dirs.push(
				...timestamps
					.sort((a, b) => b.time - a.time)
					.slice(0, 32)
					.map((d) => d.path),
			);
		}
		const files: { name: string; path: string }[] = [];
		for (const dir of dirs) {
			if (signal.aborted) return [];
			const names = (await readdir(dir, { withFileTypes: true }).catch(() => []))
				.filter((entry) => entry.isFile() && entry.name.endsWith(".jsonl"))
				.map((entry) => entry.name)
				.sort()
				.reverse();
			for (const name of names.slice(0, customDir ? 12 : 1)) files.push({ name, path: join(dir, name) });
		}
		const seen = new Set<string>();
		const buffer = Buffer.alloc(8192);
		for (const file of files.sort((a, b) => b.name.localeCompare(a.name)).slice(0, 12)) {
			if (signal.aborted || projects.length === 3) break;
			const handle = await open(file.path, "r").catch(() => undefined);
			if (!handle) continue;
			try {
				const { bytesRead } = await handle.read(buffer);
				const header: unknown = JSON.parse(buffer.toString("utf8", 0, bytesRead).split("\n", 1)[0]);
				if (
					!header ||
					typeof header !== "object" ||
					!("type" in header) ||
					header.type !== "session" ||
					!("cwd" in header) ||
					typeof header.cwd !== "string" ||
					!("timestamp" in header) ||
					typeof header.timestamp !== "string"
				)
					continue;
				const name = clean(basename(header.cwd.replaceAll("\\", "/")));
				const started = Date.parse(header.timestamp);
				if (!name || seen.has(name) || !Number.isFinite(started)) continue;
				seen.add(name);
				projects.push({ name, started });
			} catch {
				// A session being written or rotated is not yet a preview candidate.
			} finally {
				await handle.close();
			}
		}
	} catch {
		// New and read-only profiles may not have a sessions directory.
	}
	return projects;
}
