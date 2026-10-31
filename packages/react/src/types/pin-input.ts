// PinInput component types
import type * as React from "react";
import type { Size } from "./common";

export type PinInputType = "numeric" | "alphanumeric";

export interface PinInputProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange"
> {
  /** Number of cells. Defaults to `6`. */
  length?: number;
  /** Controlled code. */
  value?: string;
  /** Initial code when uncontrolled. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called when the user fills the last cell. */
  onComplete?: (value: string) => void;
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
