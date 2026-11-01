import type { Meta, StoryObj } from "@storybook/vue3";
import { ref } from "vue";
import { LineChart } from "@mild-ui/chart/vue";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

const REVENUE = [
  { name: "Online", values: [120, 150, 135, 180, 210, 240] },
  { name: "Stores", values: [90, 95, 110, 105, null, 130] },
  { name: "Partners", values: [40, 55, 60, 70, 85, 90] },
  { name: "Returns", values: [12, 10, 15, 9, 14, 11] },
];

const DELTA = [{ name: "Net change", values: [12, -8, 15, -20, 6, 9] }];

const WEEKS = Array.from({ length: 24 }, (_, index) => `W${index + 1}`);
const TRAFFIC = [{ name: "Visits", values: WEEKS.map((_, index) => 100 + ((index * 37) % 60)) }];

const indonesianRupiah = (value: number): string =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value * 1000);

const meta: Meta<typeof LineChart> = {
  title: "Data Display/LineChart",
  component: LineChart,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A line chart drawn as SVG from `@mild-ui/chart/vue`: up to four series, colors from the design tokens (each series also has its own marker shape and line dash), gaps for missing values, and the same data as a table that screen readers can always reach. The drawing scales to its container and stays readable down to 360 px.",
      },
    },
  },
  args: { title: "Revenue by channel", categories: MONTHS, series: REVENUE } as Record<
    string,
    unknown
  >,
};

export default meta;

type Story = StoryObj<typeof LineChart>;

const render: Story["render"] = (args) => ({
  components: { LineChart },
  setup: () => ({ args }),
  template: '<LineChart v-bind="args" />',
});

export const Default: Story = { render };

export const SingleSeries: Story = {
  render,
  args: { title: "Weekly visits", categories: WEEKS, series: TRAFFIC },
};

export const NegativeValues: Story = {
  render,
  args: { title: "Monthly net change", categories: MONTHS, series: DELTA },
};

/** The data table is shown; it is always in the page for screen readers. */
export const TableVisible: Story = { render, args: { defaultTableVisible: true } };

/** Numbers follow the locale; pass `formatValue` for currencies and units. */
export const Indonesian: Story = {
  render,
  args: {
    title: "Pendapatan per kanal (ribu rupiah)",
    locale: "id-ID",
    formatValue: indonesianRupiah,
    categoryHeader: "Bulan",
    showTableLabel: "Tampilkan tabel data",
    hideTableLabel: "Sembunyikan tabel data",
  },
};

/** The narrowest phone: the drawing scales down and its labels stay legible. */
export const Phone360: Story = {
  render: (args) => ({
    components: { LineChart },
    setup: () => ({ args }),
    template: '<div style="width: 360px"><LineChart v-bind="args" /></div>',
  }),
};

export const ControlledTable: Story = {
  render: () => ({
    components: { LineChart },
    setup: () => ({ visible: ref(false), months: MONTHS, revenue: REVENUE }),
    template:
      '<LineChart v-model:tableVisible="visible" title="Revenue by channel" :categories="months" :series="revenue" />',
  }),
};

/** Nothing to plot: the empty message takes the place of the drawing. */
export const Empty: Story = {
  render,
  args: { categories: [], series: [], emptyMessage: "No revenue recorded yet." },
};

/** Data is on its way: a polite status keeps the layout from jumping. */
export const Loading: Story = { render, args: { loading: true } };

/** Loading failed: an alert replaces the drawing. */
export const Error: Story = {
  render,
  args: { error: true, errorMessage: "Revenue could not be loaded. Try again later." },
};
