// Combobox and useCombobox types.
import type { Size } from "./common";
import type { PortalContainer } from "./portal";

export interface ComboboxOption {
  /** Submitted value, and the key of the option. */
  value: string;
  /** Text shown in the list and, once chosen, in the input. */
  label: string;
  disabled?: boolean;
}

export interface ComboboxStateProps {
  /** Options to offer. For async search, pass what the server returned and set `filter={null}`. */
  options: readonly ComboboxOption[];
  /** Selected value (controlled). */
  value?: string | null;
  /** Initially selected value. */
  defaultValue?: string | null;
  /** Called when the user picks an option, or clears the field (`null`). */
  onValueChange?: (value: string | null) => void;
  /** Text in the input (controlled). Pair it with `onInputChange`. */
  inputValue?: string;
  /** Initial text. Defaults to the label of the selected option. */
  defaultInputValue?: string;
  /** Called as the user types and when picking an option fills the input. */
  onInputChange?: (inputValue: string) => void;
  /** Open state (controlled). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * How options are narrowed by the text. Default: case-insensitive "contains". Pass `null` when
   * the options are already filtered (async search).
   */
  filter?: ((options: readonly ComboboxOption[], query: string) => ComboboxOption[]) | null;
  /** Options are on their way: the list shows `loadingMessage` when it has none yet. */
  loading?: boolean;
  /** Loading the options failed: the list shows `errorMessage`. */
  error?: boolean;
  /**
   * Keep what was typed when it matches no option, instead of reverting the text to the selected
   * option on blur. Use it for free-text fields that suggest values.
   */
  allowCustomValue?: boolean;
  /** Builds the live-region text announcing how many options match. */
  formatResultCount?: (count: number) => string;
  disabled?: boolean;
}

export interface ComboboxCoreProps extends ComboboxStateProps {
  size?: Size;
  /** Marks the field invalid (`aria-invalid`). */
  invalid?: boolean;
  placeholder?: string;
  /** Name of the form field. The selected value is submitted through a hidden input. */
  name?: string;
  id?: string;
  required?: boolean;
  /** Shown when no option matches. Default `"No results"`. */
  emptyMessage?: string;
  /** Shown while loading. Default `"Loading…"`. */
  loadingMessage?: string;
  /** Shown when loading failed. Default `"Could not load the options"`. */
  errorMessage?: string;
  /** Accessible name of the list. Defaults to the input's own name. */
  listLabel?: string;
  /** Accessible name of the open/close button. Default `"Toggle options"`. */
  toggleLabel?: string;
  /** Where the list is mounted. Default `document.body`. */
  container?: PortalContainer;
}
