// NumberInput utility functions
import { cn } from "./cn";
import type { Size } from "../types";

export interface NumberInputVariantProps {
  showControls?: boolean;
  className?: string;
}

export function numberInputVariants(props: NumberInputVariantProps = {}): string {
  const { showControls = true, className } = props;
  return cn("mild-number-input", showControls && "mild-number-input--controls", className);
}

export interface PinInputVariantProps {
  size?: Size;
  className?: string;
}

export function pinInputVariants(props: PinInputVariantProps = {}): string {
  const { size = "md", className } = props;
  return cn("mild-pin-input", `mild-pin-input--${size}`, className);
}
