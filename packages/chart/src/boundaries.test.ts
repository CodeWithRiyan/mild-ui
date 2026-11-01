// Layering guard for @mild-ui/chart: the controller in src/core drives MapLibre for both frameworks,
// so it must not import either of them, and the React and Vue entries must not know each other.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const sourceRoot = dirname(fileURLToPath(import.meta.url));
const TEST_FILE = /\.test\.tsx?$/;
const IMPORT = /(?:from|import\()\s*["']([^"']+)["']/g;
const ANY_TYPE = /(?<![\w$.])any(?![\w$])/;

function sourcesIn(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return entry === "test-utils" ? [] : sourcesIn(path);
    return /\.tsx?$/.test(entry) && !TEST_FILE.test(entry) && entry !== "test-setup.ts"
      ? [path]
      : [];
  });
}

const importsOf = (file: string): string[] =>
  [...readFileSync(file, "utf8").matchAll(IMPORT)].map((match) => match[1] ?? "");

describe("@mild-ui/chart layering", () => {
  const forbidden: Array<[string, RegExp]> = [
    ["core", /^(react|react-dom|vue)(\/|$)/],
    ["react", /^vue(\/|$)/],
    ["vue", /^(react|react-dom)(\/|$)/],
  ];

  it.each(forbidden)("src/%s imports no forbidden framework", (folder, pattern) => {
    const files = sourcesIn(join(sourceRoot, folder));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      expect(
        importsOf(file).filter((specifier) => pattern.test(specifier)),
        file,
      ).toEqual([]);
    }
  });

  it("the React and Vue entries do not import each other", () => {
    for (const file of sourcesIn(join(sourceRoot, "react"))) {
      expect(
        importsOf(file).filter((specifier) => specifier.includes("/vue/")),
        file,
      ).toEqual([]);
    }
    for (const file of sourcesIn(join(sourceRoot, "vue"))) {
      expect(
        importsOf(file).filter((specifier) => specifier.includes("/react/")),
        file,
      ).toEqual([]);
    }
  });

  it("uses no `any` in the sources", () => {
    for (const file of sourcesIn(sourceRoot)) {
      const code = readFileSync(file, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/(^|[^:\\])\/\/.*$/gm, "$1")
        .replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '""');
      expect(ANY_TYPE.test(code), file).toBe(false);
    }
  });
});
