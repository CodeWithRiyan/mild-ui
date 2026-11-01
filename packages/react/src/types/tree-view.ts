// TreeView component types
import type * as React from "react";
import type { DataStateProps } from "./data-state";

export interface TreeViewNode {
  /** Unique across the whole tree. */
  id: string;
  label: string;
  /** The row can be reached with the arrow keys but not selected or opened. */
  disabled?: boolean;
  children?: TreeViewNode[];
}

export interface TreeViewProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onSelect" | "onChange">,
    DataStateProps {
  nodes: TreeViewNode[];
  /** Accessible name of the tree. Use this, `aria-label` or `aria-labelledby`. */
  label?: string;
  /** Controlled ids of the open parents. */
  expanded?: string[];
  /** Initially open parents when uncontrolled. */
  defaultExpanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** Controlled ids of the selected rows. */
  selected?: string[];
  /** Initially selected rows when uncontrolled. */
  defaultSelected?: string[];
  onSelectedChange?: (selected: string[]) => void;
  /** Default `"single"`. */
  selectionMode?: "single" | "multiple";
  /** Renders only the rows in view; use it for thousands of rows. */
  virtualized?: boolean;
  /** Height of the scrolling region in pixels when `virtualized`. Default `320`. */
  height?: number;
  /** Height of a row in pixels when `virtualized`. Default `32`. */
  rowHeight?: number;
  /** Rows rendered beyond each edge of the view when `virtualized`. Default `4`. */
  overscan?: number;
  size?: "sm" | "md" | "lg";
  /** Custom content of a row; the chevron stays. Default: the label. */
  renderNode?: (node: TreeViewNode) => React.ReactNode;
  /** Default `"No items"`. */
  emptyMessage?: string;
}
