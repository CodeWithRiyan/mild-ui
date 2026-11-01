"use client";

// packages/react/src/components/DataTable/DataTable.tsx
//
// Data-driven table: `columns` + `rows` in, a `Table` out, with client-side sorting (APG
// "Sortable Table": `aria-sort` on the header cell, a real button inside it), optional row
// selection, column resizing (APG window splitter) and windowed rows for long data. The state
// lives in `useDataTable`; this file is the stock presentation.
import * as React from "react";
import {
  computeVirtualWindow,
  keyScrollOffset,
  DEFAULT_OVERSCAN,
} from "@mild-ui/primitives/virtual-list";
import { useDataTable } from "../../hooks/useDataTable";
import type { DataTableColumn, DataTableCoreProps, DataTableSort } from "../../types";
import { cn } from "../../utils";
import { Table, TableCaption } from "../Table";
import { DataTableBody } from "./DataTableBody";
import { DataTableHead } from "./DataTableHead";

const DEFAULT_ROW_HEIGHT = 44;
const DEFAULT_HEIGHT = 400;

export interface DataTableProps<Row>
  extends
    DataTableCoreProps<Row>,
    Omit<React.TableHTMLAttributes<HTMLTableElement>, "rows" | "summary"> {
  /** Custom cell renderers by column key; the default prints `row[key]`. */
  renderCell?: (row: Row, column: DataTableColumn<Row>, index: number) => React.ReactNode;
  /** Replaces the empty message. */
  emptyState?: React.ReactNode;
  /** Replaces the loading spinner. */
  loadingState?: React.ReactNode;
  /** Replaces the error message and retry button. */
  errorState?: React.ReactNode;
  /** Shows a retry button in the error state. */
  onRetry?: () => void;
  /** Text direction; flips the resize arrow keys. Default `"ltr"`. */
  dir?: "ltr" | "rtl";
  /** Class names for the inner parts. */
  ui?: {
    container?: string;
    row?: string;
    head?: string;
    cell?: string;
  };
}

type Handlers = {
  onSortChange?: (sort: DataTableSort) => void;
  onSelectionChange?: (keys: string[]) => void;
  onColumnWidthsChange?: (widths: Record<string, number>) => void;
};

function DataTableInner<Row>(
  props: DataTableProps<Row> & Handlers,
  ref: React.ForwardedRef<HTMLTableElement>,
) {
  const {
    columns,
    rows,
    rowKey,
    caption,
    sort,
    defaultSort,
    onSortChange,
    selectable = false,
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    selectionLabel = (_row, index) => `Select row ${index + 1}`,
    selectAllLabel = "Select all rows",
    emptyMessage = "No data",
    loading = false,
    loadingMessage = "Loading...",
    error = false,
    errorMessage = "Something went wrong",
    retryLabel = "Try again",
    emptyState,
    loadingState,
    errorState,
    onRetry,
    renderCell,
    resizable = false,
    columnWidths,
    defaultColumnWidths,
    onColumnWidthsChange,
    resizeLabel = (header) => `Resize ${header} column`,
    sortAnnouncement,
    virtualized = false,
    rowHeight = DEFAULT_ROW_HEIGHT,
    height = DEFAULT_HEIGHT,
    overscan = DEFAULT_OVERSCAN,
    dir = "ltr",
    variant,
    size,
    hoverable,
    stickyHeader,
    ui,
    className,
    ...tableProps
  } = props;

  const table = useDataTable<Row>({
    columns,
    rows,
    rowKey,
    sort,
    defaultSort,
    onSortChange,
    selectedKeys,
    defaultSelectedKeys,
    onSelectionChange,
    columnWidths,
    defaultColumnWidths,
    onColumnWidthsChange,
    dir,
    sortAnnouncement,
  });
  const [scrollOffset, setScrollOffset] = React.useState(0);
  const columnCount = columns.length + (selectable ? 1 : 0);
  const window = virtualized
    ? computeVirtualWindow({
        count: table.entries.length,
        itemSize: rowHeight,
        viewportSize: height,
        scrollOffset,
        overscan,
      })
    : undefined;
  const tableWidth = resizable
    ? columns.reduce((sum, column) => sum + table.columnWidth(column), 0)
    : undefined;

  const grid = (
    <Table
      ref={ref}
      variant={variant}
      size={size}
      hoverable={hoverable}
      stickyHeader={virtualized ? undefined : stickyHeader}
      className={cn(virtualized && "mild-table--sticky-header", className)}
      ui={{ container: cn(ui?.container, virtualized && "mild-data-table__container") }}
      aria-rowcount={virtualized ? table.entries.length + 1 : undefined}
      {...tableProps}
      style={tableWidth ? { ...tableProps.style, width: tableWidth } : tableProps.style}
    >
      {caption && <TableCaption>{caption}</TableCaption>}
      <DataTableHead
        columns={columns}
        table={table}
        selectable={selectable}
        selectAllLabel={selectAllLabel}
        resizable={resizable}
        resizeLabel={resizeLabel}
        dir={dir}
        ui={ui}
      />
      <DataTableBody
        columns={columns}
        table={table}
        columnCount={columnCount}
        selectable={selectable}
        selectionLabel={selectionLabel}
        renderCell={renderCell}
        loading={loading}
        loadingMessage={loadingMessage}
        loadingState={loadingState}
        error={error}
        errorMessage={errorMessage}
        errorState={errorState}
        retryLabel={retryLabel}
        onRetry={onRetry}
        emptyMessage={emptyMessage}
        emptyState={emptyState}
        window={window}
        rowHeight={rowHeight}
        ui={ui}
      />
    </Table>
  );

  return (
    <div
      className={cn("mild-data-table", resizable && "mild-data-table--resizable")}
      aria-busy={loading || undefined}
    >
      {virtualized ? (
        // A focusable scrolling region that handles scroll keys, like a native scrollable.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
        <div
          className="mild-data-table__viewport"
          style={{ height }}
          // The scrolling region must be reachable by keyboard (WCAG 2.1.1).
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          role="region"
          aria-label={caption ?? "Table"}
          onScroll={(event) => setScrollOffset(event.currentTarget.scrollTop)}
          onKeyDown={(event) => {
            if (event.target !== event.currentTarget) return;
            const next = keyScrollOffset(event.key, {
              count: table.entries.length,
              itemSize: rowHeight,
              viewportSize: height,
              scrollOffset,
            });
            if (next === null) return;
            event.preventDefault();
            event.currentTarget.scrollTop = next;
            setScrollOffset(next);
          }}
        >
          {grid}
        </div>
      ) : (
        grid
      )}
      <div aria-live="polite" aria-atomic="true" className="mild-data-table__live">
        {table.announcement}
      </div>
    </div>
  );
}

/**
 * Table rendered from `columns` and `rows`. Sortable columns get a button in their header and
 * announce the direction through `aria-sort` and a live region; `selectable` adds a checkbox per
 * row (and a select-all header); `resizable` adds a splitter to each header; `virtualized` renders
 * only the rows in view, which keeps 10,000 rows fast. Sort, selection and column widths can each
 * be controlled or left to the component. For other markup, build on `useDataTable`.
 *
 * @beta
 */
export const DataTable = React.forwardRef(DataTableInner) as <Row>(
  props: DataTableProps<Row> & Handlers & { ref?: React.Ref<HTMLTableElement> },
) => React.ReactElement;
(DataTable as unknown as { displayName: string }).displayName = "DataTable";
