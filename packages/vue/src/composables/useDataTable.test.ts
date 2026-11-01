import { defineComponent, h, nextTick, reactive } from "vue";
import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, it, vi } from "vitest";
import { useDataTable } from "./useDataTable";
import type { DataTableColumn, UseDataTableOptions } from "../types/table";

interface Item extends Record<string, unknown> {
  id: string;
  title: string;
  stock: number;
}

const columns: DataTableColumn<Item>[] = [
  { key: "title", header: "Title", sortable: true },
  { key: "stock", header: "Stock", sortable: true, minWidth: 60, maxWidth: 300 },
];
const rows: Item[] = [
  { id: "a", title: "Pen", stock: 5 },
  { id: "b", title: "Ink", stock: 20 },
  { id: "c", title: "Pad", stock: 1 },
];

const setup = (extra: Partial<UseDataTableOptions<Item>> = {}) =>
  useDataTable<Item>(() => ({ columns, rows, ...extra }));

describe("useDataTable", () => {
  it("returns the rows with their original index and key", () => {
    const table = setup();
    expect(table.entries.value.map((entry) => [entry.key, entry.index])).toEqual([
      ["a", 0],
      ["b", 1],
      ["c", 2],
    ]);
    expect(table.keys.value).toEqual(["a", "b", "c"]);
  });

  it("sorts, announces and reports the sort", () => {
    const onSortChange = vi.fn();
    const table = setup({ onSortChange });
    table.requestSort("stock");
    expect(table.entries.value.map((entry) => entry.key)).toEqual(["c", "a", "b"]);
    expect(table.announcement.value).toBe("Sorted by Stock, ascending");
    expect(onSortChange).toHaveBeenCalledWith({ key: "stock", direction: "ascending" });
    table.requestSort("stock");
    expect(table.entries.value[0].key).toBe("b");
    table.requestSort("missing");
    expect(table.announcement.value).toBe("Sorted by missing, ascending");
  });

  it("follows a controlled sort and selection without keeping its own", () => {
    const table = setup({
      sort: { key: "title", direction: "ascending" },
      selectedKeys: ["a"],
      rowKey: (row) => row.id,
    });
    table.requestSort("stock");
    table.toggleRow("b", true);
    expect(table.entries.value.map((entry) => entry.key)).toEqual(["b", "c", "a"]);
    expect(table.selectedKeys.value).toEqual(["a"]);
  });

  it("selects rows and all rows", () => {
    const onSelectionChange = vi.fn();
    const table = setup({ onSelectionChange });
    table.toggleRow("a", true);
    expect(table.isSelected("a")).toBe(true);
    expect(table.someSelected.value).toBe(true);
    expect(table.allSelected.value).toBe(false);
    table.toggleAll(true);
    expect(table.allSelected.value).toBe(true);
    table.toggleAll(false);
    expect(table.selectedKeys.value).toEqual([]);
    expect(onSelectionChange).toHaveBeenCalledTimes(3);
  });

  it("falls back to the index for rows without an id", () => {
    const table = useDataTable(() => ({
      columns: [{ key: "title", header: "T" }],
      rows: [{ title: "x" }, { title: "y" }],
    }));
    expect(table.keys.value).toEqual(["0", "1"]);
  });

  it("resizes columns inside their range, by value and by key", () => {
    const onColumnWidthsChange = vi.fn();
    const table = setup({ onColumnWidthsChange });
    const stock = columns[1];
    expect(table.columnWidth(stock)).toBe(160);
    table.resizeColumn(stock, 10);
    expect(table.columnWidth(stock)).toBe(60);
    expect(table.resizeColumnByKey(stock, "End")).toBe(true);
    expect(table.columnWidth(stock)).toBe(300);
    expect(table.resizeColumnByKey(stock, "Enter")).toBe(false);
    expect(onColumnWidthsChange).toHaveBeenLastCalledWith({ stock: 300 });
  });

  it("recomputes when the options change", async () => {
    const state = reactive({ rows: [...rows] });
    const table = useDataTable<Item>(() => ({ columns, rows: state.rows }));
    state.rows = rows.slice(0, 1);
    await nextTick();
    expect(table.keys.value).toEqual(["a"]);
  });
});

// A custom view that uses nothing but the composable: this is the documented example.
const ProductList = defineComponent({
  setup() {
    const table = useDataTable<Item>(() => ({ columns, rows }));
    return () =>
      h("section", [
        h("button", { type: "button", onClick: () => table.requestSort("title") }, "Sort by title"),
        h(
          "ul",
          table.entries.value.map(({ row, key }) =>
            h("li", { key }, [
              h("input", {
                type: "checkbox",
                "aria-label": `Pick ${row.title}`,
                checked: table.isSelected(key),
                onChange: (event: Event) =>
                  table.toggleRow(key, (event.target as HTMLInputElement).checked),
              }),
              `${row.title} (${row.stock})`,
            ]),
          ),
        ),
        h("p", { "aria-live": "polite" }, table.announcement.value),
      ]);
  },
});

describe("useDataTable custom view", () => {
  it("drives a list of cards with no DataTable involved", async () => {
    render(ProductList);
    await fireEvent.click(screen.getByRole("button", { name: "Sort by title" }));
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Ink (20)",
      "Pad (1)",
      "Pen (5)",
    ]);
    await fireEvent.click(screen.getByRole("checkbox", { name: "Pick Ink" }));
    expect(screen.getByRole("checkbox", { name: "Pick Ink" })).toBeChecked();
    expect(screen.getByText("Sorted by Title, ascending")).toBeInTheDocument();
  });
});
