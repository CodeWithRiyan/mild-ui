// VirtualList component types
export interface VirtualListProps<Item = unknown> {
  items: Item[];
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
  /** Default `"No items"`. */
  emptyMessage?: string;
  /** Called when the user clicks retry; the retry button shows only when it is given. */
  onRetry?: () => void;
}
