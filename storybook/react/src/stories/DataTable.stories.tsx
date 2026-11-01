import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  Badge,
  DataTable,
  Text,
  useDataTable,
  type DataTableColumn,
  type DataTableSort,
} from "@mild-ui/react";

interface Invoice {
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
];

const statusScheme = (status: Invoice["status"]) =>
  status === "Paid" ? "success" : status === "Overdue" ? "danger" : "warning";

const meta = {
  title: "Data Display/DataTable",
  component: DataTable,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Hand `DataTable` your `columns` and `rows` and get sorting (`aria-sort`, per the [WAI-ARIA APG sortable table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/)) and row selection (`aria-selected` plus a tri-state select-all checkbox). Sortable headers are buttons: Enter and Space sort. Columns can be resized (`resizable`, a [window splitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/): drag or Arrow, Home, End) and rows windowed (`virtualized`), so 10,000 rows render in a few milliseconds. Sort changes are announced in a polite live region. This component is **beta**: its props may still change in a minor release. For other markup, build on the `useDataTable` hook (see the CustomView story). Keyboard tests: `DataTable/DataTable.features.test.tsx`.",
      },
    },
  },
  args: { columns: [], rows: [] },
} satisfies Meta<typeof DataTable>;

export default meta;

type Story = StoryObj<typeof meta>;

function SortableDemo() {
  const [sort, setSort] = useState<DataTableSort | null>({ key: "due", direction: "ascending" });
  return (
    <div className="flex flex-col gap-3 w-[44rem]">
      <DataTable
        columns={columns}
        rows={rows}
        caption="Invoices"
        sort={sort}
        onSortChange={setSort}
        hoverable
      />
      <Text as="p" fontSize="sm" color="muted">
        Sort: {sort ? `${sort.key} ${sort.direction}` : "none"}
      </Text>
    </div>
  );
}

export const Sortable = {
  render: () => <SortableDemo />,
} satisfies Story;

function SelectableDemo() {
  const [selectedKeys, setSelectedKeys] = useState<string[]>(["inv-2"]);
  return (
    <div className="flex flex-col gap-3 w-[46rem]">
      <DataTable
        columns={columns}
        rows={rows}
        caption="Invoices"
        selectable
        selectedKeys={selectedKeys}
        onSelectionChange={setSelectedKeys}
        selectionLabel={(row) => `Select ${row.customer}`}
        variant="striped"
      />
      <Text as="p" fontSize="sm" color="muted">
        Selected: {selectedKeys.join(", ") || "none"}
      </Text>
    </div>
  );
}

export const Selectable = {
  render: () => <SelectableDemo />,
} satisfies Story;

export const CustomCells = {
  render: () => (
    <DataTable
      columns={columns}
      rows={rows}
      caption="Invoices"
      className="w-[44rem]"
      renderCell={(row, column) => {
        if (column.key === "status") {
          return <Badge colorScheme={statusScheme(row.status)}>{row.status}</Badge>;
        }
        if (column.key === "amount") return `$${row.amount.toFixed(2)}`;
        return String(row[column.key as keyof Invoice]);
      }}
    />
  ),
} satisfies Story;

export const EmptyAndLoading = {
  render: () => (
    <div className="flex flex-col gap-6 w-[44rem]">
      <DataTable columns={columns} rows={[]} caption="No invoices" emptyMessage="No invoices yet" />
      <DataTable
        columns={columns}
        rows={rows}
        caption="Loading invoices"
        loading
        loadingMessage="Loading invoices"
      />
    </div>
  ),
} satisfies Story;

export const Resizable = {
  render: () => (
    <DataTable
      columns={columns.map((column) => ({ ...column, width: "10rem", minWidth: 80 }))}
      rows={rows}
      caption="Invoices"
      resizable
    />
  ),
} satisfies Story;

const manyRows: Invoice[] = Array.from({ length: 10_000 }, (_, index) => ({
  id: `inv-${index}`,
  customer: `Customer ${index}`,
  status: (["Paid", "Pending", "Overdue"] as const)[index % 3],
  amount: (index * 37) % 1000,
  due: `2025-01-${String((index % 28) + 1).padStart(2, "0")}`,
}));

/** 10,000 rows: only the ones in view are in the DOM. Scroll, or focus the table and press End. */
export const Virtualized = {
  render: () => (
    <div className="w-[44rem]">
      <DataTable
        columns={columns}
        rows={manyRows}
        caption="10,000 invoices"
        virtualized
        height={360}
      />
    </div>
  ),
} satisfies Story;

/** No rows. */
export const Empty = {
  render: () => (
    <DataTable columns={columns} rows={[]} caption="Invoices" emptyMessage="No invoices yet" />
  ),
} satisfies Story;

/** Rows are on their way: the table is marked busy. */
export const Loading = {
  render: () => <DataTable columns={columns} rows={[]} caption="Invoices" loading />,
} satisfies Story;

/** Loading failed: an alert with a retry button. */
export const Error = {
  render: () => (
    <DataTable
      columns={columns}
      rows={[]}
      caption="Invoices"
      error
      errorMessage="Could not load the invoices."
      onRetry={() => undefined}
    />
  ),
} satisfies Story;

function CustomViewDemo() {
  const table = useDataTable({ columns, rows });
  return (
    <div className="flex flex-col gap-3 w-[28rem]">
      <button type="button" onClick={() => table.requestSort("amount")}>
        Sort by amount
      </button>
      <ul className="flex flex-col gap-2">
        {table.entries.map(({ row, key }) => (
          <li key={key}>
            <label>
              <input
                type="checkbox"
                checked={table.isSelected(key)}
                onChange={(event) => table.toggleRow(key, event.target.checked)}
              />{" "}
              {row.customer}: ${row.amount}
            </label>
          </li>
        ))}
      </ul>
      <p aria-live="polite">{table.announcement}</p>
    </div>
  );
}

/** A list of cards written on `useDataTable` alone: sorting, selection and the announcement, no DataTable. */
export const CustomView = { render: () => <CustomViewDemo /> } satisfies Story;
