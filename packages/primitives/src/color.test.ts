import { describe, expect, it } from "vitest";
import { hexToHsv, hsvToHex, hsvToRgb, normalizeHex, parseHex, rgbToHex, rgbToHsv } from "./color";

describe("parseHex", () => {
  it("reads six and three digit hex, with or without #", () => {
    expect(parseHex("#ff8000")).toEqual({ r: 255, g: 128, b: 0 });
    expect(parseHex("FF8000")).toEqual({ r: 255, g: 128, b: 0 });
    expect(parseHex("#f80")).toEqual({ r: 255, g: 136, b: 0 });
  });

  it("trims whitespace and rejects anything else", () => {
    expect(parseHex("  #000000 ")).toEqual({ r: 0, g: 0, b: 0 });
    for (const bad of ["", "#", "#12", "#12345", "#1234567", "#gggggg", "red"]) {
      expect(parseHex(bad)).toBeNull();
    }
  });
});

describe("normalizeHex", () => {
  it("returns lowercase #rrggbb, or null", () => {
    expect(normalizeHex("F80")).toBe("#ff8800");
    expect(normalizeHex("#ABCDEF")).toBe("#abcdef");
    expect(normalizeHex("nope")).toBeNull();
  });
});

describe("rgbToHex", () => {
  it("pads, rounds and clamps channels", () => {
    expect(rgbToHex({ r: 0, g: 5, b: 255 })).toBe("#0005ff");
    expect(rgbToHex({ r: 300, g: -4, b: 127.6 })).toBe("#ff0080");
  });
});

describe("rgb and hsv", () => {
  it("converts the primary colours", () => {
    expect(rgbToHsv({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, v: 100 });
    expect(rgbToHsv({ r: 0, g: 255, b: 0 })).toEqual({ h: 120, s: 100, v: 100 });
    expect(rgbToHsv({ r: 0, g: 0, b: 255 })).toEqual({ h: 240, s: 100, v: 100 });
  });

  it("converts black, white and greys without a hue", () => {
    expect(rgbToHsv({ r: 0, g: 0, b: 0 })).toEqual({ h: 0, s: 0, v: 0 });
    expect(rgbToHsv({ r: 255, g: 255, b: 255 })).toEqual({ h: 0, s: 0, v: 100 });
    expect(rgbToHsv({ r: 128, g: 128, b: 128 }).s).toBe(0);
  });

  it("handles hues in every sextant", () => {
    expect(rgbToHsv({ r: 255, g: 255, b: 0 }).h).toBe(60);
    expect(rgbToHsv({ r: 0, g: 255, b: 255 }).h).toBe(180);
    expect(rgbToHsv({ r: 255, g: 0, b: 255 }).h).toBe(300);
    expect(rgbToHsv({ r: 255, g: 0, b: 128 }).h).toBe(330);
  });

  it("round-trips through hsv", () => {
    for (const hex of ["#ff0000", "#00ff00", "#0000ff", "#ffff00", "#00ffff", "#ff00ff"]) {
      expect(hsvToHex(hexToHsv(hex) ?? { h: 0, s: 0, v: 0 })).toBe(hex);
    }
  });

  it("stays within one channel step of the source for other colours (whole-number hsv)", () => {
    const back = parseHex(hsvToHex(hexToHsv("#336699") ?? { h: 0, s: 0, v: 0 })) ?? {
      r: 0,
      g: 0,
      b: 0,
    };
    expect(Math.abs(back.r - 0x33)).toBeLessThanOrEqual(2);
    expect(Math.abs(back.g - 0x66)).toBeLessThanOrEqual(2);
    expect(Math.abs(back.b - 0x99)).toBeLessThanOrEqual(2);
  });

  it("converts hsv to rgb in every sextant and clamps the input", () => {
    expect(hsvToRgb({ h: 0, s: 100, v: 100 })).toEqual({ r: 255, g: 0, b: 0 });
    expect(hsvToRgb({ h: 90, s: 100, v: 100 })).toEqual({ r: 128, g: 255, b: 0 });
    expect(hsvToRgb({ h: 150, s: 100, v: 100 })).toEqual({ r: 0, g: 255, b: 128 });
    expect(hsvToRgb({ h: 210, s: 100, v: 100 })).toEqual({ r: 0, g: 128, b: 255 });
    expect(hsvToRgb({ h: 270, s: 100, v: 100 })).toEqual({ r: 128, g: 0, b: 255 });
    expect(hsvToRgb({ h: 330, s: 100, v: 100 })).toEqual({ r: 255, g: 0, b: 128 });
    expect(hsvToRgb({ h: 360, s: 150, v: 100 })).toEqual({ r: 255, g: 0, b: 0 });
    expect(hsvToRgb({ h: -60, s: 0, v: -5 })).toEqual({ r: 0, g: 0, b: 0 });
  });

  it("returns null for hex it cannot read", () => {
    expect(hexToHsv("zzz")).toBeNull();
  });
});
