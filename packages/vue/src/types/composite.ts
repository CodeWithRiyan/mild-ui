// packages/vue/src/types/composite.ts
// Combobox, MultiSelect, TagsInput, CommandPalette, Drawer, CopyButton, ColorPicker and
// FileUpload component types.
import type { DialogCoreProps } from "./dialog";

export type CompositeSize = "sm" | "md" | "lg";

/** A suggestion of a Combobox or a MultiSelect. */
export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Options with the same group are listed together under it. */
  group?: string;
  /** More words that find it ("prefs" for "Settings"). */
  keywords?: string[];
}

/** Class names for the parts of a Combobox or a MultiSelect. */
export interface ComboboxUi {
  root?: string;
  trigger?: string;
  content?: string;
  listbox?: string;
  group?: string;
  option?: string;
  empty?: string;
}

interface ComboboxBaseProps {
  options: ComboboxOption[];
  /** `v-model:open`: whether the listbox is shown. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Whether an option matches what was typed. Default: every word found, any case or accent. */
  filter?: (option: ComboboxOption, query: string) => boolean;
  /** Shown when nothing matches. Default `"No results"`. */
  emptyMessage?: string;
  /** Name of the listbox. Default: the input's `aria-label`, else `"Suggestions"`. */
  listLabel?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  /** Default `"md"`. */
  size?: CompositeSize;
}

export interface ComboboxProps extends ComboboxBaseProps {
  /** `v-model`: the selected option's value (or, with `allowCustomValue`, the text), or `null`. */
  modelValue?: string | null;
  defaultValue?: string | null;
  /** Free text: Enter or leaving the field keeps what was typed as the value. Default `false`. */
  allowCustomValue?: boolean;
  /** Submits the value through a hidden input. */
  name?: string;
  ui?: ComboboxUi;
}

export interface MultiSelectProps extends ComboboxBaseProps {
  /** `v-model`: the values. */
  modelValue?: string[];
  defaultValue?: string[];
  /** The most values. */
  max?: number;
  /** Name of the list of tags. Default `"Selected"`. */
  tagsLabel?: string;
  /** Submits the values through hidden inputs (`name`, once per value). */
  name?: string;
  ui?: ComboboxUi & { tags?: string; tag?: string };
}

/** Why a tag was not added. */
export interface TagRejection {
  tag: string;
  reason: "duplicate" | "max" | "invalid";
  message: string;
}

export interface TagsInputProps {
  /** `v-model`: the tags. */
  modelValue?: string[];
  defaultValue?: string[];
  /** The character that ends a tag as it is typed. Default `","`. */
  delimiter?: string;
  /** Keep a tag equal to one already there. Default `false`. */
  allowDuplicates?: boolean;
  /** The most tags. */
  max?: number;
  /** Returns a message for a tag that may not be added, else `null`. */
  validate?: (tag: string) => string | null;
  /** Add the typed text when the field is left. Default `false`. */
  addOnBlur?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  /** Default `"md"`. */
  size?: CompositeSize;
  /** Submits the tags through hidden inputs (`name`, once per tag). */
  name?: string;
  ui?: { root?: string; field?: string; tags?: string; tag?: string; message?: string };
}

/** A command of a CommandPalette. */
export interface CommandItem {
  value: string;
  label: string;
  /** Commands with the same group are listed together under it. */
  group?: string;
  keywords?: string[];
  /** A shortcut shown next to it ("⌘N"). */
  shortcut?: string;
  disabled?: boolean;
  /** Called when the command is run. */
  onSelect?: () => void;
}

export interface CommandPaletteProps {
  items: CommandItem[];
  /** `v-model:open` */
  open?: boolean;
  defaultOpen?: boolean;
  /** The key that opens it with Ctrl or ⌘; `false` for none. Default `"k"`. */
  hotkey?: string | false;
  /** The dialog's name. Default `"Command palette"`. */
  label?: string;
  /** Default `"Type a command or search…"`. */
  placeholder?: string;
  /** Default `"No results"`. */
  emptyMessage?: string;
  filter?: (item: CommandItem, query: string) => boolean;
  ui?: {
    overlay?: string;
    search?: string;
    input?: string;
    listbox?: string;
    group?: string;
    option?: string;
    empty?: string;
  };
}

export type DrawerSide = "left" | "right" | "top" | "bottom";
export type DrawerSize = "sm" | "md" | "lg" | "full";

export interface DrawerProps extends Omit<DialogCoreProps, "size"> {
  /** The side it slides in from. Default `"right"`. */
  side?: DrawerSide;
  /** Its width (left, right) or height (top, bottom). Default `"md"`. */
  size?: DrawerSize;
}

export interface CopyButtonProps {
  /** The text to copy. */
  value: string;
  /** The button's text (or the default slot). Default `"Copy"`. */
  label?: string;
  /** Announced (and shown) after copying. Default `"Copied"`. */
  copiedLabel?: string;
  /** How long "Copied" stays, in ms. Default `2000`. */
  resetAfter?: number;
  /** Default `"md"`. */
  size?: CompositeSize;
  ui?: { root?: string; status?: string };
}

export interface ColorPickerProps {
  /** `v-model`: the colour, "#rrggbb". */
  modelValue?: string;
  /** Default `"#3b82f6"`. */
  defaultValue?: string;
  /** The group's name. Default `"Color"`. */
  label?: string;
  disabled?: boolean;
  /** Submits the colour through a hidden input. */
  name?: string;
  ui?: {
    area?: string;
    thumb?: string;
    hue?: string;
    fields?: string;
    swatch?: string;
    hex?: string;
  };
}

/** A file that was not added, and a message saying why. */
export interface FileRejection {
  file: File;
  reason: "type" | "size" | "count";
  message: string;
}

export interface FileUploadProps {
  /** `v-model`: the files. */
  modelValue?: File[];
  defaultValue?: File[];
  /** Like the input's `accept`: ".pdf,image/*". */
  accept?: string;
  /** The largest file, in bytes. */
  maxSize?: number;
  /** The most files. */
  maxFiles?: number;
  /** Pick several files at once. Default `true`. */
  multiple?: boolean;
  /** Upload progress (0-100) by file name, from your app; shown as progress bars. */
  progress?: Record<string, number>;
  /** The drop zone's name. Default `"Upload files"`. */
  label?: string;
  /** Default `"Choose files"`. */
  buttonLabel?: string;
  /** Default `"Drag and drop files here, or"`. */
  hint?: string;
  disabled?: boolean;
  /** Default `"md"`. */
  size?: CompositeSize;
  ui?: {
    dropzone?: string;
    button?: string;
    rules?: string;
    errors?: string;
    list?: string;
    item?: string;
    remove?: string;
  };
}
