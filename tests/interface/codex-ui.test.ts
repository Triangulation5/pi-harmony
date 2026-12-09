import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { ToolExecutionComponent } from "@earendil-works/pi-coding-agent";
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
