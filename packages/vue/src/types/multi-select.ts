// MultiSelect types.
import type { ComboboxFilter, ComboboxOption } from "./combobox";
import type { Size } from "./common";
import type { PortalContainer } from "./portal";

export type MultiSelectOption = ComboboxOption;

export interface MultiSelectStateProps {
  /** Options to offer. For async search, pass what the server returned and set `filter` to `null`. */
  options: readonly MultiSelectOption[];
  /** `v-model`: the selected values. Makes the selection controlled. */
  modelValue?: string[];
  /** Initially selected values. */
  defaultValue?: string[];
  /** `v-model:input-value`: the text typed to narrow the options. */
  inputValue?: string;
  defaultInputValue?: string;
  /** `v-model:open`: whether the list is shown. */
  open?: boolean;
  defaultOpen?: boolean;
  /** How options are narrowed by the text. Pass `null` when they are already filtered. */
  filter?: ComboboxFilter | null;
  /** Options are on their way: the list shows `loadingMessage` when it has none yet. */
  loading?: boolean;
  /** Loading the options failed: the list shows `errorMessage`. */
  error?: boolean;
  /** Most values that can be selected. Further options are disabled. Default: no limit. */
  max?: number;
  /** Close the list after each pick. Default `false`. */
  closeOnSelect?: boolean;
  disabled?: boolean;
}

export interface MultiSelectProps extends MultiSelectStateProps {
  size?: Size;
  /** Marks the field invalid (`aria-invalid`). */
  invalid?: boolean;
  placeholder?: string;
  /** Submits each selected value through a hidden input with this name. */
  name?: string;
  id?: string;
  required?: boolean;
  /** Builds the live-region text announcing how many options match. */
  formatResultCount?: (count: number) => string;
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
  /** Start of a chip's close button name; the option label follows. Default `"Remove"`. */
  removeLabel?: string;
  /** Where the list is mounted. Default `document.body`. */
  container?: PortalContainer;
}
