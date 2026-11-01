// packages/react/src/hooks/useDataTable.ts
import * as React from "react";
import {
  columnWidthRange,
  clampColumnWidth,
  describeSort,
  nextSort,
  resizeKeyWidth,
  resolveColumnWidth,
  selectionState,
  sortRows,
  toggleKey,
} from "@mild-ui/primitives/data-table";
import type {
  DataTableColumn,
  DataTableEntry,
  DataTableSort,
  UseDataTableOptions,
  UseDataTableResult,
} from "../types";

type RowKey<Row> = string | ((row: Row, index: number) => string) | undefined;

function keyOfRow<Row>(rowKey: RowKey<Row>, row: Row, index: number): string {
  if (typeof rowKey === "function") return rowKey(row, index);
  const value = (row as Record<string, unknown>)[rowKey ?? "id"];
  return value === undefined || value === null ? String(index) : String(value);
}

/** State that follows `controlled` when given, else keeps its own copy. */
function useControllable<Value>(
  controlled: Value | undefined,
  initial: Value,
  notify: ((value: Value) => void) | undefined,
): [Value, (next: Value) => void] {
  const [internal, setInternal] = React.useState<Value>(initial);
  const value = controlled !== undefined ? controlled : internal;
  const set = (next: Value) => {
    if (controlled === undefined) setInternal(next);
    notify?.(next);
  };
  return [value, set];
}

const NO_SORT = null;
const NO_SELECTION: string[] = [];
const NO_WIDTHS: Record<string, number> = {};

/**
 * The state of a data table, with no markup: sorting, selection, column widths and the sort
 * announcement. `DataTable` is built on it; use it to render your own table, list or cards.
 * Each piece can be controlled or left to the hook. Behaviour lives in
 * `@mild-ui/primitives/data-table`.
 */
export function useDataTable<Row>(options: UseDataTableOptions<Row>): UseDataTableResult<Row> {
  const { columns, rows, rowKey, dir = "ltr" } = options;
  const [sortState, setSort] = useControllable<DataTableSort | null>(
    options.sort,
    options.defaultSort ?? NO_SORT,
    options.onSortChange as ((sort: DataTableSort | null) => void) | undefined,
  );
  const [selectedKeys, setSelected] = useControllable(
    options.selectedKeys,
    options.defaultSelectedKeys ?? NO_SELECTION,
    options.onSelectionChange,
  );
  const [widths, setWidths] = useControllable(
    options.columnWidths,
    options.defaultColumnWidths ?? NO_WIDTHS,
    options.onColumnWidthsChange,
  );
  const [announcement, setAnnouncement] = React.useState("");

  const keys = React.useMemo(
    () => rows.map((row, index) => keyOfRow(rowKey, row, index)),
    [rows, rowKey],
  );
  const entries = React.useMemo(() => {
    const indexOf = new Map<Row, number>(rows.map((row, index) => [row, index]));
    return sortRows(rows, columns, sortState).map((row): DataTableEntry<Row> => {
      const index = indexOf.get(row) ?? 0;
      return { row, index, key: keys[index] };
    });
  }, [rows, columns, sortState, keys]);

  const requestSort = (key: string) => {
    const next = nextSort(sortState, key);
    const header = columns.find((column) => column.key === key)?.header ?? key;
    const describe = options.sortAnnouncement ?? describeSort;
    setAnnouncement(describe(header, next.direction));
    setSort(next);
  };

  const columnWidth = (column: DataTableColumn<Row>) =>
    resolveColumnWidth(column, widths[column.key]);
  const resizeColumn = (column: DataTableColumn<Row>, width: number) =>
    setWidths({ ...widths, [column.key]: clampColumnWidth(width, columnWidthRange(column)) });
  const resizeColumnByKey = (column: DataTableColumn<Row>, key: string) => {
    const next = resizeKeyWidth(key, columnWidth(column), columnWidthRange(column), dir);
    if (next === null) return false;
    resizeColumn(column, next);
    return true;
  };

  const { all, some } = selectionState(keys, selectedKeys);
  return {
    sort: sortState,
    entries,
    keys,
    requestSort,
    selectedKeys,
    isSelected: (key) => selectedKeys.includes(key),
    toggleRow: (key, checked) => setSelected(toggleKey(selectedKeys, key, checked)),
    toggleAll: (checked) => setSelected(checked ? keys : []),
    allSelected: all,
    someSelected: some,
    columnWidth,
    resizeColumn,
    resizeColumnByKey,
    announcement,
  };
}
