// packages/react/src/components/DataTable/DataTableBody.tsx
import * as React from "react";
import type { VirtualWindow } from "@mild-ui/primitives/virtual-list";
import type { DataTableColumn, DataTableEntry, UseDataTableResult } from "../../types";
import { cn } from "../../utils";
import { Button } from "../Button";
import { Checkbox } from "../Checkbox";
import { Spinner } from "../Spinner";
import { TableBody, TableCell, TableRow } from "../Table";

export interface DataTableBodyProps<Row> {
  columns: DataTableColumn<Row>[];
  table: UseDataTableResult<Row>;
  columnCount: number;
  selectable: boolean;
  selectionLabel: (row: Row, index: number) => string;
  renderCell?: (row: Row, column: DataTableColumn<Row>, index: number) => React.ReactNode;
  loading: boolean;
  loadingMessage: string;
  loadingState?: React.ReactNode;
  error: boolean;
  errorMessage: string;
  errorState?: React.ReactNode;
  retryLabel: string;
  onRetry?: () => void;
  emptyMessage: string;
  emptyState?: React.ReactNode;
  /** Set when virtualized: only `start..end` render, between two spacers. */
  window?: VirtualWindow;
  rowHeight: number;
  ui?: { row?: string; cell?: string };
}

function StateRow({ columnCount, children }: { columnCount: number; children: React.ReactNode }) {
  return (
    <TableRow>
      <TableCell colSpan={columnCount} className="mild-data-table__empty">
        {children}
      </TableCell>
    </TableRow>
  );
}

function Spacer({ columnCount, height }: { columnCount: number; height: number }) {
  if (height <= 0) return null;
  return (
    <tr aria-hidden="true" className="mild-data-table__spacer" style={{ height }}>
      <td colSpan={columnCount} />
    </tr>
  );
}

function DataRow<Row>(
  props: DataTableBodyProps<Row> & { entry: DataTableEntry<Row>; position: number },
) {
  const { entry, table, columns, selectable, renderCell, ui, rowHeight, window } = props;
  const selected = table.isSelected(entry.key);
  return (
    <TableRow
      selected={selectable ? selected : undefined}
      className={ui?.row}
      aria-rowindex={window ? props.position + 2 : undefined}
      style={window ? { height: rowHeight } : undefined}
    >
      {selectable && (
        <TableCell className={cn("mild-table__selection", ui?.cell)}>
          <Checkbox
            aria-label={props.selectionLabel(entry.row, entry.index)}
            checked={selected}
            onCheckedChange={(checked) => table.toggleRow(entry.key, checked === true)}
          />
        </TableCell>
      )}
      {columns.map((column) => (
        <TableCell
          key={column.key}
          align={column.align}
          numeric={column.numeric}
          className={ui?.cell}
        >
          {renderCell
            ? renderCell(entry.row, column, entry.index)
            : String((entry.row as Record<string, unknown>)[column.key] ?? "")}
        </TableCell>
      ))}
    </TableRow>
  );
}

function statusRow<Row>(props: DataTableBodyProps<Row>): React.ReactNode {
  const { columnCount } = props;
  if (props.loading) {
    return (
      <StateRow columnCount={columnCount}>
        {props.loadingState ?? <Spinner size="sm" label={props.loadingMessage} />}
      </StateRow>
    );
  }
  if (props.error) {
    return (
      <StateRow columnCount={columnCount}>
        {props.errorState ?? (
          <div role="alert" className="mild-data-table__error">
            <span>{props.errorMessage}</span>
            {props.onRetry && (
              <Button size="sm" variant="outline" onClick={props.onRetry}>
                {props.retryLabel}
              </Button>
            )}
          </div>
        )}
      </StateRow>
    );
  }
  if (props.table.entries.length === 0) {
    return <StateRow columnCount={columnCount}>{props.emptyState ?? props.emptyMessage}</StateRow>;
  }
  return null;
}

export function DataTableBody<Row>(props: DataTableBodyProps<Row>) {
  const status = statusRow(props);
  if (status) return <TableBody>{status}</TableBody>;
  const { entries } = props.table;
  const start = props.window?.start ?? 0;
  const shown = props.window ? entries.slice(start, props.window.end) : entries;
  return (
    <TableBody>
      <Spacer columnCount={props.columnCount} height={props.window?.before ?? 0} />
      {shown.map((entry, offset) => (
        <DataRow key={entry.key} {...props} entry={entry} position={start + offset} />
      ))}
      <Spacer columnCount={props.columnCount} height={props.window?.after ?? 0} />
    </TableBody>
  );
}
