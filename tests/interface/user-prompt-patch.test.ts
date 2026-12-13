import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { UserMessageComponent, initTheme } from "@earendil-works/pi-coding-agent";
import { createMessageRenderPatches } from "../../extensions/terminal/messages/render-patches.ts";
import { loadPiExtension } from "../helpers/load-pi-extension.ts";

test("package.json pi.extensions uses TypeScript entrypoints for jiti module aliasing", () => {
	const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8"));
	const extensions: string[] = pkg?.pi?.extensions ?? [];
	assert.ok(extensions.length > 0);
	for (const entry of extensions) {
		assert.ok(entry.endsWith(".ts"), `expected .ts entrypoint so pi uses jiti aliases, got ${entry}`);
	}
});

test("UserMessageComponent renders prompt marker and background band after extension init", async () => {
	const originalCwd = process.cwd();
	const originalAgentDir = process.env.PI_CODING_AGENT_DIR;
	const dir = mkdtempSync(join(tmpdir(), "pi-harmony-user-prompt-"));
	try {
		process.chdir(dir);
		process.env.PI_CODING_AGENT_DIR = join(dir, "agent");
		initTheme("dark");
		const fakePi: any = {
			on() {},
			registerTool() {},
			registerCommand() {},
			registerShortcut() {},
			registerMessageRenderer() {},
			getCommands() {
				return [];
			},
			events: { on() {}, emit() {} },
		};
		const initTools = await loadPiExtension<(pi: any) => void>(
			new URL("../../extensions/index.ts", import.meta.url),
		);
		await initTools(fakePi);

		const component = new UserMessageComponent("hello world");
		const lines = component.render(40);
		assert.ok(lines.length > 0);
		assert.ok(lines.some((line) => line.includes("❯")), "expected ❯ prompt marker in rendered user prompt");
		assert.ok(lines.some((line) => /\x1b\[48;2;\d+;\d+;\d+m/.test(line)), "expected RGB background band on user prompt");
	} finally {
		process.chdir(originalCwd);
		if (originalAgentDir === undefined) delete process.env.PI_CODING_AGENT_DIR;
		else process.env.PI_CODING_AGENT_DIR = originalAgentDir;
		rmSync(dir, { recursive: true, force: true });
	}
});

test("prompt marker editor falls back to the default (Codex/default) prompt box when Claude UI is off", () => {
	initTheme("dark");
	let claude = true;
	const patches = createMessageRenderPatches({
		promptEditorPatchFlag: Symbol("test-prompt-editor"),
		claudeUiEnabled: () => claude,
		chromeAnsi: () => "\x1b[90m",
		copySkip: (text: string) => text,
		getGlobalPiTheme: () => ({}),
	} as any);

	const editor: any = {
		paddingX: 0,
		render: (_width: number) => ["border", "   typed text", "border"],
	};
	let installedFactory: any;
	patches.installPromptMarkerEditor({
		ui: {
			getEditorComponent: () => () => editor,
			setEditorComponent: (factory: any) => { installedFactory = factory; },
		},
	});
	assert.equal(typeof installedFactory, "function", "expected the prompt editor factory to be installed in Claude mode");
	const wrapped = installedFactory({}, {}, {});
	assert.equal(wrapped, editor);

	const claudeLines = editor.render(40);
	assert.equal(editor.paddingX, 3, "Claude mode pads the prompt box for the ❯ marker");
	assert.ok(claudeLines[1].includes("❯"), `expected ❯ marker in Claude mode, got ${JSON.stringify(claudeLines)}`);

	claude = false;
	const defaultLines = editor.render(40);
	assert.equal(editor.paddingX, 0, "Codex/default mode must restore the host editor padding (no tab-like pad)");
	assert.ok(!defaultLines[1].includes("❯"), `expected Pi's default prompt box in Codex/default mode, got ${JSON.stringify(defaultLines)}`);
});
