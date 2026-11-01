// Shared cases for <BarChart /> from @mild-ui/chart.
import type { ComponentCases } from "../types";
import { chartCases } from "./chart-common";

export const barChartCases: ComponentCases = {
  component: "BarChart",
  cases: chartCases("bar", "Bar chart"),
};

export default barChartCases;
