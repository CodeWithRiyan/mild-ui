import { describe, expect, it } from "vitest";
import {
  ariaAttr,
  cssVar,
  cva,
  dataAttr,
  getColorValue,
  getDimensionValue,
  getRadiusValue,
  getSpacingValue,
  isFractionToken,
  isRadiusToken,
  isSpaceToken,
} from "./styling";

describe("token guards", () => {
  it("recognizes only real tokens", () => {
    expect(isSpaceToken("4")).toBe(true);
    expect(isSpaceToken("1/2")).toBe(false);
    expect(isSpaceToken("toString")).toBe(false);
    expect(isFractionToken("1/2")).toBe(true);
    expect(isFractionToken("4")).toBe(false);
    expect(isRadiusToken("lg")).toBe(true);
    expect(isRadiusToken("huge")).toBe(false);
  });
});

describe("token values", () => {
  it("maps tokens to custom properties with a fallback", () => {
    expect(getSpacingValue("4")).toBe("var(--mild-space-4, 1rem)");
    expect(getRadiusValue("full")).toBe("var(--mild-radius-full, 9999px)");
    expect(getColorValue("primary-500")).toBe("var(--mild-color-primary-500)");
  });

  it("maps spacing tokens to space variables and fractions to dimension variables", () => {
    expect(getDimensionValue("8")).toBe("var(--mild-space-8, 2rem)");
    expect(getDimensionValue("1/2")).toBe("var(--mild-dimension-1-2, 50%)");
    expect(getDimensionValue("full")).toBe("var(--mild-dimension-full, 100%)");
  });
});

describe("attribute helpers", () => {
  it("builds css variable references", () => {
    expect(cssVar("gap")).toBe("var(--mild-gap)");
    expect(cssVar("gap", "4px")).toBe("var(--mild-gap, 4px)");
  });

  it("emits data and aria attributes only when the condition holds", () => {
    expect(dataAttr(true)).toBe("");
    expect(dataAttr(false)).toBeUndefined();
    expect(dataAttr(undefined)).toBeUndefined();
    expect(ariaAttr(true)).toBe(true);
    expect(ariaAttr(undefined)).toBeUndefined();
  });
});

describe("cva", () => {
  const button = cva("btn", {
    variants: { size: { sm: "btn--sm", lg: "btn--lg" }, loading: { true: "btn--loading" } },
    defaultVariants: { size: "sm" },
  });

  it("returns the base class without props or variants", () => {
    expect(button()).toBe("btn");
    expect(cva("plain")({ size: "sm" })).toBe("plain");
  });

  it("adds the class of each selected variant, falling back to the defaults", () => {
    expect(button({})).toBe("btn btn--sm");
    expect(button({ size: "lg", loading: true })).toBe("btn btn--lg btn--loading");
  });

  it("skips variants that are false, unset or unknown", () => {
    expect(button({ loading: false })).toBe("btn btn--sm");
    expect(button({ size: "xl" })).toBe("btn");
  });
});
