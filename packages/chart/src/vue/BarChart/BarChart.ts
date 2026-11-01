import { h } from "vue";
import { buildBarGeometry } from "../../core/index.js";
import { drawAxes } from "../internal/ChartAxes.js";
import { defineChart, type DrawChart } from "../internal/ChartFrame.js";

const drawBars: DrawChart = ({ data, format, svgAttrs }) => {
  const bars = buildBarGeometry(data, format);
  return h("svg", { ...svgAttrs, class: "mild-chart__svg mild-chart__svg--bar" }, [
    ...drawAxes(bars.plot, bars.yTicks, bars.xLabels),
    h("line", {
      class: "mild-chart__baseline",
      x1: bars.plot.left,
      x2: bars.plot.right,
      y1: bars.baseline,
      y2: bars.baseline,
      "aria-hidden": "true",
    }),
    ...bars.series.map((series) =>
      h(
        "g",
        {
          key: series.id,
          class: `mild-chart__series mild-chart__series--${series.styleIndex + 1}`,
        },
        series.bars.map((bar) =>
          h(
            "rect",
            {
              key: bar.categoryIndex,
              class: "mild-chart__bar",
              x: bar.x,
              y: bar.y,
              width: bar.width,
              height: bar.height,
            },
            [h("title", bar.label)],
          ),
        ),
      ),
    ),
  ]);
};

/**
 * Grouped bar chart drawn as SVG, up to four series, coloured from the design tokens. The data is
 * also rendered as a table (`tableVisible` shows it) that screen readers can always reach.
 */
export const BarChart = defineChart("BarChart", "bar", drawBars);
