// VirtualList component types
import type * as React from "react";

export interface VirtualListProps<Item> extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> {
  items: Item[];
  /** Renders the content of one item; the wrapper `li` is added for you. */
  renderItem: (item: Item, index: number) => React.ReactNode;
  /** Stable key per item. Default: the index. */
  itemKey?: (item: Item, index: number) => string | number;
  /** Height of every item in pixels. Default `40`. */
  itemHeight?: number;
  /** Height of the scrolling region in pixels. Default `320`. */
  height?: number;
  /** Items rendered beyond each edge of the view. Default `4`. */
  overscan?: number;
  /** Announces the list as busy and shows the loading state instead of the items. */
  loading?: boolean;
  /** Default `"Loading..."`. */
  loadingMessage?: string;
  /** Shows the error state instead of the items. */
  error?: boolean;
  /** Default `"Something went wrong"`. */
  errorMessage?: string;
  /** Default `"Try again"`. */
  retryLabel?: string;
  /** Shows a retry button in the error state. */
  onRetry?: () => void;
  /** Default `"No items"`. */
  emptyMessage?: string;
  /** Replaces the empty message. */
  emptyState?: React.ReactNode;
  /** Replaces the loading spinner. */
  loadingState?: React.ReactNode;
  /** Replaces the error message and retry button. */
  errorState?: React.ReactNode;
}
