import { backgroundAnsi, foregroundAnsi, isAppleTerminalSession, rgbColor } from "@earendil-works/pi-tui";
import { APP_TITLE } from "../../../config.ts";
import { agentEdition } from "../../../joi/edition.ts";
import { theme } from "../theme/theme.ts";

const CORAL = rgbColor(228, 138, 122);
const BLUE = rgbColor(79, 142, 179);
const YELLOW = rgbColor(234, 182, 93);
const RESET = "\x1b[0m";

/**
 * The pi logo: 4 cells wide and 2 lines tall. Each cell shows two square pixels with half blocks:
 *
 *   coral coral coral .
 *   blue  .     coral .
 *   blue  blue  .     yellow
 *   blue  .     .     yellow
 *
 * The brand colors stay fixed across themes; they follow the terminal's color mode.
 */
export function piLogoLines(): [string, string] {
	const mode = theme.getColorMode();
	const fg = (color: typeof CORAL) => foregroundAnsi(color, mode);
	// The fourth cell of the top line is empty, so it is padded to the same width as the bottom line.
	const top = `${fg(CORAL)}${backgroundAnsi(BLUE, mode)}▀${RESET}${fg(CORAL)}▀█${RESET} `;
	const bottom = `${fg(BLUE)}█▀${RESET} ${fg(YELLOW)}█${RESET}`;
	return [top, bottom];
}

/**
 * Whether the terminal renders the half-block logo correctly. Apple Terminal draws gaps between rows and
 * misaligns the half blocks, so it gets the text wordmark instead.
 */
export function supportsPiLogo(): boolean {
	return !isAppleTerminalSession();
}

/** Text fallback for the logo: "Pi" with the logo's coral and yellow. */
export function piWordmark(): string {
	const mode = theme.getColorMode();
	return `${foregroundAnsi(CORAL, mode)}P${RESET}${foregroundAnsi(YELLOW, mode)}i${RESET}`;
}

/** Terminal title follows the edition without changing package or protocol identifiers. */
export function startupTitle(): string {
	return agentEdition === "joi" ? "Joi" : APP_TITLE;
}

const J_MARK = [" ▀▀█ ▀", "▀▄▄▀  "];
const JOI_MARK = [
	"  ▀▀▀██          ▄▄",
	"     ██  ▄████▄    ",
	"     ██ ██    ██ ██",
	"██   ██ ██    ██ ██",
	" ▀███▀   ▀████▀  ██",
];

export function supportsJoiLogo(): boolean {
	return supportsPiLogo() && process.env.TERM !== "dumb" && !process.env.NO_COLOR;
}

/** Both sizes use the same ink gradient. Only the light moves, never the glyphs. */
export function joiMark(size: "compact" | "large", progress = 1): string[] {
	const lines = size === "compact" ? J_MARK : JOI_MARK;
	const width = lines[0].length;
	const light = theme.appearance === "light";
	const start = light ? [40, 98, 167] : [113, 167, 242];
	const end = light ? [17, 121, 111] : [105, 216, 203];
	const dot = light ? [161, 92, 23] : [242, 186, 117];
	const mode = theme.getColorMode();
	const colors = Array.from({ length: width }, (_, x) => {
		const shine = Math.max(0, 1 - Math.abs(x - (progress * (width + 7) - 4)) / 4);
		const channel = (i: number) => {
			const ink =
				x >= width - (size === "compact" ? 1 : 2) ? dot[i] : start[i] + ((end[i] - start[i]) * x) / (width - 1);
			return Math.round(ink + ((light ? 0 : 255) - ink) * shine * 0.8);
		};
		return foregroundAnsi(rgbColor(channel(0), channel(1), channel(2)), mode);
	});
	return lines.map(
		(line, y) =>
			Array.from(line, (cell, x) => {
				if (cell === " ") return cell;
				// Only the dot is amber. The stem of the large i shares the teal of the o.
				return (size === "large" && y > 0 && x >= width - 2 ? colors[width - 3] : colors[x]) + cell;
			}).join("") + RESET,
	);
}

/** Terminal title, setup and the compact header use the same wordmark. */
export function startupLogo(showGraphic = supportsPiLogo(), progress = 1): string {
	if (agentEdition === "pi") return showGraphic ? piLogoLines().join("\n") : piWordmark();
	const wordmark = theme.bold("Joi");
	if (!showGraphic || !supportsJoiLogo()) return wordmark;
	const [top, bottom] = joiMark("compact", progress);
	return `${top}  ${wordmark}\n${bottom} `;
}

/** Pair the brand with the version and hints, keeping a readable text-only fallback. */
export function formatStartupBrand(version: string, hints: string, showGraphic = supportsPiLogo()): string {
	const [top, bottom] = startupLogo(showGraphic).split("\n");
	return `${top} ${theme.fg("dim", `v${version}`)}\n${bottom === undefined ? hints : `${bottom} ${hints}`}`;
}
