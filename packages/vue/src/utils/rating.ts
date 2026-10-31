// packages/vue/src/utils/rating.ts
import { cn } from "./cn";
import type { Size } from "../types";

export interface RatingVariantProps {
  size?: Size;
}

export function ratingVariants(props: RatingVariantProps = {}): string {
  const { size = "md" } = props;
  return cn("mild-rating", `mild-rating--${size}`);
}

/** "1 star", "2 stars", ... */
export function defaultRatingItemLabel(value: number): string {
  return value === 1 ? "1 star" : `${value} stars`;
}

/** "3 out of 5 stars" */
export function defaultRatingValueLabel(value: number, count: number): string {
  return `${value} out of ${count} stars`;
}
