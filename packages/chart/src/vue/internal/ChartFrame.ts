// The part of a chart that is not the drawing: title, states, legend, and the data table that is
// the accessible equivalent of the SVG. LineChart and BarChart pass in what they draw.
import { defineComponent, h, ref, type VNode } from "vue";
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
  type ChartFormat,
  type ChartKind,
} from "../../core/index.js";
import { chartEmits, chartProps } from "./chartProps.js";

const SWATCH_EXTENT = 6;
const BAR_SWATCH_STYLE = 1;

export interface DrawArgs {
  data: ChartData;
  format: ChartFormat;
  /** Attributes for the root `<svg>`: view box, role and accessible name. */
  svgAttrs: Record<string, string>;
}

export type DrawChart = (args: DrawArgs) => VNode;

let nextInstanceId = 0;

function drawLegend(data: ChartData, kind: ChartKind): VNode {
  const extent = SWATCH_EXTENT;
  return h(
    "ul",
    { class: "mild-chart__legend" },
    data.series.map((series, index) =>
      h(
        "li",
        { key: series.id, class: `mild-chart__legend-item mild-chart__series--${index + 1}` },
        [
          h(
            "svg",
            {
              class: "mild-chart__swatch",
              viewBox: `${-extent} ${-extent} ${extent * 2} ${extent * 2}`,
              "aria-hidden": "true",
              focusable: "false",
            },
            [h("path", { d: markerPath(kind === "bar" ? BAR_SWATCH_STYLE : index, 0, 0) })],
          ),
          series.name,
        ],
      ),
    ),
  );
}

function drawTable(
  model: ReturnType<typeof buildTableModel>,
  caption: string,
  id: string,
  visible: boolean,
): VNode {
  // A scrolling region has to be reachable by keyboard, but only while it can be seen.
  const regionAttrs = visible
    ? { role: "region", "aria-label": TABLE_REGION_LABEL, tabindex: 0 }
    : {};
  return h(
    "div",
    { id, class: ["mild-chart__table-wrap", { "is-hidden": !visible }], ...regionAttrs },
    h("table", { class: "mild-chart__table" }, [
      h("caption", caption),
      h(
        "thead",
        h(
          "tr",
          model.headers.map((header, index) => h("th", { key: index, scope: "col" }, header)),
        ),
      ),
      h(
        "tbody",
        model.rows.map((row, rowIndex) =>
          h("tr", { key: rowIndex }, [
            h("th", { scope: "row" }, row.category),
            ...row.cells.map((cell, cellIndex) => h("td", { key: cellIndex }, cell)),
          ]),
        ),
      ),
    ]),
  );
}

interface FigureInput {
  kind: ChartKind;
  ids: string;
  data: ChartData;
  format: ChartFormat;
  status: "ready" | "loading" | "error" | "empty";
}

const figureAttrs = ({ kind, status }: FigureInput) => ({
  class: ["mild-chart", `mild-chart--${kind}`],
  "data-status": status,
  "aria-busy": status === "loading" ? "true" : "false",
});

function drawMessage(input: FigureInput, title: VNode, message: string): VNode {
  const role = input.status === "error" ? "alert" : "status";
  return h("figure", figureAttrs(input), [
    title,
    h("div", { role, class: `mild-chart__message mild-chart__message--${input.status}` }, message),
  ]);
}

/** Builds a chart component around the shared frame; `draw` supplies the SVG. */
export function defineChart(name: string, kind: ChartKind, draw: DrawChart) {
  return defineComponent({
    name,
    props: chartProps,
    emits: chartEmits,
    setup(props, { emit }) {
      nextInstanceId += 1;
      const ids = `mild-chart-${nextInstanceId}`;
      const internalVisible = ref(props.defaultTableVisible);
      const isVisible = (): boolean => props.tableVisible ?? internalVisible.value;
      const toggleTable = (): void => {
        const next = !isVisible();
        if (props.tableVisible === undefined) internalVisible.value = next;
        emit("update:tableVisible", next);
      };

      const drawReady = (input: FigureInput, title: VNode): VNode => {
        const visible = isVisible();
        const model = buildTableModel(
          input.data,
          input.format,
          props.categoryHeader ?? DEFAULT_CATEGORY_HEADER,
        );
        const svgAttrs = {
          viewBox: `0 0 ${VIEWBOX.width} ${VIEWBOX.height}`,
          role: "img",
          "aria-labelledby": `${ids}-title`,
          "aria-describedby": `${ids}-description`,
          focusable: "false",
        };
        const toggleLabel = visible
          ? (props.hideTableLabel ?? HIDE_TABLE_LABEL)
          : (props.showTableLabel ?? SHOW_TABLE_LABEL);
        return h("figure", figureAttrs(input), [
          title,
          draw({ data: input.data, format: input.format, svgAttrs }),
          h(
            "p",
            { id: `${ids}-description`, class: "mild-chart__description" },
            props.description ?? summarizeChart(kind, input.data),
          ),
          drawLegend(input.data, kind),
          h(
            "button",
            {
              type: "button",
              class: "mild-chart__toggle",
              "aria-expanded": visible ? "true" : "false",
              "aria-controls": `${ids}-table`,
              onClick: toggleTable,
            },
            toggleLabel,
          ),
          drawTable(model, props.title, `${ids}-table`, visible),
        ]);
      };

      return () => {
        const data = normalizeChartData(props.categories, props.series);
        const format = createChartFormat(props.locale, props.formatValue);
        const status = props.error
          ? "error"
          : props.loading
            ? "loading"
            : hasChartValues(data)
              ? "ready"
              : "empty";
        const input: FigureInput = { kind, ids, data, format, status };
        const title = h(
          "figcaption",
          { id: `${ids}-title`, class: "mild-chart__title" },
          props.title,
        );
        if (status === "ready") return drawReady(input, title);
        const messages = {
          error: props.errorMessage ?? DEFAULT_ERROR_MESSAGE,
          loading: props.loadingMessage ?? DEFAULT_LOADING_MESSAGE,
          empty: props.emptyMessage ?? DEFAULT_EMPTY_MESSAGE,
        };
        return drawMessage(input, title, messages[status]);
      };
    },
  });
}
