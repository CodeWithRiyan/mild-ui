// Slider utility functions
import { cn } from "./cn";
import type { Size } from "../types";

export interface SliderVariantProps {
  size?: Size;
  className?: string;
}

export function sliderVariants(props: SliderVariantProps = {}): string {
  const { size = "md", className } = props;
  return cn("mild-slider", `mild-slider--${size}`, className);
}

/** Position of `value` between `min` and `max` as a percentage, clamped to 0-100. */
export function sliderPercent(value: number, min: number, max: number): number {
  if (!(max > min)) return 0;
  return Math.min(Math.max(((value - min) / (max - min)) * 100, 0), 100);
}
