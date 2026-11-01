/**
 * Headless data-table behaviour: sorting, selection and column resizing.
 *
 * Follows the WAI-ARIA Authoring Practices patterns for a sortable table and a window splitter:
 * https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/
 * https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
 *
 * Pure functions, no DOM: the frameworks keep the state (controlled or not) and render the markup.
 *   - Sorting is stable, numbers sort numerically, strings naturally, nullish values last.
 *   - A column resize handle is a splitter: Left/Right Arrow change the width by one step, Home
 *     and End jump to the minimum and the maximum. The arrows swap in right-to-left text.
 */

/** Pixels a resize handle moves per Arrow key press. */
export const COLUMN_RESIZE_STEP = 16;

export type SortDirection = "ascending" | "descending";

export interface SortState {
  key: string;
  direction: SortDirection;
}

export interface SortableColumn<Row> {
  key: string;
  /** Value to sort by instead of `row[key]`. */
  sortValue?: (row: Row) => unknown;
}

export interface WidthRange {
  min: number;
  max?: number;
}

// One collator for every comparison: `localeCompare` with options builds one per call.
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/** Numbers numerically, everything else as localized strings; nullish values sort last. */
export function compareSortValues(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return collator.compare(String(a), String(b));
}

function sortValueOf<Row>(column: SortableColumn<Row>, row: Row): unknown {
  if (column.sortValue) return column.sortValue(row);
  return (row as Record<string, unknown>)[column.key];
}

/** A copy of `rows` ordered by `sort`, or `rows` itself when there is nothing to sort by. */
export function sortRows<Row>(
  rows: Row[],
  columns: SortableColumn<Row>[],
  sort: SortState | null | undefined,
): Row[] {
  if (!sort) return rows;
  const column = columns.find((candidate) => candidate.key === sort.key);
  if (!column) return rows;
  const sign = sort.direction === "descending" ? -1 : 1;
  return rows
    .map((row, index) => ({ row, index, value: sortValueOf(column, row) }))
    .sort((left, right) => {
      const order = compareSortValues(left.value, right.value);
      // Stable: equal values keep their original order.
      return order === 0 ? left.index - right.index : order * sign;
    })
    .map((entry) => entry.row);
}

/** The sort after activating a column: ascending first, then the opposite direction. */
export function nextSort(current: SortState | null | undefined, key: string): SortState {
  if (current?.key !== key) return { key, direction: "ascending" };
  return { key, direction: current.direction === "ascending" ? "descending" : "ascending" };
}

/** The live-region message that announces a sort change. */
export function describeSort(header: string, direction: SortDirection): string {
  return `Sorted by ${header}, ${direction}`;
}

/** `selected` with `key` added or removed; never mutates and never duplicates. */
export function toggleKey(selected: readonly string[], key: string, checked: boolean): string[] {
  const without = selected.filter((entry) => entry !== key);
  return checked ? [...without, key] : without;
}

/** Whether every key, or at least one key, is selected. An empty table has neither. */
export function selectionState(
  keys: readonly string[],
  selected: readonly string[],
): { all: boolean; some: boolean } {
  const chosen = new Set(selected);
  const some = keys.some((key) => chosen.has(key));
  return { all: keys.length > 0 && keys.every((key) => chosen.has(key)), some };
}

/** `width` rounded to whole pixels and held inside `range`. */
export function clampColumnWidth(width: number, range: WidthRange): number {
  const rounded = Number.isFinite(width) ? Math.round(width) : range.min;
  const floored = Math.max(range.min, rounded);
  return range.max === undefined ? floored : Math.min(range.max, floored);
}

/** The width a splitter key asks for, or null when the key does nothing. */
export function resizeKeyWidth(
  key: string,
  current: number,
  range: WidthRange,
  dir: "ltr" | "rtl",
): number | null {
  const sign = dir === "rtl" ? -1 : 1;
  if (key === "ArrowRight") return clampColumnWidth(current + sign * COLUMN_RESIZE_STEP, range);
  if (key === "ArrowLeft") return clampColumnWidth(current - sign * COLUMN_RESIZE_STEP, range);
  if (key === "Home") return range.min;
  if (key === "End" && range.max !== undefined) return range.max;
  return null;
}

/** Narrowest a resizable column may get when it sets no `minWidth`. */
export const DEFAULT_MIN_COLUMN_WIDTH = 48;
/** Width of a resizable column that has no stored width and no pixel `width`. */
export const DEFAULT_COLUMN_WIDTH = 160;

export interface ResizableColumn {
  /** CSS width; only a plain pixel value ("120px", "120") seeds the resize width. */
  width?: string;
  minWidth?: number;
  maxWidth?: number;
}

/** The `[min, max]` a column may be resized to. */
export function columnWidthRange(column: ResizableColumn): WidthRange {
  return { min: column.minWidth ?? DEFAULT_MIN_COLUMN_WIDTH, max: column.maxWidth };
}

function pixelWidth(width: string | undefined): number | null {
  if (width === undefined) return null;
  const match = /^(\d+(?:\.\d+)?)(?:px)?$/.exec(width.trim());
  return match ? Number(match[1]) : null;
}

/** The width in pixels a resizable column renders at: stored, else its pixel width, else default. */
export function resolveColumnWidth(column: ResizableColumn, stored?: number): number {
  return clampColumnWidth(
    stored ?? pixelWidth(column.width) ?? DEFAULT_COLUMN_WIDTH,
    columnWidthRange(column),
  );
}
