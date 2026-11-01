// packages/vue/src/composables/useDataTable.ts
import { computed, ref, type ComputedRef, type Ref } from "vue";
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
  DataTableRow,
  DataTableSort,
  UseDataTableOptions,
  UseDataTableResult,
} from "../types/table";

function keyOfRow<Row>(
  rowKey: UseDataTableOptions<Row>["rowKey"],
  row: Row,
  index: number,
): string {
  if (typeof rowKey === "function") return rowKey(row, index);
  const value = (row as Record<string, unknown>)[rowKey ?? "id"];
  return value === undefined || value === null ? String(index) : String(value);
}

/** State that follows `read()` when it returns a value, else keeps its own copy. */
function useControllable<Value>(
  read: () => Value | undefined,
  initial: Value,
  notify: (value: Value) => void,
): [ComputedRef<Value>, (next: Value) => void] {
  const internal = ref(initial) as Ref<Value>;
  const value = computed(() => {
    const controlled = read();
    return controlled !== undefined ? controlled : internal.value;
  });
  const set = (next: Value) => {
    if (read() === undefined) internal.value = next;
    notify(next);
  };
  return [value, set];
}

/**
 * The state of a data table, with no markup: sorting, selection, column widths and the sort
 * announcement. `DataTable` is built on it; use it to render your own table, list or cards. Pass a
 * getter so props stay reactive: `useDataTable(() => ({ columns, rows: props.rows }))`. Each piece
 * can be controlled or left to the composable. Behaviour lives in `@mild-ui/primitives/data-table`.
 */
export function useDataTable<Row = DataTableRow>(
  getOptions: () => UseDataTableOptions<Row>,
): UseDataTableResult<Row> {
  const initial = getOptions();
  const [sort, setSort] = useControllable<DataTableSort | null>(
    () => getOptions().sort,
    initial.defaultSort ?? null,
    (next) => getOptions().onSortChange?.(next as DataTableSort),
  );
  const [selectedKeys, setSelected] = useControllable<string[]>(
    () => getOptions().selectedKeys,
    initial.defaultSelectedKeys ?? [],
    (next) => getOptions().onSelectionChange?.(next),
  );
  const [widths, setWidths] = useControllable<Record<string, number>>(
    () => getOptions().columnWidths,
    initial.defaultColumnWidths ?? {},
    (next) => getOptions().onColumnWidthsChange?.(next),
  );
  const announcement = ref("");

  const keys = computed(() => {
    const { rows, rowKey } = getOptions();
    return rows.map((row, index) => keyOfRow(rowKey, row, index));
  });
  const entries = computed(() => {
    const { rows, columns } = getOptions();
    const indexOf = new Map<Row, number>(rows.map((row, index) => [row, index]));
    return sortRows(rows, columns, sort.value).map((row): DataTableEntry<Row> => {
      const index = indexOf.get(row) ?? 0;
      return { row, index, key: keys.value[index] };
    });
  });
  const selection = computed(() => selectionState(keys.value, selectedKeys.value));

  function requestSort(key: string): void {
    const options = getOptions();
    const next = nextSort(sort.value, key);
    const header = options.columns.find((column) => column.key === key)?.header ?? key;
    announcement.value = (options.sortAnnouncement ?? describeSort)(header, next.direction);
    setSort(next);
  }

  const columnWidth = (column: DataTableColumn<Row>) =>
    resolveColumnWidth(column, widths.value[column.key]);
  const resizeColumn = (column: DataTableColumn<Row>, width: number) =>
    setWidths({
      ...widths.value,
      [column.key]: clampColumnWidth(width, columnWidthRange(column)),
    });

  function resizeColumnByKey(column: DataTableColumn<Row>, key: string): boolean {
    const dir = getOptions().dir ?? "ltr";
    const next = resizeKeyWidth(key, columnWidth(column), columnWidthRange(column), dir);
    if (next === null) return false;
    resizeColumn(column, next);
    return true;
  }

  return {
    sort,
    entries,
    keys,
    requestSort,
    selectedKeys,
    isSelected: (key) => selectedKeys.value.includes(key),
    toggleRow: (key, checked) => setSelected(toggleKey(selectedKeys.value, key, checked)),
    toggleAll: (checked) => setSelected(checked ? keys.value : []),
    allSelected: computed(() => selection.value.all),
    someSelected: computed(() => selection.value.some),
    columnWidth,
    resizeColumn,
    resizeColumnByKey,
    announcement,
  };
}
