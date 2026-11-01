import type { ChartData, ChartSeries, ChartValue, NormalizedSeries } from "./chart.types.js";
import { MAX_SERIES } from "./defaults.js";

function normalizeValues(values: readonly ChartValue[], length: number): ChartValue[] {
  return Array.from({ length }, (_, index) => {
    const value = values[index];
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  });
}

/** Keeps ids unique even when callers repeat one or leave it out. */
function uniqueId(base: string, taken: ReadonlySet<string>): string {
  if (!taken.has(base)) return base;
  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

/**
 * Clamps the input to what the charts can draw: at most {@link MAX_SERIES} series, every series
 * exactly as long as the categories, non-finite numbers turned into gaps. Returns new objects.
 */
export function normalizeChartData(
  categories: readonly string[],
  series: readonly ChartSeries[],
): ChartData {
  const taken = new Set<string>();
  const kept: NormalizedSeries[] = series.slice(0, MAX_SERIES).map((entry, index) => {
    const id = uniqueId(entry.id ?? `series-${index + 1}`, taken);
    taken.add(id);
    return { id, name: entry.name, values: normalizeValues(entry.values, categories.length) };
  });
  return {
    categories: [...categories],
    series: kept,
    droppedSeries: Math.max(series.length - MAX_SERIES, 0),
  };
}

/** True when there is at least one number to draw. */
export function hasChartValues(data: ChartData): boolean {
  return data.categories.length > 0 && data.series.some((s) => s.values.some((v) => v !== null));
}
