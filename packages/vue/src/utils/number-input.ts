// packages/vue/src/utils/number-input.ts
import { cn } from "./cn";
import type { Size } from "../types";

export interface NumberInputVariantProps {
  showControls?: boolean;
}

export function numberInputVariants(props: NumberInputVariantProps = {}): string {
  const { showControls = true } = props;
  return cn("mild-number-input", showControls && "mild-number-input--controls");
}

export interface PinInputVariantProps {
  size?: Size;
}

export function pinInputVariants(props: PinInputVariantProps = {}): string {
  const { size = "md" } = props;
  return cn("mild-pin-input", `mild-pin-input--${size}`);
}
