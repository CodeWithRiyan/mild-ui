// CopyButton component types.
import type { ButtonVariant } from "./button";
import type { Size } from "./common";

export interface CopyButtonCoreProps {
  /** Text written to the clipboard. */
  value: string;
  /** Accessible name while idle; also the visible text when `children` are not given. Default `"Copy"`. */
  label?: string;
  /** Text announced (and shown, with a text button) after a successful copy. Default `"Copied"`. */
  copiedLabel?: string;
  /** Text announced after a failed copy. Default `"Copy failed"`. */
  errorLabel?: string;
  /** How long the confirmation (or error) stays, in ms. Default `2000`. */
  resetDelay?: number;
  /** Called with the text after it was copied. */
  onCopied?: (value: string) => void;
  /** Called when the clipboard refused the text. */
  onCopyError?: (error: Error) => void;
  variant?: ButtonVariant;
  size?: Size;
  disabled?: boolean;
}
