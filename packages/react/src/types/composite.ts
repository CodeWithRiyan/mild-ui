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

interface ComboboxBaseProps {
  options: ComboboxOption[];
  /** Whether the listbox is shown. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called with the text as the user types. */
  onInputValueChange?: (text: string) => void;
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

export interface ComboboxCoreProps extends ComboboxBaseProps {
  /** The selected option's value (or, with `allowCustomValue`, the text), or `null`. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Free text: Enter or leaving the field keeps what was typed as the value. Default `false`. */
  allowCustomValue?: boolean;
  /** Submits the value through a hidden input. */
  name?: string;
}

export interface MultiSelectCoreProps extends ComboboxBaseProps {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** The most values. */
  max?: number;
  /** Name of the list of tags. Default `"Selected"`. */
  tagsLabel?: string;
  /** Submits the values through hidden inputs (`name`, once per value). */
  name?: string;
}

/** Why a tag was not added. */
export interface TagRejection {
  tag: string;
  reason: "duplicate" | "max" | "invalid";
  message: string;
}

export interface TagsInputCoreProps {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** The character that ends a tag as it is typed. Default `","`. */
  delimiter?: string;
  /** Keep a tag equal to one already there. Default `false`. */
  allowDuplicates?: boolean;
  /** The most tags. */
  max?: number;
  /** Returns a message for a tag that may not be added, else `null`. */
  validate?: (tag: string) => string | null;
  /** Called with the tags that were not added, and why. */
  onReject?: (rejections: TagRejection[]) => void;
  /** Add the typed text when the field is left. Default `false`. */
  addOnBlur?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  /** Default `"md"`. */
  size?: CompositeSize;
  /** Submits the tags through hidden inputs (`name`, once per tag). */
  name?: string;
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

export interface CommandPaletteCoreProps {
  items: CommandItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called with the value of the command that was run. */
  onSelect?: (value: string) => void;
  /** The key that opens it with Ctrl or ⌘; `false` for none. Default `"k"`. */
  hotkey?: string | false;
  /** The dialog's name. Default `"Command palette"`. */
  label?: string;
  /** Default `"Type a command or search…"`. */
  placeholder?: string;
  /** Default `"No results"`. */
  emptyMessage?: string;
  filter?: (item: CommandItem, query: string) => boolean;
}

export type DrawerSide = "left" | "right" | "top" | "bottom";
export type DrawerSize = "sm" | "md" | "lg" | "full";

export interface DrawerCoreProps extends Omit<DialogCoreProps, "size"> {
  /** The side it slides in from. Default `"right"`. */
  side?: DrawerSide;
  /** Its width (left, right) or height (top, bottom). Default `"md"`. */
  size?: DrawerSize;
}

export interface CopyButtonCoreProps {
  /** The text to copy. */
  value: string;
  /** The button's text. Default `"Copy"`. */
  label?: string;
  /** Announced (and shown) after copying. Default `"Copied"`. */
  copiedLabel?: string;
  /** How long "Copied" stays, in ms. Default `2000`. */
  resetAfter?: number;
  /** Called with the text once it is on the clipboard. */
  onCopy?: (value: string) => void;
  /** Called when the clipboard is missing or blocked (the message is shown too). */
  onError?: (error: Error & { reason: "unavailable" | "blocked" }) => void;
  /** Default `"md"`. */
  size?: CompositeSize;
}

export interface ColorPickerCoreProps {
  /** The colour, "#rrggbb". */
  value?: string;
  /** Default `"#3b82f6"`. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The group's name. Default `"Color"`. */
  label?: string;
  disabled?: boolean;
  /** Submits the colour through a hidden input. */
  name?: string;
}

/** A file that was not added, and a message saying why. */
export interface FileRejection {
  file: File;
  reason: "type" | "size" | "count";
  message: string;
}

export interface FileUploadCoreProps {
  value?: File[];
  defaultValue?: File[];
  onValueChange?: (files: File[]) => void;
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
  /** Called with the files that were not added, and why (the messages are shown too). */
  onReject?: (rejections: FileRejection[]) => void;
  /** The drop zone's name. Default `"Upload files"`. */
  label?: string;
  /** Default `"Choose files"`. */
  buttonLabel?: string;
  /** Default `"Drag and drop files here, or"`. */
  hint?: string;
  disabled?: boolean;
  /** Default `"md"`. */
  size?: CompositeSize;
}
