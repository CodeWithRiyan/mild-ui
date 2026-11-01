"use client";

import * as React from "react";
import { buildBarGeometry } from "../../core/index.js";
import { ChartAxes } from "../internal/ChartAxes.js";
import { ChartFrame } from "../internal/ChartFrame.js";
import type { ChartProps, DrawArgs } from "../internal/chart.types.js";

export type BarChartProps = ChartProps;

function drawBars({ data, format, svgProps }: DrawArgs): React.ReactElement {
  const bars = buildBarGeometry(data, format);
  return (
    <svg {...svgProps} className="mild-chart__svg mild-chart__svg--bar">
      <ChartAxes plot={bars.plot} yTicks={bars.yTicks} xLabels={bars.xLabels} />
      <line
        className="mild-chart__baseline"
        x1={bars.plot.left}
        x2={bars.plot.right}
        y1={bars.baseline}
        y2={bars.baseline}
        aria-hidden="true"
      />
      {bars.series.map((series) => (
        <g
          key={series.id}
          className={`mild-chart__series mild-chart__series--${series.styleIndex + 1}`}
        >
          {series.bars.map((bar) => (
            <rect
              key={bar.categoryIndex}
              className="mild-chart__bar"
              x={bar.x}
              y={bar.y}
              width={bar.width}
              height={bar.height}
            >
              <title>{bar.label}</title>
            </rect>
          ))}
        </g>
      ))}
    </svg>
  );
}

/**
 * Grouped bar chart drawn as SVG, up to four series, coloured from the design tokens. The data is
 * also rendered as a table (`tableVisible` shows it) that screen readers can always reach.
 */
export const BarChart = React.forwardRef<HTMLElement, BarChartProps>(function BarChart(props, ref) {
  return <ChartFrame {...props} ref={ref} kind="bar" draw={drawBars} />;
});
