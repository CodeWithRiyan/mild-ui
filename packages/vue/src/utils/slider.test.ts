import { describe, expect, it } from "vitest";
import { sliderPercent } from "./slider";

describe("sliderPercent", () => {
  it("maps a value between min and max to a percentage", () => {
    expect(sliderPercent(25, 0, 100)).toBe(25);
    expect(sliderPercent(5, 0, 10)).toBe(50);
  });

  it("clamps to 0-100", () => {
    expect(sliderPercent(-10, 0, 100)).toBe(0);
    expect(sliderPercent(500, 0, 100)).toBe(100);
  });

  it("is 0 when the range is empty or inverted", () => {
    expect(sliderPercent(5, 10, 10)).toBe(0);
    expect(sliderPercent(5, 10, 0)).toBe(0);
  });
});
