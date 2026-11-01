"use client";

import * as React from "react";
import { buildLineGeometry, markerPath } from "../../core/index.js";
import { ChartAxes } from "../internal/ChartAxes.js";
import { ChartFrame } from "../internal/ChartFrame.js";
import type { ChartProps, DrawArgs } from "../internal/chart.types.js";

export type LineChartProps = ChartProps;

function drawLines({ data, format, svgProps }: DrawArgs): React.ReactElement {
  const line = buildLineGeometry(data, format);
  return (
    <svg {...svgProps} className="mild-chart__svg mild-chart__svg--line">
      <ChartAxes plot={line.plot} yTicks={line.yTicks} xLabels={line.xLabels} />
      {line.series.map((series) => (
        <g
          key={series.id}
          className={`mild-chart__series mild-chart__series--${series.styleIndex + 1}`}
        >
          {series.segments.map((segment) => (
            <path key={segment} className="mild-chart__line" d={segment} />
          ))}
          {series.points.map((point) => (
            <path
              key={point.categoryIndex}
              className="mild-chart__marker"
              d={markerPath(series.styleIndex, point.x, point.y)}
            >
              <title>{point.label}</title>
            </path>
          ))}
        </g>
      ))}
    </svg>
  );
}

/**
 * Line chart drawn as SVG, up to four series, coloured from the design tokens. The data is also
 * rendered as a table (`tableVisible` shows it) that screen readers can always reach.
 */
export const LineChart = React.forwardRef<HTMLElement, LineChartProps>(
  function LineChart(props, ref) {
    return <ChartFrame {...props} ref={ref} kind="line" draw={drawLines} />;
  },
);
