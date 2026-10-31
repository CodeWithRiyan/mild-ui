// Guards the built token output: the component tier, z-index tokens and the per-theme CSS must be
// emitted, and every output format is compared to a committed snapshot so a change is never silent.
//
// Run with: pnpm test (builds first). After an intended token change, refresh the snapshots with
// UPDATE_SNAPSHOTS=1 pnpm test and review the diff.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");
const snapshotDir = join(root, "tests/__snapshots__");
const shouldUpdate = process.env.UPDATE_SNAPSHOTS === "1";

const read = (relativePath: string): string => readFileSync(join(distDir, relativePath), "utf8");

const SNAPSHOT_FORMATS = ["tokens.css", "_tokens.scss", "tokens.json", "tokens.ts"] as const;
const THEMES = ["light", "dark", "high-contrast"] as const;

describe("snapshots per output format", () => {
  for (const file of [...SNAPSHOT_FORMATS, ...THEMES.map((theme) => `themes/${theme}.css`)]) {
    it(`${file} matches its snapshot`, () => {
      const snapshotPath = join(snapshotDir, file.replace("/", "__"));
      const actual = read(file);
      if (shouldUpdate || !existsSync(snapshotPath)) {
        mkdirSync(snapshotDir, { recursive: true });
        writeFileSync(snapshotPath, actual);
        if (!shouldUpdate) assert.fail(`Snapshot for ${file} did not exist and was just written`);
        return;
      }
      assert.equal(actual, readFileSync(snapshotPath, "utf8"), `${file} changed; see README`);
    });
  }
});

describe("component tier", () => {
  it("emits tone tokens that reference the palette", () => {
    const css = read("tokens.css");
    assert.match(css, /--mild-tone-danger-500: var\(--mild-color-red-600\);/);
    assert.match(css, /--mild-tone-neutral-100: var\(--mild-color-gray-100\);/);
  });
});

describe("z-index tokens", () => {
  it("emits the layering scale", () => {
    const css = read("tokens.css");
    for (const name of ["raised", "dropdown", "modal", "toast", "tooltip"]) {
      assert.match(css, new RegExp(`--mild-z-${name}: \\d+;`));
    }
  });
});

describe("themes", () => {
  it("emits high-contrast scoped to its data-theme selector", () => {
    const css = read("themes/high-contrast.css");
    assert.match(css, /\[data-theme="high-contrast"\]\s*\{/);
    assert.match(css, /--mild-background: #ffffff;/);
    assert.match(css, /--mild-foreground: #000000;/);
  });
});
