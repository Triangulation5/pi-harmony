import type { Theme } from "@earendil-works/pi-coding-agent";

export function paintChrome(theme: Theme, text: string): string {
	return theme.fg("dim", text);
}
