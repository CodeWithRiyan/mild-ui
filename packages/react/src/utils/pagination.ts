// Pagination and VirtualList utility functions
import { cn } from "./cn";
import type { Size } from "../types";

export interface PaginationVariantProps {
  size?: Size;
  className?: string;
}

export function paginationVariants(props: PaginationVariantProps = {}): string {
  const { size = "md", className } = props;
  return cn("mild-pagination", `mild-pagination--${size}`, className);
}

export interface VirtualListVariantProps {
  className?: string;
}

export function virtualListVariants(props: VirtualListVariantProps = {}): string {
  return cn("mild-virtual-list", props.className);
}
