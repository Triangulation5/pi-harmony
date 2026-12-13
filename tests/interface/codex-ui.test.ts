import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { ToolExecutionComponent, UserMessageComponent, initTheme } from "@earendil-works/pi-coding-agent";
import { loadPiExtension } from "../helpers/load-pi-extension.ts";

test("Codex UI installs Pi's built-in tool renderers when selected", async () => {
	const originalCwd = process.cwd();
	const originalAgentDir = process.env.PI_CODING_AGENT_DIR;
	const dir = mkdtempSync(join(tmpdir(), "pi-harmony-codex-ui-"));
	const agentDir = join(dir, "agent");
	try {
		process.chdir(dir);
		process.env.PI_CODING_AGENT_DIR = agentDir;
		mkdirSync(agentDir, { recursive: true });
		writeFileSync(join(agentDir, "settings.json"), JSON.stringify({ uiStyle: "codex" }));

		const fakePi: any = {
			on() {},
			registerTool() {},
			registerCommand() {},
			registerShortcut() {},
			registerFlag() {},
			getFlag() {},
			registerMessageRenderer() {},
			registerMarkdownTransformer() {},
			registerEntryRenderer() {},
			registerToolRenderer() {},
			getCommands: () => [],
			events: { on() {}, emit() {} },
		};
		const initTools = await loadPiExtension<(pi: any) => void>(
			new URL("../../extensions/index.ts", import.meta.url),
		);
		await initTools(fakePi);

		const renderer = (ToolExecutionComponent.prototype as any).getCallRenderer.call({ toolName: "read" });
		assert.equal(typeof renderer, "function", "Codex mode should install a renderer for Pi's built-in tools");
	} finally {
		process.chdir(originalCwd);
		if (originalAgentDir === undefined) delete process.env.PI_CODING_AGENT_DIR;
		else process.env.PI_CODING_AGENT_DIR = originalAgentDir;
		rmSync(dir, { recursive: true, force: true });
	}
});

test("Codex UI renders the submitted user prompt like Pi default (no tab-like pad)", async () => {
	const originalCwd = process.cwd();
	const originalAgentDir = process.env.PI_CODING_AGENT_DIR;
	const dir = mkdtempSync(join(tmpdir(), "pi-harmony-codex-user-prompt-"));
	const agentDir = join(dir, "agent");
	try {
		process.chdir(dir);
		process.env.PI_CODING_AGENT_DIR = agentDir;
		mkdirSync(agentDir, { recursive: true });
		writeFileSync(join(agentDir, "settings.json"), JSON.stringify({ uiStyle: "codex" }));
		initTheme("dark");

		const fakePi: any = {
			on() {},
			registerTool() {},
			registerCommand() {},
			registerShortcut() {},
			registerFlag() {},
			getFlag() {},
			registerMessageRenderer() {},
			registerMarkdownTransformer() {},
			registerEntryRenderer() {},
			registerToolRenderer() {},
			getCommands: () => [],
			events: { on() {}, emit() {} },
		};
		const initTools = await loadPiExtension<(pi: any) => void>(
			new URL("../../extensions/index.ts", import.meta.url),
		);
		await initTools(fakePi);

		const component = new UserMessageComponent("hello world");
		assert.equal((component as any).outputPad, 1, "Codex mode must not raise the user prompt pad to the Claude 3-column pad");
		const plain = component.render(40).map((line) => line.replace(/\x1b\[[0-9;]*m/g, ""));
		assert.ok(plain.some((line) => line.startsWith(" hello world")), `expected default 1-space pad, got ${JSON.stringify(plain)}`);
		assert.ok(!plain.some((line) => line.includes("❯")), "Codex mode must not draw the Claude ❯ prompt marker");
	} finally {
		process.chdir(originalCwd);
		if (originalAgentDir === undefined) delete process.env.PI_CODING_AGENT_DIR;
		else process.env.PI_CODING_AGENT_DIR = originalAgentDir;
		rmSync(dir, { recursive: true, force: true });
	}
});
