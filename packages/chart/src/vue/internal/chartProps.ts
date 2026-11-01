import type { PropType } from "vue";
import type { ChartSeries } from "../../core/index.js";

/** Props shared by LineChart and BarChart. */
export const chartProps = {
  /** Names the chart; shown above it and used as its accessible name. */
  title: { type: String, required: true as const },
  /** One label per x position. */
  categories: { type: Array as PropType<readonly string[]>, required: true as const },
  /** Up to four series; any beyond the fourth are left out. A `null` value is a gap. */
  series: { type: Array as PropType<readonly ChartSeries[]>, required: true as const },
  /** Replaces the generated one-sentence summary read by assistive technology. */
  description: { type: String, default: undefined },
  /** BCP 47 locale for numbers on the axis and in the table. */
  locale: { type: String, default: undefined },
  /** Formats a value for the axis, the labels and the table. Defaults to `Intl.NumberFormat`. */
  formatValue: { type: Function as PropType<(value: number) => string>, default: undefined },
  /** Header of the first table column. */
  categoryHeader: { type: String, default: undefined },
  loading: { type: Boolean, default: false },
  error: { type: Boolean, default: false },
  loadingMessage: { type: String, default: undefined },
  errorMessage: { type: String, default: undefined },
  /** Shown instead of the drawing when there is no value to plot. */
  emptyMessage: { type: String, default: undefined },
  /** Whether the data table is shown. Bind with `v-model:tableVisible`; uncontrolled when absent. */
  tableVisible: { type: Boolean, default: undefined },
  defaultTableVisible: { type: Boolean, default: false },
  showTableLabel: { type: String, default: undefined },
  hideTableLabel: { type: String, default: undefined },
};

export const chartEmits = {
  "update:tableVisible": (visible: boolean) => typeof visible === "boolean",
};
