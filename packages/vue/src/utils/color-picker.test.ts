import { describe, expect, it } from "vitest";
import { HUE_SPECTRUM, resolveHsv } from "./color-picker";

describe("resolveHsv", () => {
  it("keeps the previous hsv while it still describes the colour", () => {
    const grey = { h: 200, s: 0, v: 50 };
    expect(resolveHsv("#808080", grey)).toBe(grey);
  });

  it("derives hsv from the hex when there is no previous or it differs", () => {
    expect(resolveHsv("#ff0000", null)).toEqual({ h: 0, s: 100, v: 100 });
    expect(resolveHsv("#00ff00", { h: 0, s: 100, v: 100 })).toEqual({ h: 120, s: 100, v: 100 });
  });

  it("keeps the previous hsv, or black, for hex it cannot read", () => {
    const previous = { h: 10, s: 20, v: 30 };
    expect(resolveHsv("nope", previous)).toBe(previous);
    expect(resolveHsv("nope", null)).toEqual({ h: 0, s: 0, v: 0 });
  });
});

describe("HUE_SPECTRUM", () => {
  it("runs through every sextant and ends where it began", () => {
    expect(HUE_SPECTRUM).toBe(
      "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)",
    );
  });
});
