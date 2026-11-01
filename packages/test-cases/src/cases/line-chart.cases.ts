// Shared cases for <LineChart /> from @mild-ui/chart.
import type { ComponentCases } from "../types";
import { chartCases } from "./chart-common";

export const lineChartCases: ComponentCases = {
  component: "LineChart",
  cases: chartCases("line", "Line chart"),
};

export default lineChartCases;
