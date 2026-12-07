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

/** Joi's two-row J mark and colored wordmark use the terminal's active color mode. */
export function startupLogo(showGraphic = supportsPiLogo()): string {
	if (agentEdition === "pi") return showGraphic ? piLogoLines().join("\n") : piWordmark();
	const mode = theme.getColorMode();
	const fg = (color: typeof CORAL) => foregroundAnsi(color, mode);
	const wordmark = `${fg(CORAL)}J${RESET}${fg(BLUE)}o${RESET}${fg(YELLOW)}i${RESET}`;
	if (!showGraphic) return wordmark;
	return `${fg(CORAL)}▀▀█${RESET}  ${wordmark}\n${fg(BLUE)}▀▀▀${RESET}`;
}

/** Pair the brand with the version and hints, keeping a readable text-only fallback. */
export function formatStartupBrand(version: string, hints: string, showGraphic = supportsPiLogo()): string {
	const [top, bottom] = startupLogo(showGraphic).split("\n");
	return `${top} ${theme.fg("dim", `v${version}`)}\n${bottom === undefined ? hints : `${bottom} ${hints}`}`;
}
