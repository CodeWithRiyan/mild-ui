import { describe, expect, it } from "vitest";
import { sliderPercent } from "./slider";

describe("sliderPercent", () => {
  it("places a value between min and max, clamped to the track", () => {
    expect(sliderPercent(25, 0, 100)).toBe(25);
    expect(sliderPercent(-5, 0, 100)).toBe(0);
    expect(sliderPercent(150, 0, 100)).toBe(100);
  });

  it("is 0 when the range is empty or inverted", () => {
    expect(sliderPercent(5, 10, 10)).toBe(0);
    expect(sliderPercent(5, 10, 0)).toBe(0);
  });
});
