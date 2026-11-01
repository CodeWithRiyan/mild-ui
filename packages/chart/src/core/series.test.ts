import { describe, expect, it } from "vitest";
import { MAX_SERIES } from "./defaults";
import { hasChartValues, normalizeChartData } from "./series";

describe("normalizeChartData", () => {
  it("keeps at most four series and reports how many were dropped", () => {
    const series = Array.from({ length: 6 }, (_, index) => ({
      name: `S${index}`,
      values: [index],
    }));
    const data = normalizeChartData(["a"], series);
    expect(data.series).toHaveLength(MAX_SERIES);
    expect(data.droppedSeries).toBe(2);
  });

  it("pads short series with gaps and trims long ones to the category count", () => {
    const data = normalizeChartData(
      ["a", "b", "c"],
      [
        { name: "short", values: [1] },
        { name: "long", values: [1, 2, 3, 4, 5] },
      ],
    );
    expect(data.series[0]?.values).toEqual([1, null, null]);
    expect(data.series[1]?.values).toEqual([1, 2, 3]);
  });

  it("turns non-finite numbers into gaps", () => {
    const data = normalizeChartData(["a", "b", "c"], [{ name: "s", values: [NaN, Infinity, 2] }]);
    expect(data.series[0]?.values).toEqual([null, null, 2]);
  });

  it("gives every series a unique id, keeping the ones supplied", () => {
    const data = normalizeChartData(
      ["a"],
      [
        { id: "x", name: "one", values: [1] },
        { id: "x", name: "two", values: [1] },
        { name: "three", values: [1] },
      ],
    );
    expect(new Set(data.series.map((entry) => entry.id)).size).toBe(3);
    expect(data.series[0]?.id).toBe("x");
  });

  it("does not mutate its input", () => {
    const series = [{ name: "s", values: [1] }];
    normalizeChartData(["a", "b"], series);
    expect(series[0]?.values).toEqual([1]);
  });
});

describe("hasChartValues", () => {
  it("is false without categories, series or any finite value", () => {
    expect(hasChartValues(normalizeChartData([], [{ name: "s", values: [] }]))).toBe(false);
    expect(hasChartValues(normalizeChartData(["a"], []))).toBe(false);
    expect(hasChartValues(normalizeChartData(["a"], [{ name: "s", values: [null] }]))).toBe(false);
    expect(hasChartValues(normalizeChartData(["a"], [{ name: "s", values: [0] }]))).toBe(true);
  });
});
