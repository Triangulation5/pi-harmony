import type { ExtensionAPI, Theme } from "@earendil-works/pi-coding-agent";
import { mixRgb, rgbFgAnsi, type Rgb } from "../themes/theme-colors.ts";

/**
 * Frame-based sweep animation extracted from pi-compact-tools.
 * Creates frames where a proportional highlight sweeps left-to-right across the message.
 * Each frame paints characters with varying strength based on distance from the sweep center.
 *
 * The animation uses theme thinking level colors (thinkingLow, thinkingMedium, etc.)
 * for the sweep base and highlight colors, preserving the original appearance.
 */

export type ThinkingLevel = ReturnType<ExtensionAPI["getThinkingLevel"]>;

const LEVEL_COLOR_KEY: Record<ThinkingLevel, string> = {
	off: "thinkingOff",
	minimal: "thinkingMinimal",
	low: "thinkingLow",
	medium: "thinkingMedium",
	high: "thinkingHigh",
	xhigh: "thinkingXhigh",
	max: "thinkingMax",
};

/** Parse an ANSI color string to RGB. */
function parseAnsiColor(ansi: string): Rgb | null {
	const rgbMatch = ansi.match(/\x1b\[38;2;(\d+);(\d+);(\d+)m/);
	if (rgbMatch) {
		return { r: Number(rgbMatch[1]), g: Number(rgbMatch[2]), b: Number(rgbMatch[3]) };
	}
	const ansiMatch = ansi.match(/\x1b\[38;5;(\d+)m/);
	if (ansiMatch) {
		const n = Number(ansiMatch[1]);
		if (n >= 232) {
			const level = 8 + (n - 232) * 10;
			return { r: level, g: level, b: level };
		}
		if (n === 7 || n === 15) return { r: 204, g: 204, b: 204 };
	}
	return null;
}

/** Derives a color ramp from the theme based on thinking level. */
function progressGlow(theme: Theme, level: ThinkingLevel): { from: Rgb; to: Rgb } | undefined {
	const colorKey = LEVEL_COLOR_KEY[level] ?? "thinkingMedium";
	const ansi = typeof theme.getFgAnsi === "function" ? theme.getFgAnsi(colorKey) : null;
	if (!ansi) return undefined;
	const rgb = parseAnsiColor(ansi);
	if (!rgb) return undefined;

	// Base color is the thinking level color; highlight pushes toward white.
	const to: Rgb = {
		r: Math.min(255, rgb.r * 1.75 + 40),
		g: Math.min(255, rgb.g * 1.75 + 40),
		b: Math.min(255, rgb.b * 1.75 + 40),
	};
	return { from: { r: rgb.r, g: rgb.g, b: rgb.b }, to };
}

/** Proportional sweep half-width: tighter on short labels, wider on long ones. */
export function glowRadius(length: number): number {
	return Math.max(2, Math.min(8, Math.ceil(length / 4)));
}

/** Total frame count for one full sweep cycle of `message`. */
export function sweepFrameCount(message: string): number {
	const length = [...message].length;
	return length === 0 ? 1 : length + glowRadius(length) * 2;
}

/** Paint one glow frame with a sweeping highlight at `frame`. */
export function paintGlowFrame(message: string, frame: number, theme: Theme, level: ThinkingLevel): string {
	const characters = [...message];
	if (characters.length === 0) return "";
	const glow = progressGlow(theme, level);
	if (!glow) {
		const ansi = typeof theme.getFgAnsi === "function" ? theme.getFgAnsi("text") : null;
		return ansi ? `${ansi}${message}\x1b[39m` : message;
	}

	const radius = glowRadius(characters.length);
	// The center slides from -radius to length+radius, so the crest enters and exits cleanly.
	const center = frame % (characters.length + radius * 2) - radius;
	let out = "";
	for (let index = 0; index < characters.length; index++) {
		const distance = Math.abs(index - center);
		const strength = Math.max(0, 1 - distance / radius);
		out += `${rgbFgAnsi(theme, mixRgb(glow.from, glow.to, strength))}${characters[index]}`;
	}
	return `${out}\x1b[39m`;
}

/** Pre-render every frame of a sweep cycle for `message`, cached per palette and level by the caller. */
export function createGlowFrames(message: string, theme: Theme, level: ThinkingLevel): string[] {
	const count = sweepFrameCount(message);
	return Array.from({ length: count }, (_, frame) => paintGlowFrame(message, frame, theme, level));
}
