/**
 * Headless tags input: a text input that turns what is typed into tags.
 *
 *   - Enter, or the delimiter (a comma), adds the typed text as a tag and empties the input.
 *   - Backspace in the empty input removes the last tag.
 *   - Pasting text with delimiters (commas, new lines) adds one tag per piece.
 *
 * The caller keeps the tags: `onAdd` receives the candidates (trimmed, empty pieces dropped) and
 * `mergeTags` applies the rules (no duplicates, a maximum, a validator) and says what was left
 * out and why. The tags themselves are rendered by the caller (removable chips).
 */

export interface TagsInputOptions {
  input: HTMLInputElement;
  /** The character that ends a tag as it is typed. Default `","`. */
  delimiter?: string;
  /** Also add the typed text when the input loses focus. Default `false`. */
  addOnBlur?: boolean;
  disabled?: boolean;
  /** New tags (trimmed, non-empty), from typing or pasting. */
  onAdd?: (tags: string[]) => void;
  /** Backspace in the empty input. */
  onRemoveLast?: () => void;
}

export interface TagsInputInstance {
  readonly input: HTMLInputElement;
  setDisabled: (disabled: boolean) => void;
  destroy: () => void;
}

/** `"a, b,,c\nd"` -> `["a", "b", "c", "d"]`: split on the delimiter and new lines, trimmed. */
export function splitTags(text: string, delimiter = ","): string[] {
  return text
    .split(delimiter)
    .flatMap((piece) => piece.split(/\r?\n/))
    .map((piece) => piece.trim())
    .filter(Boolean);
}

export interface MergeTagsOptions {
  /** Keep a tag equal to one already there (case-insensitive). Default `false`. */
  allowDuplicates?: boolean;
  /** The most tags. */
  max?: number;
  /** Returns an error message for a tag that may not be added, else `null`. */
  validate?: (tag: string) => string | null;
}

export interface MergedTags {
  tags: string[];
  /** What was left out, with a message a person can read. */
  rejected: { tag: string; reason: "duplicate" | "max" | "invalid"; message: string }[];
}

/** `current` plus the `incoming` tags that the rules allow. */
export function mergeTags(
  current: readonly string[],
  incoming: readonly string[],
  { allowDuplicates = false, max, validate }: MergeTagsOptions = {},
): MergedTags {
  const tags = [...current];
  const rejected: MergedTags["rejected"] = [];
  const seen = new Set(tags.map((tag) => tag.toLowerCase()));
  for (const tag of incoming) {
    const invalid = validate?.(tag) ?? null;
    if (invalid !== null) {
      rejected.push({ tag, reason: "invalid", message: invalid });
    } else if (!allowDuplicates && seen.has(tag.toLowerCase())) {
      rejected.push({ tag, reason: "duplicate", message: `"${tag}" is already added.` });
    } else if (max !== undefined && tags.length >= max) {
      rejected.push({ tag, reason: "max", message: `"${tag}" was not added: at most ${max}.` });
    } else {
      tags.push(tag);
      seen.add(tag.toLowerCase());
    }
  }
  return { tags, rejected };
}

export function createTagsInput(options: TagsInputOptions): TagsInputInstance {
  const { input, onAdd, onRemoveLast } = options;
  const delimiter = options.delimiter ?? ",";
  let disabled = options.disabled ?? false;

  function addTyped(): boolean {
    const tags = splitTags(input.value, delimiter);
    input.value = "";
    if (tags.length === 0) return false;
    onAdd?.(tags);
    return true;
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (disabled || event.isComposing) return;
    if (event.key === "Enter" || event.key === delimiter) {
      // Enter with nothing typed is left alone (it may submit the form).
      if (event.key === "Enter" && input.value.trim() === "") return;
      event.preventDefault();
      addTyped();
    } else if (event.key === "Backspace" && input.value === "") {
      event.preventDefault();
      onRemoveLast?.();
    }
  }

  function handlePaste(event: ClipboardEvent): void {
    if (disabled) return;
    const text = event.clipboardData?.getData("text") ?? "";
    if (!text.includes(delimiter) && !/\r?\n/.test(text)) return;
    event.preventDefault();
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    // Not through input.value: a text input drops the line breaks.
    const combined = input.value.slice(0, start) + text + input.value.slice(end);
    input.value = "";
    const tags = splitTags(combined, delimiter);
    if (tags.length > 0) onAdd?.(tags);
  }

  function handleBlur(): void {
    if (!disabled && options.addOnBlur) addTyped();
  }

  input.addEventListener("keydown", handleKeyDown);
  input.addEventListener("paste", handlePaste);
  input.addEventListener("blur", handleBlur);

  return {
    input,
    setDisabled: (next) => {
      disabled = next;
    },
    destroy: () => {
      input.removeEventListener("keydown", handleKeyDown);
      input.removeEventListener("paste", handlePaste);
      input.removeEventListener("blur", handleBlur);
    },
  };
}
