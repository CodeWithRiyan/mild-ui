import { afterEach, describe, expect, it, vi } from "vitest";
import { getInitials } from "./avatar";
import { openStreetMapEmbedUrl } from "./map";
import { selectTriggerVariants } from "./select";
import {
  ariaAttr,
  cssVar,
  cva,
  dataAttr,
  getDimensionValue,
  isFractionToken,
  isRadiusToken,
  isSpaceToken,
} from "./styling";
import { applyCSSProperties, defaultTheme, getThemeColor, mergeThemes } from "./theme";

describe("avatar utils", () => {
  it("takes the first letters of the first and last name", () => {
    expect(getInitials("Ada  Lovelace")).toBe("AL");
    expect(getInitials("Ada Byron Lovelace")).toBe("AL");
    expect(getInitials("plato")).toBe("P");
    expect(getInitials("   ")).toBe("");
    expect(getInitials(undefined)).toBe("");
  });
});

describe("map utils", () => {
  it("adds a marker only when asked", () => {
    const place = { latitude: 52.37, longitude: 4.89 };
    expect(openStreetMapEmbedUrl({ ...place, marker: true })).toContain("marker=52.37%2C4.89");
    expect(openStreetMapEmbedUrl(place)).not.toContain("marker=");
  });
});

describe("select utils", () => {
  it("maps size, full width and error onto trigger modifiers", () => {
    expect(selectTriggerVariants({ size: "lg", fullWidth: true, error: true })).toBe(
      "mild-select-trigger mild-select-trigger--lg mild-select-trigger--full-width mild-select-trigger--error",
    );
    expect(selectTriggerVariants({})).toBe("mild-select-trigger mild-select-trigger--md");
  });
});

describe("styling utils", () => {
  it("recognises the token scales", () => {
    expect(isSpaceToken("4")).toBe(true);
    expect(isSpaceToken("1/2")).toBe(false);
    expect(isFractionToken("1/2")).toBe(true);
    expect(isFractionToken("4")).toBe(false);
    expect(isRadiusToken("lg")).toBe(true);
    expect(isRadiusToken("huge")).toBe(false);
  });

  it("maps spacing and fraction dimensions onto their custom properties", () => {
    expect(getDimensionValue("4")).toBe("var(--mild-space-4, 1rem)");
    expect(getDimensionValue("1/2")).toBe("var(--mild-dimension-1-2, 50%)");
  });

  it("builds var() references, data and aria attributes", () => {
    expect(cssVar("space-4")).toBe("var(--mild-space-4)");
    expect(cssVar("space-4", "1rem")).toBe("var(--mild-space-4, 1rem)");
    expect(dataAttr(true)).toBe("");
    expect(dataAttr(false)).toBeUndefined();
    expect(ariaAttr(true)).toBe(true);
    expect(ariaAttr(undefined)).toBeUndefined();
  });

  it("cva picks variant classes from props, then defaults", () => {
    const button = cva("btn", {
      variants: { size: { sm: "btn--sm", lg: "btn--lg" }, block: { true: "btn--block" } },
      defaultVariants: { size: "sm" },
    });
    expect(button()).toBe("btn");
    expect(button({})).toBe("btn btn--sm");
    expect(button({ size: "lg", block: true })).toBe("btn btn--lg btn--block");
    expect(button({ block: false })).toBe("btn btn--sm");
    expect(button({ size: "xl" })).toBe("btn");
    expect(cva("plain")({ size: "lg" })).toBe("plain");
  });
});

describe("theme utils", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("merges sections one level deep and skips missing themes and undefined values", () => {
    const merged = mergeThemes({ colors: { brand: "#123456" } }, undefined as never, {
      colorMode: undefined,
      radii: { lg: "1rem" },
    });
    expect(merged.colors?.brand).toBe("#123456");
    expect(merged.colors?.primary).toEqual(defaultTheme.colors?.primary);
    expect(merged.radii?.lg).toBe("1rem");
    expect(merged.colorMode).toBe(defaultTheme.colorMode);
  });

  it("reads a color by path, or returns the path when there is none", () => {
    expect(getThemeColor(defaultTheme, "primary.500")).toBe("#0ea5e9");
    expect(getThemeColor(defaultTheme, "primary.nope")).toBe("primary.nope");
    expect(getThemeColor({ colors: { brand: "#111" } }, "brand")).toBe("#111");
    expect(getThemeColor({ colors: { level: { x: 0 } } } as never, "level.x")).toBe("level.x");
    expect(getThemeColor({ colors: { level: { x: 5 } } } as never, "level.x")).toBe("5");
  });

  it("does nothing without a document", () => {
    vi.stubGlobal("document", undefined);
    const remove = applyCSSProperties({ "--mild-x": "1" });
    expect(() => remove()).not.toThrow();
  });
});
