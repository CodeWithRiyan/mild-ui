// @vitest-environment node
// esbuild needs a real Node environment: jsdom's TextEncoder does not produce a true Uint8Array,
// which esbuild asserts on startup. This file inspects bundles, so it needs no DOM anyway.
/**
 * Guards the promise in the README: importing one primitive pulls in no other.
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
  .filter(
    (file) => file.endsWith(".ts") && !file.endsWith(".test.ts") && !file.endsWith(".bench.ts"),
  )
  .sort();

/**
 * The only module allowed to import anything: the positioner leans on @floating-ui/dom (the
 * single runtime dependency the library allows). It still may not import a sibling primitive.
 */
const ALLOWED_EXTERNALS: Readonly<Record<string, readonly string[]>> = {
  "positioner.ts": ["@floating-ui/dom"],
};

const externalsFor = (entry: string): string[] => [...(ALLOWED_EXTERNALS[entry] ?? [])];

/** Bundles one entry and returns every source file esbuild had to pull in. */
async function bundleInputs(entry: string): Promise<string[]> {
  const result = await build({
    entryPoints: [join(srcDir, entry)],
    bundle: true,
    write: false,
    format: "esm",
    platform: "neutral",
    external: externalsFor(entry),
    metafile: true,
    logLevel: "silent",
  });
  return Object.keys(result.metafile.inputs)
    .map((input) => relative(packageDir, resolve(packageDir, input)))
    .sort();
}

describe("primitive isolation", () => {
  it("ships the documented primitives", () => {
    expect([...primitives].sort()).toEqual(
      [
        "accordion.ts",
        "calendar.ts",
        "carousel.ts",
        "checkbox.ts",
        "color.ts",
        "combobox.ts",
        "command-palette.ts",
        "copy.ts",
        "data-table.ts",
        "dialog.ts",
        "field.ts",
        "file-upload.ts",
        "i18n.ts",
        "listbox.ts",
        "menu.ts",
        "number-input.ts",
        "pagination.ts",
        "pin-input.ts",
        "popover.ts",
        "portal.ts",
        "positioner.ts",
        "radio-group.ts",
        "slider.ts",
        "stepper.ts",
        "switch.ts",
        "tabs.ts",
        "tags.ts",
        "time.ts",
        "toast.ts",
        "toggle-group.ts",
        "tooltip.ts",
        "transfer-list.ts",
        "tree.ts",
        "virtual-list.ts",
      ].sort(),
    );
  });

  it.each(primitives)("%s bundles to exactly one module", async (entry) => {
    const inputs = await bundleInputs(entry);

    expect(inputs).toEqual([join("src", entry)]);
  });

  it.each(primitives)("%s imports nothing but its allowed dependencies", async (entry) => {
    const result = await build({
      entryPoints: [join(srcDir, entry)],
      bundle: false,
      write: false,
      format: "esm",
      platform: "neutral",
      logLevel: "silent",
    });
    const code = result.outputFiles[0].text;

    const imported = [...code.matchAll(/^\s*import\s[^"']*["']([^"']+)["']/gm)].map(
      (match) => match[1],
    );
    expect(imported).toEqual(externalsFor(entry));
    expect(code).not.toMatch(/\brequire\s*\(/);
  });
});
