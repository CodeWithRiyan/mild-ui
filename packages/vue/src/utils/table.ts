// packages/vue/src/utils/table.ts
// Sorting helpers shared by the DataTable implementations.
import type { DataTableColumn } from "../types/table";

/** The value a column sorts by: `sortValue(row)`, else `row[key]`. */
export function sortValueOf<Row>(column: DataTableColumn<Row>, row: Row): unknown {
  if (column.sortValue) return column.sortValue(row);
  return (row as Record<string, unknown>)[column.key];
}

export { compareSortValues, nextSort, sortRows } from "@mild-ui/primitives/data-table";
