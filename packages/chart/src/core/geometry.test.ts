import { describe, expect, it } from "vitest";
import { VIEWBOX_HEIGHT, VIEWBOX_WIDTH } from "./defaults";
import { buildBarGeometry, buildLineGeometry, markerPath } from "./geometry";
import { normalizeChartData } from "./series";
import type { ChartFormat } from "./chart.types";

const format: ChartFormat = { formatValue: (value) => String(value) };
const categories = ["Jan", "Feb", "Mar", "Apr"];
const data = normalizeChartData(categories, [
  { name: "Sales", values: [10, 20, 15, 40] },
  { name: "Costs", values: [5, null, 12, 8] },
]);

describe("buildLineGeometry", () => {
  const line = buildLineGeometry(data, format);

  it("keeps every point inside the plot area", () => {
    for (const series of line.series) {
      for (const point of series.points) {
        expect(point.x).toBeGreaterThanOrEqual(line.plot.left);
        expect(point.x).toBeLessThanOrEqual(line.plot.right);
        expect(point.y).toBeGreaterThanOrEqual(line.plot.top);
        expect(point.y).toBeLessThanOrEqual(line.plot.bottom);
      }
    }
  });

  it("puts a higher value higher up and later categories further right", () => {
    const [sales] = line.series;
    const first = sales?.points[0];
    const last = sales?.points[3];
    expect(last?.y).toBeLessThan(first?.y ?? 0);
    expect(last?.x).toBeGreaterThan(first?.x ?? 0);
  });

  it("breaks the path at a gap and skips the missing point", () => {
    const costs = line.series[1];
    expect(costs?.points).toHaveLength(3);
    expect(costs?.segments).toHaveLength(2);
    expect(costs?.segments[0]).toMatch(/^M[\d.]+ [\d.]+$/);
  });

  it("draws a continuous series as one path with a line per step", () => {
    const sales = line.series[0];
    expect(sales?.segments).toHaveLength(1);
    expect(sales?.segments[0]?.match(/L/g)).toHaveLength(3);
  });

  it("labels the y axis with formatted nice ticks, top tick highest", () => {
    const labels = line.yTicks.map((tick) => tick.label);
    expect(labels[0]).toBe("0");
    expect(labels.at(-1)).toBe("40");
    expect(line.yTicks[0]?.position).toBeGreaterThan(line.yTicks.at(-1)?.position ?? 0);
  });

  it("labels every category when they fit and thins them when they do not", () => {
    expect(line.xLabels.map((label) => label.text)).toEqual(categories);
    const many = Array.from({ length: 40 }, (_, index) => `C${index}`);
    const crowded = buildLineGeometry(
      normalizeChartData(many, [{ name: "s", values: many.map((_, index) => index) }]),
      format,
    );
    expect(crowded.xLabels.length).toBeLessThan(many.length);
    expect(crowded.xLabels[0]?.text).toBe("C0");
  });

  it("describes each point for the table-free reader", () => {
    expect(line.series[0]?.points[0]?.label).toBe("Sales, Jan: 10");
  });

  it("uses the shared view box", () => {
    expect(line.viewBox).toEqual({ width: VIEWBOX_WIDTH, height: VIEWBOX_HEIGHT });
  });

  it("draws a lone point as a marker without a line", () => {
    const single = buildLineGeometry(
      normalizeChartData(["a"], [{ name: "s", values: [3] }]),
      format,
    );
    expect(single.series[0]?.points).toHaveLength(1);
    expect(single.series[0]?.segments).toHaveLength(1);
  });

  it("returns a flat axis for a single repeated value", () => {
    const flat = buildLineGeometry(
      normalizeChartData(["a", "b"], [{ name: "s", values: [7, 7] }]),
      format,
    );
    expect(flat.series[0]?.points[0]?.y).toBe(flat.series[0]?.points[1]?.y);
  });

  it("copes with data that has no value at all", () => {
    const empty = buildLineGeometry(
      normalizeChartData(["a"], [{ name: "s", values: [null] }]),
      format,
    );
    expect(empty.series[0]?.points).toEqual([]);
    expect(empty.yTicks.length).toBeGreaterThan(1);
  });
});

describe("buildBarGeometry", () => {
  const bars = buildBarGeometry(data, format);

  it("anchors bars on a zero baseline", () => {
    const baseline = bars.baseline;
    for (const series of bars.series) {
      for (const bar of series.bars) {
        expect(bar.y + bar.height).toBeCloseTo(baseline, 1);
      }
    }
  });

  it("makes taller values taller bars and skips gaps", () => {
    const [sales, costs] = bars.series;
    expect(sales?.bars[3]?.height).toBeGreaterThan(sales?.bars[0]?.height ?? 0);
    expect(costs?.bars).toHaveLength(3);
  });

  it("places the series of one category side by side without overlap", () => {
    const [sales, costs] = bars.series;
    const salesBar = sales?.bars[0];
    const costsBar = costs?.bars[0];
    expect((costsBar?.x ?? 0) >= (salesBar?.x ?? 0) + (salesBar?.width ?? 0)).toBe(true);
  });

  it("hangs negative values below the baseline", () => {
    const negative = buildBarGeometry(
      normalizeChartData(["a", "b"], [{ name: "s", values: [-10, 10] }]),
      format,
    );
    const [down, up] = negative.series[0]?.bars ?? [];
    expect(down?.y).toBeCloseTo(negative.baseline, 1);
    expect((up?.y ?? 0) + (up?.height ?? 0)).toBeCloseTo(negative.baseline, 1);
    expect(down?.height).toBeGreaterThan(0);
  });

  it("keeps all bars inside the plot area", () => {
    for (const series of bars.series) {
      for (const bar of series.bars) {
        expect(bar.x).toBeGreaterThanOrEqual(bars.plot.left);
        expect(bar.x + bar.width).toBeLessThanOrEqual(bars.plot.right);
        expect(bar.y).toBeGreaterThanOrEqual(bars.plot.top - 0.01);
      }
    }
  });

  it("labels each bar", () => {
    expect(bars.series[0]?.bars[0]?.label).toBe("Sales, Jan: 10");
  });

  it("includes zero in the axis even when every value is large", () => {
    const large = buildBarGeometry(
      normalizeChartData(["a"], [{ name: "s", values: [900] }]),
      format,
    );
    expect(large.yTicks[0]?.label).toBe("0");
  });
});

describe("markerPath", () => {
  it("draws a different closed shape for each series style", () => {
    const paths = [0, 1, 2, 3].map((index) => markerPath(index, 10, 10));
    expect(new Set(paths).size).toBe(4);
    for (const path of paths) expect(path.endsWith("Z")).toBe(true);
  });
});
