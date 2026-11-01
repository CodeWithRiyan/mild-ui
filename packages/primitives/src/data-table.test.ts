import { describe, expect, it } from "vitest";
import {
  COLUMN_RESIZE_STEP,
  DEFAULT_COLUMN_WIDTH,
  DEFAULT_MIN_COLUMN_WIDTH,
  columnWidthRange,
  resolveColumnWidth,
  clampColumnWidth,
  compareSortValues,
  describeSort,
  nextSort,
  resizeKeyWidth,
  selectionState,
  sortRows,
  toggleKey,
} from "./data-table";

interface Row {
  id: string;
  name: string | null;
  amount?: number;
}

const columns = [
  { key: "name" },
  { key: "amount" },
  { key: "double", sortValue: (row: Row) => (row.amount ?? 0) * 2 },
];

const rows: Row[] = [
  { id: "a", name: "Grace", amount: 125 },
  { id: "b", name: "Ada", amount: 250 },
  { id: "c", name: null, amount: 250 },
  { id: "d", name: "Alan" },
];

const ids = (list: Row[]) => list.map((row) => row.id);

describe("compareSortValues", () => {
  it("sorts nullish values last, numbers numerically and strings naturally", () => {
    expect(compareSortValues(null, undefined)).toBe(0);
    expect(compareSortValues(undefined, 1)).toBeGreaterThan(0);
    expect(compareSortValues(1, null)).toBeLessThan(0);
    expect(compareSortValues(9, 10)).toBeLessThan(0);
    expect(compareSortValues("item 2", "item 10")).toBeLessThan(0);
    expect(compareSortValues("a", "B")).toBeLessThan(0);
  });
});

describe("sortRows", () => {
  it("returns the same array without a sort or for an unknown column", () => {
    expect(sortRows(rows, columns, null)).toBe(rows);
    expect(sortRows(rows, columns, { key: "nope", direction: "ascending" })).toBe(rows);
  });

  it("orders by the column value, keeps ties stable and puts nullish last when ascending", () => {
    expect(ids(sortRows(rows, columns, { key: "name", direction: "ascending" }))).toEqual([
      "b",
      "d",
      "a",
      "c",
    ]);
    expect(ids(sortRows(rows, columns, { key: "amount", direction: "descending" }))).toEqual([
      "d",
      "b",
      "c",
      "a",
    ]);
  });

  it("sorts by sortValue when the column has one", () => {
    expect(ids(sortRows(rows, columns, { key: "double", direction: "ascending" }))).toEqual([
      "d",
      "a",
      "b",
      "c",
    ]);
  });

  it("does not mutate the input", () => {
    const copy = [...rows];
    sortRows(rows, columns, { key: "name", direction: "descending" });
    expect(rows).toEqual(copy);
  });
});

describe("nextSort", () => {
  it("starts ascending, then flips", () => {
    const first = nextSort(null, "name");
    expect(first).toEqual({ key: "name", direction: "ascending" });
    expect(nextSort(first, "name")).toEqual({ key: "name", direction: "descending" });
    expect(nextSort({ key: "name", direction: "descending" }, "name").direction).toBe("ascending");
    expect(nextSort(first, "amount")).toEqual({ key: "amount", direction: "ascending" });
  });
});

describe("describeSort", () => {
  it("builds the live-region message", () => {
    expect(describeSort("Amount", "ascending")).toBe("Sorted by Amount, ascending");
    expect(describeSort("Amount", "descending")).toBe("Sorted by Amount, descending");
  });
});

describe("selection helpers", () => {
  it("toggles a key without mutating or duplicating", () => {
    const selected = ["a"];
    expect(toggleKey(selected, "b", true)).toEqual(["a", "b"]);
    expect(toggleKey(selected, "a", true)).toEqual(["a"]);
    expect(toggleKey(selected, "a", false)).toEqual([]);
    expect(selected).toEqual(["a"]);
  });

  it("reports none, some and all", () => {
    expect(selectionState([], ["a"])).toEqual({ all: false, some: false });
    expect(selectionState(["a", "b"], [])).toEqual({ all: false, some: false });
    expect(selectionState(["a", "b"], ["a"])).toEqual({ all: false, some: true });
    expect(selectionState(["a", "b"], ["b", "a", "z"])).toEqual({ all: true, some: true });
  });
});

describe("column width", () => {
  it("clamps into the range and survives bad input", () => {
    expect(clampColumnWidth(10, { min: 40, max: 300 })).toBe(40);
    expect(clampColumnWidth(999, { min: 40, max: 300 })).toBe(300);
    expect(clampColumnWidth(120.4, { min: 40, max: 300 })).toBe(120);
    expect(clampColumnWidth(Number.NaN, { min: 40, max: 300 })).toBe(40);
    expect(clampColumnWidth(500, { min: 40 })).toBe(500);
  });

  it("maps splitter keys to widths, mirrored in rtl", () => {
    const range = { min: 40, max: 300 };
    expect(resizeKeyWidth("ArrowRight", 100, range, "ltr")).toBe(100 + COLUMN_RESIZE_STEP);
    expect(resizeKeyWidth("ArrowLeft", 100, range, "ltr")).toBe(100 - COLUMN_RESIZE_STEP);
    expect(resizeKeyWidth("ArrowRight", 100, range, "rtl")).toBe(100 - COLUMN_RESIZE_STEP);
    expect(resizeKeyWidth("ArrowLeft", 100, range, "rtl")).toBe(100 + COLUMN_RESIZE_STEP);
    expect(resizeKeyWidth("Home", 100, range, "ltr")).toBe(40);
    expect(resizeKeyWidth("End", 100, range, "ltr")).toBe(300);
    expect(resizeKeyWidth("End", 100, { min: 40 }, "ltr")).toBeNull();
    expect(resizeKeyWidth("Enter", 100, range, "ltr")).toBeNull();
    expect(resizeKeyWidth("ArrowRight", 299, range, "ltr")).toBe(300);
  });
});

describe("resolveColumnWidth", () => {
  it("prefers the stored width, then a pixel width, then the default", () => {
    expect(resolveColumnWidth({}, 200)).toBe(200);
    expect(resolveColumnWidth({ width: "120px" })).toBe(120);
    expect(resolveColumnWidth({ width: " 90 " })).toBe(90);
    expect(resolveColumnWidth({ width: "10rem" })).toBe(DEFAULT_COLUMN_WIDTH);
    expect(resolveColumnWidth({})).toBe(DEFAULT_COLUMN_WIDTH);
  });

  it("keeps the result inside the column range", () => {
    expect(resolveColumnWidth({ minWidth: 100 }, 20)).toBe(100);
    expect(resolveColumnWidth({ maxWidth: 150 }, 400)).toBe(150);
    expect(columnWidthRange({})).toEqual({ min: DEFAULT_MIN_COLUMN_WIDTH, max: undefined });
  });
});
