// Cases both chart components share, parameterised by kind. Used by line-chart.cases.ts and
// bar-chart.cases.ts; not a catalogue entry itself.
import type { RenderCase } from "../types";

const BASE_PROPS = {
  title: "Revenue",
  categories: ["Jan", "Feb", "Mar"],
  series: [
    { name: "Sales", values: [1200, 3400.5, 2000] },
    { name: "Costs", values: [500, null, 900] },
  ],
};

const seriesCalled = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ name: `Series ${index + 1}`, values: [1, 2, 3] }));

export function chartCases(kind: "line" | "bar", label: string): RenderCase[] {
  return [
    {
      name: `default: a ${label} figure with an image named by its title`,
      props: { ...BASE_PROPS },
      expected: {
        classes: ["mild-chart", `mild-chart--${kind}`],
        attributes: { "data-status": "ready" },
      },
      parts: [
        {
          query: { role: "img", name: "Revenue" },
          classes: ["mild-chart__svg", `mild-chart__svg--${kind}`],
          attributes: { viewBox: "0 0 360 240" },
        },
      ],
    },
    {
      name: "the summary names the chart and the size of its data",
      props: { ...BASE_PROPS },
      query: { selector: ".mild-chart__description" },
      expected: { text: `${label} with 2 series and 3 categories.` },
    },
    {
      name: "a custom description replaces the summary",
      props: { ...BASE_PROPS, description: "Sales grew in March." },
      query: { selector: ".mild-chart__description" },
      expected: { text: "Sales grew in March." },
    },
    {
      name: "the legend lists every series",
      props: { ...BASE_PROPS },
      query: { selector: ".mild-chart__legend" },
      expected: { text: "SalesCosts" },
    },
    {
      name: "the table equivalent has a captioned table with a header per series",
      props: { ...BASE_PROPS },
      query: { role: "table", name: "Revenue" },
      parts: [
        { query: { selector: "th[scope=col]:nth-child(2)" }, text: "Sales" },
        { query: { selector: "tbody th[scope=row]" }, text: "Jan" },
      ],
    },
    {
      name: "table cells are formatted for the locale, gaps show a dash",
      props: { ...BASE_PROPS, locale: "id-ID" },
      query: { selector: "tbody tr:nth-child(2)" },
      expected: { text: "Feb3.400,5—" },
    },
    {
      name: "the table is visually hidden until asked for",
      props: { ...BASE_PROPS },
      query: { selector: ".mild-chart__table-wrap" },
      expected: { classes: ["is-hidden"], absentAttributes: ["tabindex"] },
    },
    {
      name: "tableVisible shows the table as a focusable region",
      props: { ...BASE_PROPS, tableVisible: true },
      query: { selector: ".mild-chart__table-wrap" },
      expected: { absentClasses: ["is-hidden"], attributes: { role: "region", tabindex: "0" } },
    },
    {
      name: "the toggle button controls the table",
      props: { ...BASE_PROPS },
      query: { role: "button", name: "Show data table" },
      expected: { classes: ["mild-chart__toggle"], attributes: { "aria-expanded": "false" } },
    },
    {
      name: "loading shows a polite status instead of the drawing",
      props: { ...BASE_PROPS, loading: true },
      query: { role: "status" },
      expected: { classes: ["mild-chart__message--loading"], text: "Loading chart…" },
    },
    {
      name: "error shows an alert instead of the drawing",
      props: { ...BASE_PROPS, error: true },
      query: { role: "alert" },
      expected: { classes: ["mild-chart__message--error"], text: "The chart could not be loaded." },
    },
    {
      name: "no data shows the empty message",
      props: { ...BASE_PROPS, categories: [], series: [] },
      query: { role: "status" },
      expected: { classes: ["mild-chart__message--empty"], text: "There is no data to show." },
    },
    {
      name: "a custom empty message replaces the default",
      props: { ...BASE_PROPS, categories: [], series: [], emptyMessage: "Nothing yet" },
      query: { role: "status" },
      expected: { text: "Nothing yet" },
    },
    {
      name: "series beyond the fourth are left out and said so",
      props: { ...BASE_PROPS, series: seriesCalled(5) },
      query: { selector: ".mild-chart__description" },
      expected: { text: "1 series beyond the limit of 4 is not shown." },
    },
    {
      name: "extra class names land on the root",
      props: { ...BASE_PROPS, className: "mine" },
      expected: { classes: ["mild-chart", "mine"] },
    },
  ];
}
