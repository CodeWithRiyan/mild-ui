import { h } from "vue";
import { buildLineGeometry, markerPath } from "../../core/index.js";
import { drawAxes } from "../internal/ChartAxes.js";
import { defineChart, type DrawChart } from "../internal/ChartFrame.js";

const drawLines: DrawChart = ({ data, format, svgAttrs }) => {
  const line = buildLineGeometry(data, format);
  return h("svg", { ...svgAttrs, class: "mild-chart__svg mild-chart__svg--line" }, [
    ...drawAxes(line.plot, line.yTicks, line.xLabels),
    ...line.series.map((series) =>
      h(
        "g",
        {
          key: series.id,
          class: `mild-chart__series mild-chart__series--${series.styleIndex + 1}`,
        },
        [
          ...series.segments.map((segment) =>
            h("path", { key: segment, class: "mild-chart__line", d: segment }),
          ),
          ...series.points.map((point) =>
            h(
              "path",
              {
                key: point.categoryIndex,
                class: "mild-chart__marker",
                d: markerPath(series.styleIndex, point.x, point.y),
              },
              [h("title", point.label)],
            ),
          ),
        ],
      ),
    ),
  ]);
};

/**
 * Line chart drawn as SVG, up to four series, coloured from the design tokens. The data is also
 * rendered as a table (`tableVisible` shows it) that screen readers can always reach.
 */
export const LineChart = defineChart("LineChart", "line", drawLines);
