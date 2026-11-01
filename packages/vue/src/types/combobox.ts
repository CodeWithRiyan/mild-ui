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

export type ComboboxFilter = (
  options: readonly ComboboxOption[],
  query: string,
) => ComboboxOption[];

export interface ComboboxStateProps {
  /** Options to offer. For async search, pass what the server returned and set `filter` to `null`. */
  options: readonly ComboboxOption[];
  /** `v-model`: the selected value. Makes the selection controlled. */
  modelValue?: string | null;
  /** Initially selected value. */
  defaultValue?: string | null;
  /** `v-model:input-value`: the text in the input. */
  inputValue?: string;
  /** Initial text. Defaults to the label of the selected option. */
  defaultInputValue?: string;
  /** `v-model:open`: whether the list is shown. */
  open?: boolean;
  defaultOpen?: boolean;
  /**
   * How options are narrowed by the text. Default: case-insensitive "contains". Pass `null` when
   * the options are already filtered (async search).
   */
  filter?: ComboboxFilter | null;
  /** Options are on their way: the list shows `loadingMessage` when it has none yet. */
  loading?: boolean;
  /** Loading the options failed: the list shows `errorMessage`. */
  error?: boolean;
  /** Keep what was typed when it matches no option, instead of reverting the text on blur. */
  allowCustomValue?: boolean;
  disabled?: boolean;
}

export interface ComboboxProps extends ComboboxStateProps {
  /** Builds the live-region text announcing how many options match. */
  formatResultCount?: (count: number) => string;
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
