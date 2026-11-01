import type { ChartFormat } from "./chart.types.js";
import { DEFAULT_LOCALE } from "./defaults.js";

/** Value formatter for axes, labels and the table: a custom one, or `Intl` for the locale. */
export function createChartFormat(
  locale: string = DEFAULT_LOCALE,
  formatValue?: (value: number) => string,
): ChartFormat {
  if (formatValue) return { formatValue };
  const formatter = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  return { formatValue: (value) => formatter.format(value) };
}
