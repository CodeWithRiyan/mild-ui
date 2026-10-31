// packages/vue/src/types/pin-input.ts
import type { Size } from "./common";

export type PinInputType = "numeric" | "alphanumeric";

export interface PinInputProps {
  /** Number of cells. Defaults to `6`. */
  length?: number;
  /** `v-model`: the code. Makes the field controlled. */
  modelValue?: string;
  /** Initial code when uncontrolled. */
  defaultValue?: string;
  /** Digits only (default) or letters and digits. */
  type?: PinInputType;
  /** Hide the characters, as a password field does. */
  mask?: boolean;
  size?: Size;
  disabled?: boolean;
  invalid?: boolean;
  /** Submits the code through a hidden input with this name. */
  name?: string;
  /** Shown in empty cells. */
  placeholder?: string;
  /** Accessible name of one cell. Defaults to "Digit 1 of 6". */
  getInputLabel?: (index: number, length: number) => string;
}
