export interface Extent {
  min: number;
  max: number;
}

export interface NiceScale extends Extent {
  step: number;
  ticks: number[];
}

const NICE_ROUND = [
  [1.5, 1],
  [3, 2],
  [7, 5],
] as const;
const NICE_CEIL = [
  [1, 1],
  [2, 2],
  [5, 5],
] as const;

/** A "nice" 1, 2, 5 times a power of ten close to `value`. */
function niceNumber(value: number, round: boolean): number {
  const exponent = Math.floor(Math.log10(value));
  const fraction = value / 10 ** exponent;
  const table = round ? NICE_ROUND : NICE_CEIL;
  const match = table.find(([limit]) => (round ? fraction < limit : fraction <= limit));
  return (match ? match[1] : 10) * 10 ** exponent;
}

/** Widens a flat extent so the axis has a height. */
function widen({ min, max }: Extent): Extent {
  if (max > min) return { min, max };
  if (min === 0) return { min: 0, max: 1 };
  const pad = Math.abs(min) * 0.5;
  return { min: min - pad, max: max + pad };
}

/** Axis from a rounded-out extent with evenly spaced, float-clean ticks. */
export function createNiceScale(rawMin: number, rawMax: number, tickTarget: number): NiceScale {
  const extent = widen({ min: rawMin, max: rawMax });
  const range = niceNumber(extent.max - extent.min, false);
  const step = niceNumber(range / Math.max(tickTarget - 1, 1), true);
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  const clean = (value: number): number => Number(value.toFixed(decimals));
  const min = clean(Math.floor(extent.min / step) * step);
  const max = clean(Math.ceil(extent.max / step) * step);
  const ticks: number[] = [];
  for (let value = min; value < max + step / 2; value += step) ticks.push(clean(value));
  return { min, max, step, ticks };
}

/** Smallest and largest finite value, or undefined when there is none. */
export function extentOf(
  rows: ReadonlyArray<ReadonlyArray<number | null>>,
  includeZero = false,
): Extent | undefined {
  const values = rows.flat().filter((value): value is number => value !== null);
  if (values.length === 0) return undefined;
  const low = Math.min(...values);
  const high = Math.max(...values);
  return includeZero ? { min: Math.min(low, 0), max: Math.max(high, 0) } : { min: low, max: high };
}

/** Linear map from a value domain to a coordinate range (which may run downwards). */
export function mapToRange(domain: Extent, from: number, to: number): (value: number) => number {
  const span = domain.max - domain.min;
  return (value) => from + ((value - domain.min) / span) * (to - from);
}
