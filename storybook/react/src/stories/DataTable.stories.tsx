import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  Badge,
  DataTable,
  Text,
  type DataTableColumn,
  type DataTableProps,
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
  { id: "inv-5", customer: "Margaret Hamilton", status: "Pending", amount: 310, due: "2025-02-14" },
];

const statusScheme = (status: Invoice["status"]) =>
  status === "Paid" ? "success" : status === "Overdue" ? "danger" : "warning";

/** `DataTable` is generic over its rows; the stories use invoices. */
const InvoiceTable = DataTable<Invoice>;

const meta = {
  title: "Data Display/DataTable",
  component: InvoiceTable,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Hand `DataTable` your `columns` and `rows` and get sorting (`aria-sort` per the [WAI-ARIA APG sortable table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/)) and row selection (`aria-selected` + a tri-state select-all checkbox), rendered with the `Table` parts. Keyboard behaviour is covered in `packages/react/src/components/DataTable/DataTable.test.tsx`.",
      },
    },
  },
  argTypes: {
    variant: { control: "radio", options: ["simple", "striped", "outline"] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    hoverable: { control: "boolean" },
    selectable: { control: "boolean" },
    loading: { control: "boolean" },
    columns: { control: false },
    rows: { control: false },
  },
  args: { columns, rows, caption: "Invoices" },
} satisfies Meta<typeof InvoiceTable>;

export default meta;

type Story = StoryObj<typeof meta>;

function SortableExample(args: DataTableProps<Invoice>) {
  const [sort, setSort] = useState<DataTableSort | null>({ key: "due", direction: "ascending" });
  return (
    <div className="flex flex-col gap-3 w-[44rem]">
      <DataTable hoverable {...args} sort={sort} onSortChange={setSort} />
      <Text as="p" fontSize="sm" color="muted">
        Sort: {sort ? `${sort.key} ${sort.direction}` : "none"}
      </Text>
    </div>
  );
}

export const Sortable = {
  render: (args) => <SortableExample {...args} />,
} satisfies Story;

function SelectableExample() {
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
  render: () => <SelectableExample />,
} satisfies Story;

export const CustomCells = {
  name: "Custom cells",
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

export const States = {
  name: "Empty and loading",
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
