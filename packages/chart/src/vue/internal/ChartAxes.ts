import { h, type VNode } from "vue";
import type { AxisLabel, AxisTick, PlotArea } from "../../core/index.js";

const TICK_LABEL_GAP = 6;
const X_LABEL_OFFSET = 16;

/** Gridlines plus both axes' labels, shared by the line and the bar chart. */
export function drawAxes(
  plot: PlotArea,
  yTicks: readonly AxisTick[],
  xLabels: readonly AxisLabel[],
): VNode[] {
  return [
    h(
      "g",
      { class: "mild-chart__grid", "aria-hidden": "true" },
      yTicks.map((tick) =>
        h("line", {
          key: tick.value,
          x1: plot.left,
          x2: plot.right,
          y1: tick.position,
          y2: tick.position,
        }),
      ),
    ),
    h(
      "g",
      { class: "mild-chart__labels mild-chart__labels--y", "aria-hidden": "true" },
      yTicks.map((tick) =>
        h(
          "text",
          {
            key: tick.value,
            x: plot.left - TICK_LABEL_GAP,
            y: tick.position,
            "text-anchor": "end",
            dy: "0.32em",
          },
          tick.label,
        ),
      ),
    ),
    h(
      "g",
      { class: "mild-chart__labels mild-chart__labels--x", "aria-hidden": "true" },
      xLabels.map((label) =>
        h(
          "text",
          { key: label.x, x: label.x, y: plot.bottom + X_LABEL_OFFSET, "text-anchor": "middle" },
          label.text,
        ),
      ),
    ),
  ];
}
