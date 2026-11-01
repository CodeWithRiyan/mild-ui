// TransferList component types
import type * as React from "react";
import type { DataStateProps } from "./data-state";

export interface TransferListItem {
  id: string;
  label: string;
  /** The item stays where it is and cannot be picked. */
  disabled?: boolean;
}

export interface TransferListProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onChange" | "defaultValue">,
    DataStateProps {
  /** Every item, in the order both lists show them. */
  items: TransferListItem[];
  /** Controlled ids of the items in the target list. */
  value?: string[];
  /** Initial target ids when uncontrolled. */
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Title of the list the items start in. Default `"Available"`. */
  sourceTitle?: string;
  /** Title of the list the items move to. Default `"Selected"`. */
  targetTitle?: string;
  /** Adds a search box above each list. */
  searchable?: boolean;
  /** Name of the group. Default `"Transfer list"`. */
  label?: string;
  /** Default `"Search"` followed by the list title. */
  getSearchLabel?: (title: string) => string;
  /** Default `"Move selected to {title}"`. */
  getMoveLabel?: (title: string) => string;
  /** Default `"Move all to {title}"`. */
  getMoveAllLabel?: (title: string) => string;
  /** Announced after a move. Default `"{count} items moved to {title}"`. */
  getMovedText?: (count: number, title: string) => string;
  /** Default `"{selected} of {total} selected"`. */
  getCountText?: (selected: number, total: number) => string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  /** Default `"No items"`. */
  emptyMessage?: string;
}
