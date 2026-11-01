// packages/react/src/components/DataTable/DataTableHead.tsx
import * as React from "react";
import { columnWidthRange } from "@mild-ui/primitives/data-table";
import type { DataTableColumn, UseDataTableResult } from "../../types";
import { cn } from "../../utils";
import { Checkbox } from "../Checkbox";
import { ArrowUpIcon } from "../icons";
import { TableHead, TableHeader, TableRow } from "../Table";

interface ResizeHandleProps<Row> {
  column: DataTableColumn<Row>;
  table: UseDataTableResult<Row>;
  label: string;
  dir: "ltr" | "rtl";
}

interface DragState {
  startX: number;
  startWidth: number;
}

/** A window splitter on the edge of a header cell: drag it, or use Arrow, Home and End. */
function ResizeHandle<Row>({ column, table, label, dir }: ResizeHandleProps<Row>) {
  const drag = React.useRef<DragState | null>(null);
  const width = table.columnWidth(column);
  const range = columnWidthRange(column);
  const sign = dir === "rtl" ? -1 : 1;

  return (
    // A focusable separator is a window splitter (APG), an interactive widget.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <span
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={width}
      aria-valuemin={range.min}
      aria-valuemax={range.max}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="mild-data-table__resizer"
      onKeyDown={(event) => {
        if (table.resizeColumnByKey(column, event.key)) event.preventDefault();
      }}
      onPointerDown={(event) => {
        drag.current = { startX: event.clientX, startWidth: width };
        event.currentTarget.setPointerCapture?.(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!drag.current) return;
        const delta = (event.clientX - drag.current.startX) * sign;
        table.resizeColumn(column, drag.current.startWidth + delta);
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
    />
  );
}

export interface DataTableHeadProps<Row> {
  columns: DataTableColumn<Row>[];
  table: UseDataTableResult<Row>;
  selectable: boolean;
  selectAllLabel: string;
  resizable: boolean;
  resizeLabel: (header: string) => string;
  dir: "ltr" | "rtl";
  ui?: { row?: string; head?: string };
}

export function DataTableHead<Row>(props: DataTableHeadProps<Row>) {
  const { columns, table, selectable, selectAllLabel, resizable, resizeLabel, dir, ui } = props;
  const { sort } = table;
  return (
    <TableHeader>
      <TableRow className={ui?.row}>
        {selectable && (
          <TableHead className={cn("mild-table__selection", ui?.head)}>
            <Checkbox
              aria-label={selectAllLabel}
              checked={table.allSelected ? true : table.someSelected ? "indeterminate" : false}
              disabled={table.keys.length === 0}
              onCheckedChange={(checked) => table.toggleAll(checked === true)}
            />
          </TableHead>
        )}
        {columns.map((column) => {
          const active = sort?.key === column.key;
          const handle = resizable && column.resizable !== false;
          return (
            <TableHead
              key={column.key}
              align={column.align}
              numeric={column.numeric}
              sort={column.sortable ? (active ? sort.direction : "none") : undefined}
              style={
                resizable
                  ? { width: table.columnWidth(column) }
                  : column.width
                    ? { width: column.width }
                    : undefined
              }
              className={cn(ui?.head, handle && "mild-table__head--resizable")}
            >
              {column.sortable ? (
                <button
                  type="button"
                  className="mild-table__sort"
                  onClick={() => table.requestSort(column.key)}
                >
                  {column.header}
                  <span
                    className="mild-table__sort-icon"
                    data-direction={active ? sort.direction : "none"}
                    aria-hidden="true"
                  >
                    <ArrowUpIcon />
                  </span>
                </button>
              ) : (
                column.header
              )}
              {handle && (
                <ResizeHandle
                  column={column}
                  table={table}
                  label={resizeLabel(column.header)}
                  dir={dir}
                />
              )}
            </TableHead>
          );
        })}
      </TableRow>
    </TableHeader>
  );
}
