/**
 * Codex UI renderer integration for pi-harmony.
 *
 * Provides `renderCodexToolCall` and `renderCodexToolResult` that wrap the
 * compact-tools Codex rendering for use in the main extension's tool hooks.
 * Enable via `uiStyle: "codex"` in settings (or `/tools ui codex on`).
 */

import type { AgentToolResult, Theme } from "@earendil-works/pi-coding-agent";
import type { Component } from "@earendil-works/pi-tui";
import { renderCodexCall, renderCodexResult, type CodexRowKind } from "./codex-rows.ts";
import { classifyCallStatus, normalizeLineEndings, type RowStatus } from "./core.ts";
import { openExplorations } from "./codex.ts";
import type { RowState, ToolArgs } from "./types.ts";
import {
	countEditChanges,
	getEditDiff,
	getEditPatch,
	getTextResult,
} from "./invocation.ts";
import { toolExpandKey } from "./types.ts";

export type { RowState, ToolArgs, CodexRowKind };
export { openExplorations };

/** Map tool names to the Codex row kind they draw as. */
export function codexRowKind(name: string): CodexRowKind {
	if (name === "bash" || name === "powershell") return "shell";
	if (name === "read" || name === "write" || name === "edit" || name === "grep" || name === "find" || name === "ls") return "file";
	return "custom";
}

/**
 * Build a Codex-style renderCall Component.
 * Call from a tool's `renderCall` hook.
 */
export function buildCodexCall(
	name: string,
	args: ToolArgs,
	theme: Theme,
	ctx: any,
): Component {
	const kind = codexRowKind(name);
	const state: RowState = ctx.state._codexRowState ?? (ctx.state._codexRowState = {});
	ctx.state._codexArgs = args;
	const toolCallId: string = ctx.toolCallId ?? "";
	const expandKey = toolExpandKey(ctx);
	const indicator = () => {
		const phase = ctx.state._codexPhase as RowStatus | undefined ?? "pending";
		// Use the same glyph/phase the compact-tools indicator system uses
		const phaseMap: Record<RowStatus, string> = {
			pending: theme.fg("muted", "⦁"),
			running: theme.fg("muted", "⦁"),
			success: theme.fg("success", "⦁"),
			error: theme.fg("error", "⦁"),
		};
		return phaseMap[phase] ?? theme.fg("muted", "⦁");
	};
	const status = (): RowStatus => ctx.state._codexPhase as RowStatus ?? "pending";

	return renderCodexCall(name, kind, args, theme, state, status, indicator, toolCallId);
}

/**
 * Build a Codex-style renderResult Component.
 * Call from a tool's `renderResult` hook.
 */
export function buildCodexResult(
	name: string,
	args: ToolArgs,
	result: AgentToolResult<unknown>,
	theme: Theme,
	ctx: any,
	expanded: boolean,
	isPartial: boolean,
	completion?: Component,
): Component {
	const kind = codexRowKind(name);
	const state: RowState = ctx.state._codexRowState ?? (ctx.state._codexRowState = {});
	const toolCallId: string = ctx.toolCallId ?? "";
	const expandKey = toolExpandKey(ctx);

	// Sync phase from the result
	const isError = !!ctx.isError;
	const phase = classifyCallStatus(isError, true, !isPartial);
	ctx.state._codexPhase = phase;

	// Sync timing
	if (ctx.state._startedAt !== undefined) state.startedAt = ctx.state._startedAt as number;
	if (ctx.state._endedAt !== undefined) state.endedAt = ctx.state._endedAt as number;
	if (typeof ctx.durationMs === "number") state.durationMs = ctx.durationMs;

	const output = getTextResult(result);
	const isExpandedState = state.expanded === true || expanded;

	return renderCodexResult({
		name,
		kind,
		args,
		result,
		output,
		theme,
		state,
		isError,
		isPartial,
		expanded: isExpandedState,
		toolCallId,
		expandKey,
		completion,
	});
}

/**
 * Update ctx timing on tool execution events.
 * Call from `tool_execution_start` / `tool_execution_end` hooks or equivalent.
 */
export function syncCodexTiming(ctx: any, event: "start" | "end"): void {
	if (!ctx?.state) return;
	if (event === "start") {
		ctx.state._startedAt = Date.now();
		ctx.state._codexPhase = "running";
	} else {
		ctx.state._endedAt = Date.now();
	}
}

/**
 * Update the expanded state on a Codex row's RowState when the user toggles it.
 */
export function syncCodexExpanded(ctx: any, expanded: boolean): void {
	const state: RowState = ctx?.state?._codexRowState;
	if (!state) return;
	state.expanded = expanded;
}
