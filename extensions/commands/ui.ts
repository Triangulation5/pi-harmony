import { readMergedSettings } from "../../settings/store.ts";
import { readSpinnerSettings } from "../terminal/animations/spinner-settings.ts";

export interface UICommandDependencies {
	readSettings: () => any;
	readMergedSettings: () => any;
	writeSettingsKey: (key: string, value: unknown) => void;
	claudeUiEnabled: () => boolean;
}

const UI_MODES = ["default", "transparent", "outlines", "claude", "codex", "sweep"] as const;
const TOOL_BOOL_MODES = ["on", "off", "toggle", "status"] as const;
const UI_SUBCOMMANDS = ["claude", "codex", "sweep", "status"] as const;
const UI_STYLE_KEYS = ["uiStyle", "claudeUi", "spinnerStyle"] as const;

const booleanMode = (raw: string | undefined, current: boolean): boolean | "status" | undefined => {
	const mode = raw || "toggle";
	if (mode === "on") return true;
	if (mode === "off") return false;
	if (mode === "toggle") return !current;
	if (mode === "status") return "status";
	return undefined;
};

export function registerUICommand(pi: any, deps: UICommandDependencies): void {
	const { readSettings, readMergedSettings, writeSettingsKey, claudeUiEnabled } = deps;
	
	pi.registerCommand("ui", {
		description: "Configure UI styles: Claude Code, Codex, and spinner animations",
		getArgumentCompletions(prefix: string) {
			const parts = prefix.trimStart().split(/\s+/);
			const first = parts[0] ?? "";
			
			if (parts.length <= 1) {
				return UI_SUBCOMMANDS
					.filter((m) => m.startsWith(first))
					.map((m) => ({
						value: m,
						label: m,
						description: `Configure UI style: ${m}`
					}));
			}
			
			if (["claude", "codex", "sweep"].includes(first)) {
				const second = parts[1] ?? "";
				return TOOL_BOOL_MODES
					.filter((mode) => mode.startsWith(second))
					.map((mode) => ({
						value: `${first} ${mode}`,
						label: mode,
						description: `${mode} the ${first} UI style`
					}));
			}
			
			return [];
		},
		async handler(args: string, ctx: any) {
			const parts = args.trim().toLowerCase().split(/\s+/).filter(Boolean);
			const sub = parts[0] ?? "";
			const subArg = parts[1] ?? "";
			
			if (!sub) {
				// Show UI status
				if (ctx.hasUI) {
					ctx.ui.notify([
						"Current UI configuration:",
						`Style: ${readMergedSettings().uiStyle || "default"}`,
						`Claude UI: ${claudeUiEnabled() ? "on" : "off"}`,
						`Spinner Style: ${readSpinnerSettings().style || "asterisk"}`,
						`Startup Animation: ${readSettings().startupAnimation ? String(readSettings().startupAnimation === true ? "tetris" : readSettings().startupAnimation) : "off"}`,
						`Todo: ${readMergedSettings().todoEnabled === true ? "on" : "off"}`,
						"",
						"Manage UI styles with:",
						"  /tools ui claude on|off|toggle|status",
						"  /tools ui codex on|off|toggle|status",
						"  /tools ui sweep on|off|toggle|status",
						"  /spinner style ..."
					].join("\n"), "info");
				}
				return;
			}
			
			if (sub === "status") {
				if (ctx.hasUI) {
					ctx.ui.notify([
						`UI Style: ${readMergedSettings().uiStyle || "default"}`,
						`Claude UI: ${claudeUiEnabled() ? "on" : "off"}`,
						`Spinner Style: ${readSpinnerSettings().style || "asterisk"}`,
						`Startup Animation: ${readSettings().startupAnimation ? String(readSettings().startupAnimation === true ? "tetris" : readSettings().startupAnimation) : "off"}`,
						`Todo: ${readMergedSettings().todoEnabled === true ? "on" : "off"}`,
						"",
						"Manage UI styles with:",
						"  /tools ui claude on|off|toggle|status",
						"  /tools ui codex on|off|toggle|status",
						"  /tools ui sweep on|off|toggle|status",
						"  /spinner style ..."
					].join("\n"), "info");
				}
				return;
			}
			
			if (["claude", "codex", "sweep"].includes(sub)) {
				const current = sub === "claude"
					? claudeUiEnabled()
					: sub === "codex"
						? readMergedSettings().uiStyle === "codex"
						: readMergedSettings().spinnerStyle === "sweep";
				const next = booleanMode(subArg, current);
				
				if (next === "status") {
					if (ctx.hasUI) {
						ctx.ui.notify(`UI style: ${sub} = ${current ? "on" : "off"}`, "info");
					}
					return;
				}
				
				if (next === undefined) {
					if (ctx.hasUI) ctx.ui.notify(`Usage: /tools ui ${sub} on|off|toggle|status`, "error");
					return;
				}
				
				if (sub === "claude") writeSettingsKey("claudeUi", next);
				if (sub === "codex") writeSettingsKey("uiStyle", next);
				if (sub === "sweep") writeSettingsKey("spinnerStyle", next);
				
				if (ctx.hasUI) {
					ctx.ui.notify(`UI style: ${sub} → ${next ? "on" : "off"}`, "info");
				}
				return;
			}
			
			if (sub === "tools") {
				if (ctx.hasUI) ctx.ui.notify("Use /tools for tool management; /tools ui for UI styles", "info");
				return;
			}
			
			if (ctx.hasUI) ctx.ui.notify(`Unknown /tools ui subcommand "${sub}". Try: status, claude, codex, sweep`, "error");
		},
	});
}
