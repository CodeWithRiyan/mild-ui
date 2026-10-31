// NumberInput component types
import type * as React from "react";
import type { Size } from "./common";

export interface NumberInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "size" | "min" | "max" | "step" | "type" | "dir"
> {
  /** Controlled value, `null` when empty. */
  value?: number | null;
  /** Initial value when uncontrolled. Defaults to empty. */
  defaultValue?: number | null;
  /** Called with the number as the user types, steps or leaves the field. */
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Arrow key and stepper increment. Defaults to `1`. */
  step?: number;
  /** PageUp/PageDown increment. Defaults to ten steps. */
  largeStep?: number;
  /** Locale of the typed and shown text, e.g. `"id-ID"`. Defaults to `"en-US"`. */
  locale?: string;
  /** `Intl.NumberFormat` options for the shown text (currency, fraction digits, ...). */
  formatOptions?: Intl.NumberFormatOptions;
  /** Accept a decimal separator. Defaults to `true`. */
  allowDecimal?: boolean;
  size?: Size;
  invalid?: boolean;
  /** Shows the increase/decrease buttons. Defaults to `true`. */
  showControls?: boolean;
  /** Accessible names of the two buttons. */
  incrementLabel?: string;
  decrementLabel?: string;
  /** Submits the raw number through a hidden input with this name. */
  name?: string;
  /** Class of the wrapper element; the rest goes to the text field. */
  wrapperClassName?: string;
}
