import * as React from "react";
import type { AxisLabel, AxisTick, PlotArea } from "../../core/index.js";

const TICK_LABEL_GAP = 6;
const X_LABEL_OFFSET = 16;

interface ChartAxesProps {
  plot: PlotArea;
  yTicks: readonly AxisTick[];
  xLabels: readonly AxisLabel[];
}

/** Gridlines plus both axes' labels, shared by the line and the bar chart. */
export function ChartAxes({ plot, yTicks, xLabels }: ChartAxesProps): React.ReactElement {
  return (
    <>
      <g className="mild-chart__grid" aria-hidden="true">
        {yTicks.map((tick) => (
          <line
            key={tick.value}
            x1={plot.left}
            x2={plot.right}
            y1={tick.position}
            y2={tick.position}
          />
        ))}
      </g>
      <g className="mild-chart__labels mild-chart__labels--y" aria-hidden="true">
        {yTicks.map((tick) => (
          <text
            key={tick.value}
            x={plot.left - TICK_LABEL_GAP}
            y={tick.position}
            textAnchor="end"
            dy="0.32em"
          >
            {tick.label}
          </text>
        ))}
      </g>
      <g className="mild-chart__labels mild-chart__labels--x" aria-hidden="true">
        {xLabels.map((label) => (
          <text key={label.x} x={label.x} y={plot.bottom + X_LABEL_OFFSET} textAnchor="middle">
            {label.text}
          </text>
        ))}
      </g>
    </>
  );
}
