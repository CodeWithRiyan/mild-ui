import type {
  AxisLabel,
  AxisTick,
  BarGeometry,
  BarRect,
  ChartData,
  ChartFormat,
  LineGeometry,
  LinePoint,
  PlotArea,
} from "./chart.types.js";
import {
  BAND_FILL,
  MARKER_RADIUS,
  MIN_LABEL_SPACING,
  PLOT,
  TARGET_TICK_COUNT,
  VIEWBOX,
} from "./defaults.js";
import { createNiceScale, extentOf, mapToRange, type NiceScale } from "./scale.js";

/** Drawing coordinates are rounded so snapshots and attributes stay short and stable. */
const round = (value: number): number => Math.round(value * 100) / 100;

function buildScale(data: ChartData, includeZero: boolean): NiceScale {
  const extent = extentOf(
    data.series.map((series) => series.values),
    includeZero,
  );
  return createNiceScale(extent?.min ?? 0, extent?.max ?? 1, TARGET_TICK_COUNT);
}

function buildYTicks(scale: NiceScale, plot: PlotArea, format: ChartFormat): AxisTick[] {
  const toY = mapToRange(scale, plot.bottom, plot.top);
  return scale.ticks.map((value) => ({
    value,
    position: round(toY(value)),
    label: format.formatValue(value),
  }));
}

/** The centre of each category's band; labels are skipped when they would collide. */
function buildXLabels(categories: readonly string[], plot: PlotArea): AxisLabel[] {
  const band = plot.width / Math.max(categories.length, 1);
  const every = Math.max(Math.ceil(MIN_LABEL_SPACING / band), 1);
  return categories.flatMap((text, index) =>
    index % every === 0 ? [{ x: round(plot.left + band * (index + 0.5)), text }] : [],
  );
}

/** One `M…L…` path per run of consecutive points; a lone point is a zero-length move. */
function buildSegments(runs: LinePoint[][]): string[] {
  return runs.map((run) =>
    run.map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`).join(""),
  );
}

function splitRuns(points: Array<LinePoint | null>): LinePoint[][] {
  const runs: LinePoint[][] = [];
  let current: LinePoint[] = [];
  for (const point of points) {
    if (point) {
      current.push(point);
      continue;
    }
    if (current.length > 0) runs.push(current);
    current = [];
  }
  if (current.length > 0) runs.push(current);
  return runs;
}

const describePoint = (series: string, category: string, text: string): string =>
  `${series}, ${category}: ${text}`;

export function buildLineGeometry(data: ChartData, format: ChartFormat): LineGeometry {
  const scale = buildScale(data, false);
  const toY = mapToRange(scale, PLOT.bottom, PLOT.top);
  const band = PLOT.width / Math.max(data.categories.length, 1);
  const series = data.series.map((entry, styleIndex) => {
    const slots = entry.values.map((value, index): LinePoint | null =>
      value === null
        ? null
        : {
            categoryIndex: index,
            x: round(PLOT.left + band * (index + 0.5)),
            y: round(toY(value)),
            value,
            label: describePoint(
              entry.name,
              data.categories[index] ?? "",
              format.formatValue(value),
            ),
          },
    );
    const runs = splitRuns(slots);
    return {
      id: entry.id,
      name: entry.name,
      styleIndex,
      segments: buildSegments(runs),
      points: runs.flat(),
    };
  });
  return {
    viewBox: VIEWBOX,
    plot: PLOT,
    yTicks: buildYTicks(scale, PLOT, format),
    xLabels: buildXLabels(data.categories, PLOT),
    series,
  };
}

export function buildBarGeometry(data: ChartData, format: ChartFormat): BarGeometry {
  const scale = buildScale(data, true);
  const toY = mapToRange(scale, PLOT.bottom, PLOT.top);
  const baseline = round(toY(0));
  const band = PLOT.width / Math.max(data.categories.length, 1);
  const groupWidth = band * BAND_FILL;
  const barWidth = groupWidth / Math.max(data.series.length, 1);
  const series = data.series.map((entry, styleIndex) => {
    const bars = entry.values.flatMap((value, index): BarRect[] => {
      if (value === null) return [];
      const top = round(toY(value));
      return [
        {
          categoryIndex: index,
          x: round(PLOT.left + band * index + (band - groupWidth) / 2 + barWidth * styleIndex),
          y: Math.min(top, baseline),
          width: round(barWidth),
          height: round(Math.abs(baseline - top)),
          value,
          label: describePoint(entry.name, data.categories[index] ?? "", format.formatValue(value)),
        },
      ];
    });
    return { id: entry.id, name: entry.name, styleIndex, bars };
  });
  return {
    viewBox: VIEWBOX,
    plot: PLOT,
    yTicks: buildYTicks(scale, PLOT, format),
    xLabels: buildXLabels(data.categories, PLOT),
    baseline,
    series,
  };
}

/** Each series has its own marker shape so colour is never the only cue: circle, square, diamond, triangle. */
export function markerPath(styleIndex: number, x: number, y: number): string {
  const r = MARKER_RADIUS;
  switch (styleIndex % 4) {
    case 0:
      return `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
    case 1:
      return `M${x - r} ${y - r}h${r * 2}v${r * 2}h${-r * 2}Z`;
    case 2:
      return `M${x} ${y - r * 1.3}L${x + r * 1.3} ${y}L${x} ${y + r * 1.3}L${x - r * 1.3} ${y}Z`;
    default:
      return `M${x} ${y - r * 1.2}L${x + r * 1.2} ${y + r}L${x - r * 1.2} ${y + r}Z`;
  }
}
