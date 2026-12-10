// @vitest-environment node
// esbuild needs a real Node environment: jsdom's TextEncoder does not produce a true Uint8Array,
// which esbuild asserts on startup. This file inspects bundles, so it needs no DOM anyway.
/**
 * Guards the promise in the README: importing one primitive pulls in only what it declares.
 * Every primitive is standalone except the overlays, which share the overlay stack (dialog,
 * tooltip, popover, hover card, menu) and the positioner (all but dialog), the number input,
 * which reads and writes numbers with ./intl, the calendar, which names months and days with it,
 * and the combobox, built on ./listbox: DEPENDENCIES below is the whole list.
 *
 * This is not a source-level grep for imports; esbuild bundles each entry for real and reports
 * the module graph it walked (`metafile.inputs`). If checkbox.ts ever imported listbox.ts, or a
 * shared helper module appeared, the input list would grow and these tests would fail.
 */
import { readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { describe, expect, it } from "vitest";

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)));
const packageDir = resolve(srcDir, "..");

const primitives = readdirSync(srcDir)
  .filter((file) => file.endsWith(".ts") && !file.endsWith(".test.ts"))
  .sort();

/** Bundles one entry and returns every source file esbuild had to pull in. */
async function bundleInputs(entry: string): Promise<string[]> {
  const result = await build({
    entryPoints: [join(srcDir, entry)],
    bundle: true,
    write: false,
    format: "esm",
    platform: "neutral",
    metafile: true,
    logLevel: "silent",
  });
  return Object.keys(result.metafile.inputs)
    .map((input) => relative(packageDir, resolve(packageDir, input)))
    .sort();
}

/** The only imports between primitives. */
const DEPENDENCIES: Record<string, string[]> = {
  "calendar.ts": ["intl.ts"],
  "combobox.ts": ["listbox.ts"],
  "dialog.ts": ["overlay-stack.ts"],
  "hover-card.ts": ["overlay-stack.ts", "positioner.ts"],
  "menu.ts": ["overlay-stack.ts", "positioner.ts"],
  "number-input.ts": ["intl.ts"],
  "popover.ts": ["overlay-stack.ts", "positioner.ts"],
  "tooltip.ts": ["overlay-stack.ts", "positioner.ts"],
};

describe("primitive isolation", () => {
  it("ships the twenty-eight documented primitives", () => {
    expect(primitives).toEqual([
      "accordion.ts",
      "calendar.ts",
      "checkbox.ts",
      "clipboard.ts",
      "color-picker.ts",
      "combobox.ts",
      "dialog.ts",
      "field.ts",
      "file-upload.ts",
      "hotkey.ts",
      "hover-card.ts",
      "intl.ts",
      "listbox.ts",
      "menu.ts",
      "number-input.ts",
      "overlay-stack.ts",
      "pin-input.ts",
      "popover.ts",
      "positioner.ts",
      "radio-group.ts",
      "slider.ts",
      "switch.ts",
      "tabs.ts",
      "tags-input.ts",
      "time-field.ts",
      "toast.ts",
      "toggle-group.ts",
      "tooltip.ts",
    ]);
  });

  it.each(primitives)("%s bundles to itself and its declared dependencies only", async (entry) => {
    const inputs = await bundleInputs(entry);

    expect(inputs).toEqual(
      [entry, ...(DEPENDENCIES[entry] ?? [])].map((file) => join("src", file)).sort(),
    );
  });

  it.each(primitives)("%s imports nothing else, with .js specifiers", async (entry) => {
    const result = await build({
      entryPoints: [join(srcDir, entry)],
      bundle: false,
      write: false,
      format: "esm",
      platform: "neutral",
      logLevel: "silent",
    });
    const code = result.outputFiles[0].text;
    const imports = [...code.matchAll(/^\s*import\s[^;]*?from\s*"([^"]+)"/gm)].map((m) => m[1]);

    // Relative and with the .js extension, so the tsc-built dist/ resolves in Node's ESM.
    expect(imports.sort()).toEqual(
      (DEPENDENCIES[entry] ?? []).map((file) => `./${file.replace(/\.ts$/, ".js")}`),
    );
    expect(code).not.toMatch(/\brequire\s*\(/);
  });
});
