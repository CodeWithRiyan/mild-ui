import type { Meta, StoryObj } from "@storybook/vue3";
import {
  Badge,
  DataTable,
  Text,
  useDataTable,
  type DataTableColumn,
  type DataTableSort,
} from "@mild-ui/vue";
import { ref } from "vue";

interface Invoice extends Record<string, unknown> {
  id: string;
  customer: string;
  status: "Paid" | "Pending" | "Overdue";
  amount: number;
  due: string;
}

const columns: DataTableColumn<Invoice>[] = [
  { key: "customer", header: "Customer", sortable: true },
  { key: "status", header: "Status", sortable: true },
  { key: "due", header: "Due", sortable: true },
  { key: "amount", header: "Amount", numeric: true, sortable: true, width: "8rem" },
];

const rows: Invoice[] = [
  { id: "inv-1", customer: "Ada Lovelace", status: "Paid", amount: 250, due: "2025-01-12" },
  { id: "inv-2", customer: "Grace Hopper", status: "Pending", amount: 125, due: "2025-02-03" },
  { id: "inv-3", customer: "Alan Turing", status: "Overdue", amount: 400, due: "2024-12-20" },
  { id: "inv-4", customer: "Katherine Johnson", status: "Paid", amount: 980, due: "2025-01-30" },
  { id: "inv-5", customer: "Margaret Hamilton", status: "Pending", amount: 310, due: "2025-02-14" },
];

const meta: Meta = {
  title: "Data Display/DataTable",
  // DataTable is generic over its row type, which Storybook's component typing cannot express.
  component: DataTable as unknown as Meta["component"],
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Hand `DataTable` your `columns` and `rows` and get sorting (`aria-sort`, per the [WAI-ARIA APG sortable table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/)) and row selection (`aria-selected` plus a tri-state select-all checkbox). Sortable headers are buttons: Enter and Space sort. Columns can be resized (`resizable`, a [window splitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/): drag or Arrow, Home, End) and rows windowed (`virtualized`), so 10,000 rows render in a few milliseconds. Sort changes are announced in a polite live region. This component is **beta**: its props may still change in a minor release. For other markup, build on the `useDataTable` composable (see the CustomView story). Keyboard tests: `DataTable/DataTable.features.test.ts`.",
      },
    },
  },
};

export default meta;

type Story = StoryObj;

export const Sortable: Story = {
  render: () => ({
    components: { DataTable, Text },
    setup() {
      const sort = ref<DataTableSort | null>({ key: "due", direction: "ascending" });
      return { columns, rows, sort };
    },
    template: `
      <div class="flex flex-col gap-3 w-[44rem]">
        <DataTable :columns="columns" :rows="rows" caption="Invoices" v-model:sort="sort" hoverable />
        <Text as="p" font-size="sm" color="muted">Sort: {{ sort ? sort.key + ' ' + sort.direction : 'none' }}</Text>
      </div>
    `,
  }),
};

export const Selectable: Story = {
  render: () => ({
    components: { DataTable, Text },
    setup() {
      const selectedKeys = ref<string[]>(["inv-2"]);
      return { columns, rows, selectedKeys };
    },
    template: `
      <div class="flex flex-col gap-3 w-[46rem]">
        <DataTable
          :columns="columns"
          :rows="rows"
          caption="Invoices"
          selectable
          v-model:selected-keys="selectedKeys"
          :selection-label="(row) => 'Select ' + row.customer"
          variant="striped"
        />
        <Text as="p" font-size="sm" color="muted">Selected: {{ selectedKeys.join(', ') || 'none' }}</Text>
      </div>
    `,
  }),
};

export const CustomCells: Story = {
  render: () => ({
    components: { DataTable, Badge },
    setup: () => ({ columns, rows }),
    template: `
      <DataTable :columns="columns" :rows="rows" caption="Invoices" class="w-[44rem]">
        <template #cell="{ column, value, row }">
          <Badge v-if="column.key === 'status'" :color-scheme="row.status === 'Paid' ? 'success' : row.status === 'Overdue' ? 'danger' : 'warning'">
            {{ value }}
          </Badge>
          <template v-else-if="column.key === 'amount'">\${{ Number(value).toFixed(2) }}</template>
          <template v-else>{{ value }}</template>
        </template>
      </DataTable>
    `,
  }),
};

export const EmptyAndLoading: Story = {
  render: () => ({
    components: { DataTable },
    setup: () => ({ columns, rows }),
    template: `
      <div class="flex flex-col gap-6 w-[44rem]">
        <DataTable :columns="columns" :rows="[]" caption="No invoices" empty-message="No invoices yet" />
        <DataTable :columns="columns" :rows="rows" caption="Loading invoices" loading loading-message="Loading invoices" />
      </div>
    `,
  }),
};

export const Resizable: Story = {
  render: () => ({
    components: { DataTable },
    setup: () => ({
      columns: columns.map((column) => ({ ...column, width: "10rem", minWidth: 80 })),
      rows,
    }),
    template: '<DataTable :columns="columns" :rows="rows" caption="Invoices" resizable />',
  }),
};

const manyRows: Invoice[] = Array.from({ length: 10_000 }, (_, index) => ({
  id: `inv-${index}`,
  customer: `Customer ${index}`,
  status: (["Paid", "Pending", "Overdue"] as const)[index % 3],
  amount: (index * 37) % 1000,
  due: `2025-01-${String((index % 28) + 1).padStart(2, "0")}`,
}));

/** 10,000 rows: only the ones in view are in the DOM. Scroll, or focus the table and press End. */
export const Virtualized: Story = {
  render: () => ({
    components: { DataTable },
    setup: () => ({ columns, rows: manyRows }),
    template: `
      <div class="w-[44rem]">
        <DataTable :columns="columns" :rows="rows" caption="10,000 invoices" virtualized :height="360" />
      </div>
    `,
  }),
};

/** No rows. */
export const Empty: Story = {
  render: () => ({
    components: { DataTable },
    setup: () => ({ columns }),
    template:
      '<DataTable :columns="columns" :rows="[]" caption="Invoices" empty-message="No invoices yet" />',
  }),
};

/** Rows are on their way: the table is marked busy. */
export const Loading: Story = {
  render: () => ({
    components: { DataTable },
    setup: () => ({ columns }),
    template: '<DataTable :columns="columns" :rows="[]" caption="Invoices" loading />',
  }),
};

/** Loading failed: an alert with a retry button. */
export const Error: Story = {
  render: () => ({
    components: { DataTable },
    setup: () => ({ columns, retry: () => undefined }),
    template: `
      <DataTable
        :columns="columns"
        :rows="[]"
        caption="Invoices"
        error
        error-message="Could not load the invoices."
        :on-retry="retry"
      />
    `,
  }),
};

/** A list of cards written on `useDataTable` alone: sorting, selection and the announcement, no DataTable. */
export const CustomView: Story = {
  render: () => ({
    setup() {
      const table = useDataTable<Invoice>(() => ({ columns, rows }));
      return { table };
    },
    template: `
      <div class="flex flex-col gap-3 w-[28rem]">
        <button type="button" @click="table.requestSort('amount')">Sort by amount</button>
        <ul class="flex flex-col gap-2">
          <li v-for="entry in table.entries.value" :key="entry.key">
            <label>
              <input
                type="checkbox"
                :checked="table.isSelected(entry.key)"
                @change="table.toggleRow(entry.key, $event.target.checked)"
              />
              {{ entry.row.customer }}: \${{ entry.row.amount }}
            </label>
          </li>
        </ul>
        <p aria-live="polite">{{ table.announcement.value }}</p>
      </div>
    `,
  }),
};
