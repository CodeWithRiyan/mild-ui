import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { transformSource } from "./migrate-1.0.mjs";

const fixtures = join(dirname(fileURLToPath(import.meta.url)), "__fixtures__");
const read = (name: string): string => readFileSync(join(fixtures, name), "utf8");

describe("migrate-1.0 codemod", () => {
  it.each([
    ["theme-provider", "tsx"],
    ["field", "tsx"],
    ["tokens", "scss"],
  ])("turns the %s before-fixture into the after-fixture", (name, extension) => {
    const result = transformSource(read(`${name}.before.${extension}`), `x.${extension}`);
    expect(result.output).toBe(read(`${name}.after.${extension}`));
    expect(result.changes.length).toBeGreaterThan(0);
  });

  it("is idempotent: running it on its own output changes nothing", () => {
    for (const [name, extension] of [
      ["theme-provider", "tsx"],
      ["field", "tsx"],
      ["tokens", "scss"],
    ]) {
      const after = read(`${name}.after.${extension}`);
      const again = transformSource(after, `x.${extension}`);
      expect(again.output).toBe(after);
      expect(again.changes).toEqual([]);
    }
  });

  it("leaves a controlled ThemeProvider alone", () => {
    const source = `import { ThemeProvider } from "@mild-ui/react";\nconst a = <ThemeProvider colorMode={m} onColorModeChange={f} />;\n`;
    expect(transformSource(source, "a.tsx").output).toBe(source);
  });

  it("ignores components that do not come from @mild-ui/react", () => {
    const source = `import { ThemeProvider, Field } from "other-lib";\nconst a = <ThemeProvider colorMode="dark"><Field /></ThemeProvider>;\n`;
    expect(transformSource(source, "a.tsx").output).toBe(source);
  });

  it("follows an aliased ThemeProvider import", () => {
    const source = `import { ThemeProvider as Theme } from "@mild-ui/react";\nconst a = <Theme colorMode="dark" />;\n`;
    expect(transformSource(source, "a.tsx").output).toContain("defaultColorMode=");
  });

  it("does not rewrite Field when FormField is already imported, and says so", () => {
    const source = `import { Field, FormField } from "@mild-ui/react";\nconst a = <Field />;\n`;
    const result = transformSource(source, "a.tsx");
    expect(result.output).toBe(source);
    expect(result.manual[0]).toContain("both imported");
  });

  it("reports ambiguous spacing/fraction variables instead of rewriting them", () => {
    const result = transformSource("a { width: var(--mild-space-3-5); }", "a.css");
    expect(result.output).toBe("a { width: var(--mild-space-3-5); }");
    expect(result.manual[0]).toContain("--mild-space-3-5");
  });

  it("rewrites CSS variable names inside TypeScript strings too", () => {
    const result = transformSource(`const w = "var(--mild-space-1-3)";`, "a.ts");
    expect(result.output).toBe(`const w = "var(--mild-dimension-1-3)";`);
  });

  it("leaves files of unknown type to the text rewrite only", () => {
    const result = transformSource("--mild-colors-gray-100", "notes.txt");
    expect(result.output).toBe("--mild-color-gray-100");
  });
});
