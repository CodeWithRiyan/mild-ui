"use client";

// The part of a chart that is not the drawing: title, states, legend, and the data table that is
// the accessible equivalent of the SVG. LineChart and BarChart pass in what they draw.
import * as React from "react";
import {
  DEFAULT_CATEGORY_HEADER,
  DEFAULT_EMPTY_MESSAGE,
  DEFAULT_ERROR_MESSAGE,
  DEFAULT_LOADING_MESSAGE,
  HIDE_TABLE_LABEL,
  SHOW_TABLE_LABEL,
  TABLE_REGION_LABEL,
  VIEWBOX,
  buildTableModel,
  createChartFormat,
  hasChartValues,
  markerPath,
  normalizeChartData,
  summarizeChart,
  type ChartData,
  type ChartKind,
} from "../../core/index.js";
import type { ChartProps, DrawArgs } from "./chart.types.js";

const SWATCH_EXTENT = 6;
const BAR_SWATCH_STYLE = 1;

const joinClasses = (...names: Array<string | false | undefined>): string =>
  names.filter(Boolean).join(" ");

interface ChartFrameProps extends ChartProps {
  kind: ChartKind;
  draw: (args: DrawArgs) => React.ReactNode;
}

function useTableVisibility(
  controlled: boolean | undefined,
  initial: boolean,
  onChange: ((visible: boolean) => void) | undefined,
): [boolean, () => void] {
  const [internal, setInternal] = React.useState(initial);
  const visible = controlled ?? internal;
  const toggle = (): void => {
    if (controlled === undefined) setInternal(!visible);
    onChange?.(!visible);
  };
  return [visible, toggle];
}

function Legend({ data, kind }: { data: ChartData; kind: ChartKind }): React.ReactElement {
  return (
    <ul className="mild-chart__legend">
      {data.series.map((series, index) => (
        <li key={series.id} className={`mild-chart__legend-item mild-chart__series--${index + 1}`}>
          <svg
            className="mild-chart__swatch"
            viewBox={`${-SWATCH_EXTENT} ${-SWATCH_EXTENT} ${SWATCH_EXTENT * 2} ${SWATCH_EXTENT * 2}`}
            aria-hidden="true"
            focusable="false"
          >
            <path d={markerPath(kind === "bar" ? BAR_SWATCH_STYLE : index, 0, 0)} />
          </svg>
          {series.name}
        </li>
      ))}
    </ul>
  );
}

interface TableProps {
  data: ChartData;
  model: ReturnType<typeof buildTableModel>;
  caption: string;
  visible: boolean;
  id: string;
}

function DataTable({ data, model, caption, visible, id }: TableProps): React.ReactElement {
  const regionProps = visible
    ? { role: "region", "aria-label": TABLE_REGION_LABEL, tabIndex: 0 }
    : undefined;
  return (
    // A scrolling region has to be reachable by keyboard, but only while it can be seen.
    <div
      id={id}
      className={joinClasses("mild-chart__table-wrap", !visible && "is-hidden")}
      {...regionProps}
    >
      <table className="mild-chart__table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            {model.headers.map((header, index) => (
              <th key={`${header}-${index}`} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {model.rows.map((row, index) => (
            <tr key={`${row.category}-${index}`}>
              <th scope="row">{row.category}</th>
              {row.cells.map((cell, cellIndex) => (
                <td key={data.series[cellIndex]?.id ?? cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const ChartFrame = React.forwardRef<HTMLElement, ChartFrameProps>(function ChartFrame(
  {
    kind,
    draw,
    title,
    categories,
    series,
    description,
    locale,
    formatValue,
    categoryHeader = DEFAULT_CATEGORY_HEADER,
    loading = false,
    error = false,
    loadingMessage = DEFAULT_LOADING_MESSAGE,
    errorMessage = DEFAULT_ERROR_MESSAGE,
    emptyMessage = DEFAULT_EMPTY_MESSAGE,
    tableVisible,
    defaultTableVisible = false,
    onTableVisibleChange,
    showTableLabel = SHOW_TABLE_LABEL,
    hideTableLabel = HIDE_TABLE_LABEL,
    className,
    ...rest
  },
  ref,
) {
  const ids = React.useId();
  const [visible, toggleTable] = useTableVisibility(
    tableVisible,
    defaultTableVisible,
    onTableVisibleChange,
  );
  const data = normalizeChartData(categories, series);
  const format = createChartFormat(locale, formatValue);
  const status = error ? "error" : loading ? "loading" : hasChartValues(data) ? "ready" : "empty";
  const titleId = `${ids}-title`;
  const descriptionId = `${ids}-description`;
  const tableId = `${ids}-table`;
  const summary = description ?? summarizeChart(kind, data);
  const messages = { error: errorMessage, loading: loadingMessage, empty: emptyMessage };

  return (
    <figure
      {...rest}
      ref={ref}
      className={joinClasses("mild-chart", `mild-chart--${kind}`, className)}
      data-status={status}
      aria-busy={status === "loading"}
    >
      <figcaption id={titleId} className="mild-chart__title">
        {title}
      </figcaption>
      {status !== "ready" ? (
        <div
          role={status === "error" ? "alert" : "status"}
          className={`mild-chart__message mild-chart__message--${status}`}
        >
          {messages[status]}
        </div>
      ) : (
        <>
          {draw({
            data,
            format,
            svgProps: {
              viewBox: `0 0 ${VIEWBOX.width} ${VIEWBOX.height}`,
              role: "img",
              "aria-labelledby": titleId,
              "aria-describedby": descriptionId,
              focusable: "false",
            },
          })}
          <p id={descriptionId} className="mild-chart__description">
            {summary}
          </p>
          <Legend data={data} kind={kind} />
          <button
            type="button"
            className="mild-chart__toggle"
            aria-expanded={visible}
            aria-controls={tableId}
            onClick={toggleTable}
          >
            {visible ? hideTableLabel : showTableLabel}
          </button>
          <DataTable
            data={data}
            model={buildTableModel(data, format, categoryHeader)}
            caption={title}
            visible={visible}
            id={tableId}
          />
        </>
      )}
    </figure>
  );
});
