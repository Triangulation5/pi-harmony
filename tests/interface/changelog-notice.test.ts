import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

// Pi core shows "Extension Updates" for changelog entries newer than the
// version recorded in settings (extensionChangelogVersions), then records
// package.json's version -- not the newest heading. So a heading ahead of
// package.json (e.g. an empty "## 1.6.2" while version is 1.6.1) is "new"
// on every launch, forever. These tests pin the invariants core relies on:
// show once for a real release, then stay silent until the next bump.

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf-8")) as { version: string };
const changelog = readFileSync(join(root, "CHANGELOG.md"), "utf-8");

type Entry = { version: [number, number, number]; body: string };

// Mirrors core's parser: a "## " line matching the version regex starts an
// entry; anything else (e.g. "## Pi Harmony 1.0.0") resets it.
function parseChangelog(md: string): Entry[] {
	const entries: Entry[] = [];
	let current: Entry | null = null;
	for (const line of md.split("\n")) {
		if (line.startsWith("## ")) {
			const m = line.match(/##\s+\[?(\d+)\.(\d+)\.(\d+)\]?/);
			current = m ? { version: [Number(m[1]), Number(m[2]), Number(m[3])], body: "" } : null;
			if (current) entries.push(current);
		} else if (current) {
			current.body += `${line}\n`;
		}
	}
	return entries;
}

const cmp = (a: [number, number, number], b: [number, number, number]) =>
	a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
const fmt = (v: [number, number, number]) => v.join(".");
const entries = parseChangelog(changelog);
const pkgMatch = pkg.version.match(/^(\d+)\.(\d+)\.(\d+)/);
assert.ok(pkgMatch, `package.json version not semver-ish: ${pkg.version}`);
const recorded: [number, number, number] = [Number(pkgMatch[1]), Number(pkgMatch[2]), Number(pkgMatch[3])];

test("no changelog entry is newer than package.json version", () => {
	assert.ok(entries.length > 0, "expected parseable changelog entries");
	for (const entry of entries) {
		assert.ok(
			cmp(entry.version, recorded) <= 0,
			`## ${fmt(entry.version)} is ahead of package.json ${pkg.version}: core records ${pkg.version} as seen, so this entry would reappear every launch. Bump package.json in the same commit as a new heading.`,
		);
	}
});

test("already-seen version shows no Extension Updates (simulating core getNewEntries)", () => {
	const fresh = entries.filter((e) => cmp(e.version, recorded) > 0);
	assert.deepEqual(fresh, []);
});

test("every entry has content and the top entry matches package.json", () => {
	for (const entry of entries) {
		assert.ok(entry.body.trim().length > 0, `## ${fmt(entry.version)} is an empty section`);
	}
	assert.equal(fmt(entries[0].version), fmt(recorded));
});
