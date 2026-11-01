import type { ChartSeries } from "../core/index";

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May"] as const;

export const FOUR_SERIES: ChartSeries[] = [
  { name: "Sales", values: [12, 18, 15, 24, 30] },
  { name: "Costs", values: [8, 9, null, 14, 16] },
  { name: "Profit", values: [4, 9, 6, 10, 14] },
  { name: "Forecast", values: [10, 14, 16, 20, 26] },
];

/** The narrowest viewport the charts are designed for. */
export const PHONE_WIDTH_PX = 360;
