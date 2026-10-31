// packages/vue/src/types/number-input.ts
import type { Size } from "./common";

export interface NumberInputProps {
  /** `v-model`: the number, `null` when empty. Makes the field controlled. */
  modelValue?: number | null;
  /** Initial value when uncontrolled. Defaults to empty. */
  defaultValue?: number | null;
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
  disabled?: boolean;
  readonly?: boolean;
  /** Shows the increase/decrease buttons. Defaults to `true`. */
  showControls?: boolean;
  /** Accessible names of the two buttons. */
  incrementLabel?: string;
  decrementLabel?: string;
  /** Submits the raw number through a hidden input with this name. */
  name?: string;
  id?: string;
  placeholder?: string;
  /** Accessible name of the field (`aria-label`). */
  ariaLabel?: string;
  /** Accessible name by reference (`aria-labelledby`). */
  ariaLabelledby?: string;
}
