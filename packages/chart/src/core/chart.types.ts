/** One value of a series. `null` is a gap: the line breaks and no bar is drawn. */
export type ChartValue = number | null;

export interface ChartSeries {
  /** Stable id for keys. Defaults to a name-based id. */
  id?: string;
  /** Shown in the legend and as the table column header. */
  name: string;
  /** One value per category, in category order. */
  values: readonly ChartValue[];
}

export interface ChartData {
  categories: readonly string[];
  /** At most four series, each with one value per category. */
  series: readonly NormalizedSeries[];
  /** How many series beyond the limit were left out. */
  droppedSeries: number;
}

export interface NormalizedSeries {
  id: string;
  name: string;
  values: readonly ChartValue[];
}

export interface ChartFormat {
  formatValue: (value: number) => string;
}

export type ChartKind = "line" | "bar";

export interface ViewBox {
  width: number;
  height: number;
}

export interface PlotArea {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface AxisTick {
  value: number;
  /** Position along the axis, in view box units. */
  position: number;
  label: string;
}

export interface AxisLabel {
  x: number;
  text: string;
}

export interface LinePoint {
  categoryIndex: number;
  x: number;
  y: number;
  value: number;
  label: string;
}

export interface LineSeriesGeometry {
  id: string;
  name: string;
  /** Index into the series styles (colour, dash, marker). */
  styleIndex: number;
  /** One `M…L…` path per run of consecutive values. */
  segments: string[];
  points: LinePoint[];
}

export interface BarRect {
  categoryIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  value: number;
  label: string;
}

export interface BarSeriesGeometry {
  id: string;
  name: string;
  styleIndex: number;
  bars: BarRect[];
}

interface ChartFrameGeometry {
  viewBox: ViewBox;
  plot: PlotArea;
  yTicks: AxisTick[];
  xLabels: AxisLabel[];
}

export interface LineGeometry extends ChartFrameGeometry {
  series: LineSeriesGeometry[];
}

export interface BarGeometry extends ChartFrameGeometry {
  /** y of the zero line. */
  baseline: number;
  series: BarSeriesGeometry[];
}

export interface TableModel {
  headers: string[];
  rows: Array<{ category: string; cells: string[] }>;
}
