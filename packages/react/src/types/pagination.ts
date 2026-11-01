// Pagination component types
import type * as React from "react";
import type { Size } from "./common";

export interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  /** `"page"` shows page numbers; `"cursor"` shows only previous and next. Default `"page"`. */
  mode?: "page" | "cursor";
  size?: Size;
  /** Disables every control. */
  disabled?: boolean;
  /** Marks the control busy and disables it while a page is on its way. */
  loading?: boolean;
  /** Accessible name of the navigation landmark. Default `"Pagination"`. */
  label?: string;
  /** Accessible name of the previous button. Default `"Previous page"`. */
  previousLabel?: string;
  /** Accessible name of the next button. Default `"Next page"`. */
  nextLabel?: string;

  /** Page mode: controlled current page, starting at 1. */
  page?: number;
  /** Page mode: initial page when uncontrolled. Default `1`. */
  defaultPage?: number;
  /** Page mode: number of pages. */
  pageCount?: number;
  onPageChange?: (page: number) => void;
  /** Page mode: pages shown on each side of the current one. Default `1`. */
  siblings?: number;
  /** Page mode: pages always shown at both ends. Default `1`. */
  boundaries?: number;
  /** Page mode: accessible name of a page button. Default `"Page N"`. */
  getPageLabel?: (page: number) => string;
  /** Page mode: text announced when the page changes. Default `"Page N of M"`. */
  getStatusText?: (page: number, pageCount: number) => string;

  /** Cursor mode: whether there is an earlier page. */
  hasPrevious?: boolean;
  /** Cursor mode: whether there is a later page. */
  hasNext?: boolean;
  onPrevious?: () => void;
  onNext?: () => void;
}
