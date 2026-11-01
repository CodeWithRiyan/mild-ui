import type * as React from "react";
import type { ChartData, ChartFormat, ChartSeries } from "../../core/index.js";

export interface ChartProps extends Omit<React.HTMLAttributes<HTMLElement>, "children" | "title"> {
  /** Names the chart; shown above it and used as its accessible name. */
  title: string;
  /** One label per x position. */
  categories: readonly string[];
  /** Up to four series; any beyond the fourth are left out. A `null` value is a gap. */
  series: readonly ChartSeries[];
  /** Replaces the generated one-sentence summary read by assistive technology. */
  description?: string;
  /** BCP 47 locale for numbers on the axis and in the table. Defaults to `en-US`. */
  locale?: string;
  /** Formats a value for the axis, the labels and the table. Defaults to `Intl.NumberFormat`. */
  formatValue?: (value: number) => string;
  /** Header of the first table column. */
  categoryHeader?: string;
  loading?: boolean;
  error?: boolean;
  loadingMessage?: React.ReactNode;
  errorMessage?: React.ReactNode;
  /** Shown instead of the drawing when there is no value to plot. */
  emptyMessage?: React.ReactNode;
  /** Whether the data table is shown. Controlled; it stays in the page for screen readers either way. */
  tableVisible?: boolean;
  defaultTableVisible?: boolean;
  onTableVisibleChange?: (visible: boolean) => void;
  showTableLabel?: string;
  hideTableLabel?: string;
}

export interface DrawArgs {
  data: ChartData;
  format: ChartFormat;
  /** Spread onto the root `<svg>`: view box, role and accessible name. */
  svgProps: React.SVGProps<SVGSVGElement>;
}
