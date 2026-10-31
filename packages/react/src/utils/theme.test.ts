import { describe, expect, it } from "vitest";
import {
  applyCSSProperties,
  defaultTheme,
  generateCSSProperties,
  getThemeColor,
  mergeThemes,
} from "./theme";

describe("mergeThemes", () => {
  it("merges each section one level deep over the default theme", () => {
    const merged = mergeThemes({ space: { "4": "20px" } });
    expect(merged.space["4"]).toBe("20px");
    expect(merged.space["8"]).toBe(defaultTheme.space["8"]);
    expect(merged.colors).toEqual(defaultTheme.colors);
  });

  it("applies later themes over earlier ones and replaces scalar values", () => {
    const merged = mergeThemes({ colorMode: "dark" }, { colorMode: "light" });
    expect(merged.colorMode).toBe("light");
  });

  it("ignores undefined values and missing themes", () => {
    const merged = mergeThemes({ colorMode: undefined }, undefined as never);
    expect(merged.colorMode).toBe(defaultTheme.colorMode);
  });
});

describe("generateCSSProperties", () => {
  it("names flat and nested values like the core tokens", () => {
    const properties = generateCSSProperties({
      space: { "4": "1rem" },
      colors: { primary: { "500": "#123456" } },
    });
    expect(properties).toEqual({
      "--mild-space-4": "1rem",
      "--mild-color-primary-500": "#123456",
    });
  });

  it("uses a custom prefix and skips sections that are absent", () => {
    expect(generateCSSProperties({ radii: { lg: "8px" } }, "x")).toEqual({
      "--x-radius-lg": "8px",
    });
    expect(generateCSSProperties({})).toEqual({});
  });
});

describe("applyCSSProperties", () => {
  it("sets the properties on <html> and returns a function that removes them", () => {
    const remove = applyCSSProperties({ "--mild-space-4": "2rem" });
    expect(document.documentElement.style.getPropertyValue("--mild-space-4")).toBe("2rem");
    remove();
    expect(document.documentElement.style.getPropertyValue("--mild-space-4")).toBe("");
  });
});

describe("getThemeColor", () => {
  const theme = mergeThemes({ colors: { brand: { "500": "#abcdef" }, ink: "#000000" } });

  it("resolves a dotted path to its value", () => {
    expect(getThemeColor(theme, "brand.500")).toBe("#abcdef");
    expect(getThemeColor(theme, "ink")).toBe("#000000");
  });

  it("returns the path itself when it cannot be resolved", () => {
    expect(getThemeColor(theme, "missing.500")).toBe("missing.500");
    expect(getThemeColor(theme, "ink.500")).toBe("ink.500");
  });

  it("stringifies a non-string value found at the path", () => {
    expect(getThemeColor(theme, "brand")).toBe("[object Object]");
  });
});
