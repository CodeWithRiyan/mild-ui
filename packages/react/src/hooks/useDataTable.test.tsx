import * as React from "react";
import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { useDataTable } from "./useDataTable";

interface Item {
  id: string;
  title: string;
  stock: number;
}

const columns = [
  { key: "title", header: "Title", sortable: true },
  { key: "stock", header: "Stock", sortable: true, minWidth: 60, maxWidth: 300 },
];
const rows: Item[] = [
  { id: "a", title: "Pen", stock: 5 },
  { id: "b", title: "Ink", stock: 20 },
  { id: "c", title: "Pad", stock: 1 },
];

describe("useDataTable", () => {
  it("returns the rows with their original index and key", () => {
    const { result } = renderHook(() => useDataTable({ columns, rows }));
    expect(result.current.entries.map((entry) => [entry.key, entry.index])).toEqual([
      ["a", 0],
      ["b", 1],
      ["c", 2],
    ]);
    expect(result.current.keys).toEqual(["a", "b", "c"]);
  });

  it("sorts, announces and reports the sort", () => {
    const onSortChange = vi.fn();
    const { result } = renderHook(() => useDataTable({ columns, rows, onSortChange }));
    act(() => result.current.requestSort("stock"));
    expect(result.current.entries.map((entry) => entry.key)).toEqual(["c", "a", "b"]);
    expect(result.current.announcement).toBe("Sorted by Stock, ascending");
    expect(onSortChange).toHaveBeenCalledWith({ key: "stock", direction: "ascending" });
    act(() => result.current.requestSort("stock"));
    expect(result.current.entries[0].key).toBe("b");
    act(() => result.current.requestSort("missing"));
    expect(result.current.announcement).toBe("Sorted by missing, ascending");
  });

  it("follows a controlled sort and selection without keeping its own", () => {
    const { result } = renderHook(() =>
      useDataTable({
        columns,
        rows,
        sort: { key: "title", direction: "ascending" },
        selectedKeys: ["a"],
        rowKey: (row) => row.id,
      }),
    );
    act(() => result.current.requestSort("stock"));
    act(() => result.current.toggleRow("b", true));
    expect(result.current.entries.map((entry) => entry.key)).toEqual(["b", "c", "a"]);
    expect(result.current.selectedKeys).toEqual(["a"]);
  });

  it("selects rows and all rows", () => {
    const onSelectionChange = vi.fn();
    const { result } = renderHook(() => useDataTable({ columns, rows, onSelectionChange }));
    act(() => result.current.toggleRow("a", true));
    expect(result.current.isSelected("a")).toBe(true);
    expect(result.current.someSelected).toBe(true);
    expect(result.current.allSelected).toBe(false);
    act(() => result.current.toggleAll(true));
    expect(result.current.allSelected).toBe(true);
    act(() => result.current.toggleAll(false));
    expect(result.current.selectedKeys).toEqual([]);
    expect(onSelectionChange).toHaveBeenCalledTimes(3);
  });

  it("falls back to the index for rows without an id", () => {
    const bare = [{ title: "x" }, { title: "y" }];
    const { result } = renderHook(() =>
      useDataTable({ columns: [{ key: "title", header: "T" }], rows: bare }),
    );
    expect(result.current.keys).toEqual(["0", "1"]);
  });

  it("resizes columns inside their range, by value and by key", () => {
    const onColumnWidthsChange = vi.fn();
    const { result } = renderHook(() => useDataTable({ columns, rows, onColumnWidthsChange }));
    const stock = columns[1];
    expect(result.current.columnWidth(stock)).toBe(160);
    act(() => result.current.resizeColumn(stock, 10));
    expect(result.current.columnWidth(stock)).toBe(60);
    let handled = false;
    act(() => {
      handled = result.current.resizeColumnByKey(stock, "End");
    });
    expect(handled).toBe(true);
    expect(result.current.columnWidth(stock)).toBe(300);
    act(() => {
      handled = result.current.resizeColumnByKey(stock, "Enter");
    });
    expect(handled).toBe(false);
    expect(onColumnWidthsChange).toHaveBeenLastCalledWith({ stock: 300 });
  });
});

// A custom view that uses nothing but the hook: this is the documented example.
function ProductList() {
  const table = useDataTable({ columns, rows });
  return (
    <section>
      <button type="button" onClick={() => table.requestSort("title")}>
        Sort by title
      </button>
      <ul>
        {table.entries.map(({ row, key }) => (
          <li key={key}>
            <input
              type="checkbox"
              aria-label={`Pick ${row.title}`}
              checked={table.isSelected(key)}
              onChange={(event) => table.toggleRow(key, event.target.checked)}
            />
            {row.title} ({row.stock})
          </li>
        ))}
      </ul>
      <p aria-live="polite">{table.announcement}</p>
    </section>
  );
}

describe("useDataTable custom view", () => {
  it("drives a list of cards with no DataTable involved", async () => {
    const user = userEvent.setup();
    render(<ProductList />);
    await user.click(screen.getByRole("button", { name: "Sort by title" }));
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Ink (20)",
      "Pad (1)",
      "Pen (5)",
    ]);
    await user.click(screen.getByRole("checkbox", { name: "Pick Ink" }));
    expect(screen.getByRole("checkbox", { name: "Pick Ink" })).toBeChecked();
    expect(screen.getByText("Sorted by Title, ascending")).toBeInTheDocument();
  });
});
