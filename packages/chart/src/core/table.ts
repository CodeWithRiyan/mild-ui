import type { ChartData, ChartFormat, ChartKind, TableModel } from "./chart.types.js";
import { GAP_CELL, MAX_SERIES } from "./defaults.js";

/** The data as rows and columns: the accessible equivalent of the drawing. */
export function buildTableModel(
  data: ChartData,
  format: ChartFormat,
  categoryHeader: string,
): TableModel {
  return {
    headers: [categoryHeader, ...data.series.map((series) => series.name)],
    rows: data.categories.map((category, index) => ({
      category,
      cells: data.series.map((series) => {
        const value = series.values[index];
        return value === null || value === undefined ? GAP_CELL : format.formatValue(value);
      }),
    })),
  };
}

/** One sentence for assistive technology: what kind of chart it is and how much it holds. */
export function summarizeChart(kind: ChartKind, data: ChartData): string {
  const name = kind === "line" ? "Line chart" : "Bar chart";
  const categories = data.categories.length;
  const base = `${name} with ${data.series.length} series and ${categories} ${
    categories === 1 ? "category" : "categories"
  }.`;
  const dropped = data.droppedSeries;
  if (dropped === 0) return base;
  return `${base} ${dropped} series beyond the limit of ${MAX_SERIES} ${
    dropped === 1 ? "is" : "are"
  } not shown.`;
}
