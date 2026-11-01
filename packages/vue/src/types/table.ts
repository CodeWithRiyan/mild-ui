// packages/vue/src/types/table.ts
// Table / DataTable component types.
import type { ComputedRef, Ref, VNodeChild } from "vue";

export type TableVariant = "simple" | "striped" | "outline";
export type TableSize = "sm" | "md" | "lg";
export type TableAlign = "left" | "center" | "right";
export type TableSortDirection = "ascending" | "descending";

export interface TableCoreProps {
  /** Visual style. Default `"simple"`. */
  variant?: TableVariant;
  /** Cell padding. Default `"md"`. */
  size?: TableSize;
  /** Highlight body rows on hover. */
  hoverable?: boolean;
  /** Keep the header row visible while the container scrolls. */
  stickyHeader?: boolean;
}

export interface TableUiClasses {
  /** The scroll container around the table. */
  container?: string;
}

export interface TableProps extends TableCoreProps {
  ui?: TableUiClasses;
}

export interface TableCaptionProps {
  /** Where the caption sits. Default `"top"`. */
  placement?: "top" | "bottom";
}

export interface TableRowProps {
  /** Marks the row as selected (`aria-selected`). */
  selected?: boolean;
}

export interface TableCellCoreProps {
  /** Horizontal alignment. */
  align?: TableAlign;
  /** Right-aligned tabular figures. */
  numeric?: boolean;
}

export interface TableHeadProps extends TableCellCoreProps {
  /** Current sort of this column (`aria-sort`); `"none"` marks it sortable but unsorted. */
  sort?: TableSortDirection | "none";
  /** Default `"col"`. */
  scope?: "col" | "row" | "colgroup" | "rowgroup";
}

export type TableCellProps = TableCellCoreProps;

export type DataTableRow = Record<string, unknown>;

export interface DataTableColumn<Row = DataTableRow> {
  /** Property of the row this column shows (and sorts by, unless `sortValue` is given). */
  key: string;
  /** Header text; also the accessible name of the sort button. */
  header: string;
  align?: TableAlign;
  numeric?: boolean;
  /** Renders a sort button in the header. */
  sortable?: boolean;
  /** Value to sort by instead of `row[key]`. */
  sortValue?: (row: Row) => string | number | null | undefined;
  /** CSS width of the column. */
  width?: string;
  /** Adds a drag and keyboard resize handle to this column's header (needs `resizable` on the table). */
  resizable?: boolean;
  /** Narrowest width in pixels when resized. Default `48`. */
  minWidth?: number;
  /** Widest width in pixels when resized. Default unlimited. */
  maxWidth?: number;
}

export interface DataTableSort {
  key: string;
  direction: TableSortDirection;
}

export interface DataTableUiClasses extends TableUiClasses {
  row?: string;
  head?: string;
  cell?: string;
}

export interface DataTableProps<Row = DataTableRow> extends TableCoreProps {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  /** Row property used as the stable key (default `"id"`, else the index), or a function. */
  rowKey?: string | ((row: Row, index: number) => string);
  /** Table caption: the table's accessible name. */
  caption?: string;
  /** `v-model:sort`: controlled sort. */
  sort?: DataTableSort | null;
  /** Initial sort when uncontrolled. */
  defaultSort?: DataTableSort | null;
  /** Render a checkbox per row and a select-all header. */
  selectable?: boolean;
  /** `v-model:selectedKeys`: controlled selection (row keys). */
  selectedKeys?: string[];
  /** Initial selection when uncontrolled. */
  defaultSelectedKeys?: string[];
  /** Accessible name of a row's checkbox. Default `"Select row N"`. */
  selectionLabel?: (row: Row, index: number) => string;
  /** Accessible name of the select-all checkbox. Default `"Select all rows"`. */
  selectAllLabel?: string;
  /** Shown across every column when there are no rows. Default `"No data"`. */
  emptyMessage?: string;
  /** Announces the table as busy and shows `loadingMessage` instead of the rows. */
  loading?: boolean;
  /** Default `"Loading..."`. */
  loadingMessage?: string;
  /** Shows a handle on every column that does not set `resizable: false`. */
  resizable?: boolean;
  /** Controlled column widths in pixels, by column key. */
  columnWidths?: Record<string, number>;
  /** Initial column widths when uncontrolled. */
  defaultColumnWidths?: Record<string, number>;
  /** Accessible name of a resize handle. Default `"Resize <header> column"`. */
  resizeLabel?: (header: string) => string;
  /** Renders only the rows in view; needs a fixed `rowHeight`. Beta. */
  virtualized?: boolean;
  /** Row height in pixels when `virtualized`. Default `44`. */
  rowHeight?: number;
  /** Height in pixels of the scrolling region when `virtualized`. Default `400`. */
  height?: number;
  /** Rows rendered beyond each edge of the view when `virtualized`. Default `4`. */
  overscan?: number;
  /** Shows the error state instead of the rows. */
  error?: boolean;
  /** Default `"Something went wrong"`. */
  errorMessage?: string;
  /** Label of the retry button, shown when `onRetry` is given. Default `"Try again"`. */
  retryLabel?: string;
  /** Builds the live-region text that announces a sort change. */
  sortAnnouncement?: (header: string, direction: TableSortDirection) => string;
  /** Called when the user clicks retry in the error state; the retry button shows only when given. */
  onRetry?: () => void;
  /** Text direction; flips the resize arrow keys. Default `"ltr"`. */
  dir?: "ltr" | "rtl";
  /** Custom cell renderer; the default prints `row[key]`. The `cell` slot is an alternative. */
  renderCell?: (row: Row, column: DataTableColumn<Row>, index: number) => VNodeChild;
  ui?: DataTableUiClasses;
}

/** One row with its original position and stable key. */
export interface DataTableEntry<Row = DataTableRow> {
  row: Row;
  /** Position in the `rows` you passed, before sorting. */
  index: number;
  key: string;
}

export interface UseDataTableOptions<Row = DataTableRow> {
  columns: DataTableColumn<Row>[];
  rows: Row[];
  rowKey?: string | ((row: Row, index: number) => string);
  /** Controlled sort. */
  sort?: DataTableSort | null;
  defaultSort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort) => void;
  /** Controlled selection (row keys). */
  selectedKeys?: string[];
  defaultSelectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  /** Controlled column widths in pixels. */
  columnWidths?: Record<string, number>;
  defaultColumnWidths?: Record<string, number>;
  onColumnWidthsChange?: (widths: Record<string, number>) => void;
  /** Text direction; flips the resize arrow keys. Default `"ltr"`. */
  dir?: "ltr" | "rtl";
  /** Builds the live-region text that announces a sort change. */
  sortAnnouncement?: (header: string, direction: TableSortDirection) => string;
}

export interface UseDataTableResult<Row = DataTableRow> {
  sort: ComputedRef<DataTableSort | null>;
  /** Rows in display order. */
  entries: ComputedRef<DataTableEntry<Row>[]>;
  /** Keys of all rows, in the order you passed them. */
  keys: ComputedRef<string[]>;
  /** Activates a column: ascending first, then the other way. */
  requestSort: (key: string) => void;
  selectedKeys: ComputedRef<string[]>;
  isSelected: (key: string) => boolean;
  toggleRow: (key: string, checked: boolean) => void;
  toggleAll: (checked: boolean) => void;
  allSelected: ComputedRef<boolean>;
  someSelected: ComputedRef<boolean>;
  /** The width in pixels a resizable column renders at. */
  columnWidth: (column: DataTableColumn<Row>) => number;
  /** Sets a column's width, held inside its `minWidth` and `maxWidth`. */
  resizeColumn: (column: DataTableColumn<Row>, width: number) => void;
  /** Applies a splitter key (Arrow, Home, End). Returns whether the key was handled. */
  resizeColumnByKey: (column: DataTableColumn<Row>, key: string) => boolean;
  /** Text for a polite live region; changes when the sort does. */
  announcement: Ref<string>;
}
