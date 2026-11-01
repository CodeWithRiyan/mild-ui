import { describe, expect, it } from "vitest";
import { createNiceScale, extentOf, mapToRange } from "./scale";

describe("createNiceScale", () => {
  it("rounds the extent out to whole steps", () => {
    const scale = createNiceScale(3, 97, 5);
    expect(scale.min).toBe(0);
    expect(scale.max).toBe(100);
    expect(scale.ticks).toEqual([0, 20, 40, 60, 80, 100]);
  });

  it("keeps decimal steps free of float noise", () => {
    expect(createNiceScale(0, 0.7, 5).ticks).toEqual([0, 0.2, 0.4, 0.6, 0.8]);
  });

  it("handles negative extents", () => {
    const scale = createNiceScale(-40, 60, 5);
    expect(scale.ticks[0]).toBe(-40);
    expect(scale.ticks.at(-1)).toBe(60);
    expect(scale.ticks).toContain(0);
  });

  it("widens a flat extent so the axis has a height", () => {
    const scale = createNiceScale(5, 5, 5);
    expect(scale.min).toBeLessThan(5);
    expect(scale.max).toBeGreaterThan(5);
  });

  it("gives an all-zero extent a 0 to 1 axis", () => {
    const scale = createNiceScale(0, 0, 5);
    expect(scale.min).toBe(0);
    expect(scale.max).toBe(1);
  });

  it("covers the whole extent for any step size", () => {
    for (const [min, max] of [
      [0, 1],
      [12, 13],
      [-7, 1234],
      [0.001, 0.004],
      [1e6, 5e6],
    ] as const) {
      const scale = createNiceScale(min, max, 5);
      expect(scale.min).toBeLessThanOrEqual(min);
      expect(scale.max).toBeGreaterThanOrEqual(max);
    }
  });
});

describe("extentOf", () => {
  it("ignores gaps and reports undefined when there is no value", () => {
    expect(extentOf([[1, null, 4], [2]])).toEqual({ min: 1, max: 4 });
    expect(extentOf([[null], []])).toBeUndefined();
  });

  it("can force zero into the extent", () => {
    expect(extentOf([[5, 9]], true)).toEqual({ min: 0, max: 9 });
    expect(extentOf([[-5, -2]], true)).toEqual({ min: -5, max: 0 });
  });
});

describe("mapToRange", () => {
  it("maps linearly, flipping when the range runs downwards", () => {
    const toY = mapToRange({ min: 0, max: 100 }, 200, 0);
    expect(toY(0)).toBe(200);
    expect(toY(50)).toBe(100);
    expect(toY(100)).toBe(0);
  });
});
