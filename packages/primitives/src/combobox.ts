/**
 * Headless combobox: a text input with a popup listbox of suggestions, filtered as you type.
 *
 * Follows the WAI-ARIA Authoring Practices combobox pattern (list autocomplete):
 * https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
 *
 *   - The input gets `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded` and
 *     `aria-controls` (the listbox's id). DOM focus stays in the input the whole time: the active
 *     option is the input's `aria-activedescendant`, driven by `./listbox` (`focusElement`).
 *   - Down Arrow opens the listbox (on the selected option, else the first) or moves to the next
 *     option; Up Arrow opens it on the last option or moves to the previous; Alt+Down Arrow opens
 *     it without moving. Enter picks the active option (with `allowCustomValue` and no active
 *     option, it commits the typed text). Escape closes the listbox, or, when it is closed,
 *     clears the input. Typing opens it; the caller filters the options (`matchesQuery`) and
 *     calls `refresh()`. Tab and leaving the input close it without picking. Home, End and the
 *     arrows Left / Right stay the input's (they move the caret).
 *   - A click on an option picks it; pressing an option never takes focus from the input.
 *   - `multiple`: the listbox is `aria-multiselectable`, a pick toggles the option and leaves the
 *     listbox open; the caller renders `aria-selected`. Backspace in the empty input calls
 *     `onBackspaceEmpty` (remove the last value).
 *   - `inline`: the listbox is always shown (a command palette); `aria-expanded` stays `true`.
 *
 * Like the other primitives it drives elements you already rendered: the caller shows and hides
 * the listbox from `onOpenChange` (or `isOpen()`), renders the matching options, and calls
 * `refresh()` whenever they change.
 */

import { createListbox, type ListboxInstance } from "./listbox.js";

export interface ComboboxOptions {
  /** The text input. */
  input: HTMLInputElement;
  /** The listbox element (`role="listbox"`, its options `role="option"` with `data-value`). */
  listbox: HTMLElement;
  /** A button that opens and closes the listbox (it stays out of the tab order). */
  trigger?: HTMLElement | null;
  /** The selected value (single). */
  value?: string | null;
  /** Several values: picks toggle and keep the listbox open. Default `false`. */
  multiple?: boolean;
  /** Enter with no active option commits the typed text (`onCommit`). Default `false`. */
  allowCustomValue?: boolean;
  /** Make the first option active when the list opens or changes. Default `false`. */
  autoHighlight?: boolean;
  /** The listbox is always shown. Default `false`. */
  inline?: boolean;
  disabled?: boolean;
  /** The user typed. */
  onInputChange?: (text: string) => void;
  /** The user picked an option (Enter, a click). */
  onSelect?: (value: string) => void;
  /** With `allowCustomValue`: Enter with no active option, with the text. */
  onCommit?: (text: string) => void;
  onOpenChange?: (open: boolean) => void;
  /** Backspace in the empty input. */
  onBackspaceEmpty?: () => void;
  /** The active option changed (its value, or `null`). */
  onActiveChange?: (value: string | null) => void;
}

export interface ComboboxInstance {
  readonly input: HTMLInputElement;
  readonly listbox: HTMLElement;
  isOpen: () => boolean;
  /** Opens or closes without calling `onOpenChange`. */
  setOpen: (open: boolean) => void;
  /** Sets the selected value (single) without calling back. */
  setValue: (value: string | null) => void;
  setDisabled: (disabled: boolean) => void;
  /** Value of the active option, or `null`. */
  getActiveValue: () => string | null;
  /** After the options changed (filtered, opened): re-reads them and places the active option. */
  refresh: () => void;
  destroy: () => void;
}

type Highlight = "first" | "last" | "selected" | "none";

let nextId = 0;

/** Lower case, without accents: "Élan" and "elan" match. */
function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Whether an option matches what was typed: every word of the query is found in the label or
 * one of the keywords, ignoring case and accents. An empty query matches everything.
 */
export function matchesQuery(
  label: string,
  query: string,
  keywords: readonly string[] = [],
): boolean {
  const haystack = normalize([label, ...keywords].join(" "));
  return normalize(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export function createCombobox(options: ComboboxOptions): ComboboxInstance {
  const { input, listbox, trigger = null, onOpenChange } = options;
  const multiple = options.multiple ?? false;
  const inline = options.inline ?? false;
  let value = options.value ?? null;
  let disabled = options.disabled ?? false;
  let open = inline;
  let pending: Highlight | null = inline && options.autoHighlight ? "first" : null;

  if (!listbox.id) listbox.id = `mild-combobox-listbox-${++nextId}`;
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", listbox.id);
  input.setAttribute("autocomplete", "off");
  if (multiple) listbox.setAttribute("aria-multiselectable", "true");
  if (trigger) {
    trigger.setAttribute("tabindex", "-1");
    trigger.setAttribute("aria-controls", listbox.id);
  }

  const list: ListboxInstance = createListbox({
    element: listbox,
    value,
    focusElement: input,
    keyboard: false,
    selectionFollowsFocus: false,
    manageSelection: !multiple,
    onChange: (picked) => pick(picked),
    onActiveChange: (active) => options.onActiveChange?.(active),
  });

  function render(): void {
    input.setAttribute("aria-expanded", String(open));
    trigger?.setAttribute("aria-expanded", String(open));
    if (!open) {
      list.setActiveValue(null);
    }
  }

  function setOpen(next: boolean, highlight: Highlight = "none"): void {
    if (inline) {
      pending = highlight;
      return;
    }
    if (next === open) {
      if (next) pending = highlight;
      return;
    }
    open = next;
    pending = next ? highlight : null;
    render();
    onOpenChange?.(open);
  }

  function applyHighlight(): void {
    const highlight = pending;
    pending = null;
    if (highlight === "first") list.first();
    else if (highlight === "last") list.last();
    else if (highlight === "selected") {
      list.setActiveValue(value);
      if (list.getActiveValue() === null) list.first();
    } else if (highlight === "none") list.setActiveValue(null);
  }

  function pick(picked: string): void {
    if (!multiple) value = picked;
    options.onSelect?.(picked);
    if (!multiple && !inline) setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (disabled || event.isComposing) return;
    const active = list.getActiveValue();
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) setOpen(true, event.altKey ? "none" : "selected");
        else if (event.altKey) return;
        else if (active === null) list.first();
        else list.move(1);
        return;
      case "ArrowUp":
        event.preventDefault();
        if (!open) setOpen(true, "last");
        else if (active === null) list.last();
        else list.move(-1);
        return;
      case "Enter":
        if (open && active !== null) {
          event.preventDefault();
          list.selectActive();
        } else if (options.allowCustomValue && input.value.trim() !== "") {
          event.preventDefault();
          options.onCommit?.(input.value);
          setOpen(false);
        }
        return;
      case "Escape":
        if (open && !inline) {
          event.preventDefault();
          setOpen(false);
        } else if (input.value !== "") {
          // Closed (or always shown): Escape clears what was typed.
          event.preventDefault();
          input.value = "";
          pending = inline && options.autoHighlight ? "first" : "none";
          options.onInputChange?.("");
        }
        return;
      case "Backspace":
        if (input.value === "" && options.onBackspaceEmpty) {
          event.preventDefault();
          options.onBackspaceEmpty();
        }
        return;
      case "Tab":
        setOpen(false);
        return;
      default:
        return;
    }
  }

  function handleInput(): void {
    if (disabled) return;
    // The listbox opens first (the caller learns it is open before the text changes), and the
    // highlight waits for the caller's refresh() once the filtered options are rendered.
    if (!open && !inline) {
      open = true;
      render();
      onOpenChange?.(true);
    }
    pending = options.autoHighlight ? "first" : "none";
    options.onInputChange?.(input.value);
  }

  function handleBlur(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && (listbox.contains(next) || trigger?.contains(next))) return;
    setOpen(false);
  }

  function handleInputClick(): void {
    if (!disabled && !open) setOpen(true, "selected");
  }

  // Pressing an option or the trigger must not take focus from the input.
  function keepFocus(event: MouseEvent): void {
    event.preventDefault();
  }

  function handleTriggerClick(): void {
    if (disabled) return;
    setOpen(!open, "selected");
    input.focus();
  }

  input.addEventListener("keydown", handleKeyDown);
  input.addEventListener("input", handleInput);
  input.addEventListener("blur", handleBlur);
  input.addEventListener("click", handleInputClick);
  listbox.addEventListener("mousedown", keepFocus);
  trigger?.addEventListener("mousedown", keepFocus);
  trigger?.addEventListener("click", handleTriggerClick);
  render();

  return {
    input,
    listbox,
    isOpen: () => open,
    setOpen: (next) => {
      if (inline || next === open) return;
      open = next;
      pending = next ? "selected" : null;
      render();
    },
    setValue: (next) => {
      value = next;
      list.setValue(next);
    },
    setDisabled: (next) => {
      disabled = next;
      if (disabled && open && !inline) {
        open = false;
        render();
      }
    },
    getActiveValue: () => list.getActiveValue(),
    refresh: () => {
      list.refresh();
      if (open) applyHighlight();
    },
    destroy: () => {
      input.removeEventListener("keydown", handleKeyDown);
      input.removeEventListener("input", handleInput);
      input.removeEventListener("blur", handleBlur);
      input.removeEventListener("click", handleInputClick);
      listbox.removeEventListener("mousedown", keepFocus);
      trigger?.removeEventListener("mousedown", keepFocus);
      trigger?.removeEventListener("click", handleTriggerClick);
      list.destroy();
    },
  };
}
