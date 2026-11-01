// CopyButton component types.
import type { ButtonVariant } from "./button";
import type { Size } from "./common";

export interface CopyButtonProps {
  /** Text written to the clipboard. */
  value: string;
  /** Accessible name while idle; also the visible text when the default slot is not used. Default `"Copy"`. */
  label?: string;
  /** Text announced (and shown, with a text button) after a successful copy. Default `"Copied"`. */
  copiedLabel?: string;
  /** Text announced after a failed copy. Default `"Copy failed"`. */
  errorLabel?: string;
  /** How long the confirmation (or error) stays, in ms. Default `2000`. */
  resetDelay?: number;
  variant?: ButtonVariant;
  size?: Size;
  disabled?: boolean;
}
