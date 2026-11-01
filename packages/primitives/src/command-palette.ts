/**
 * Headless command palette logic: ranked filtering, grouping and the global shortcut.
 *
 * The palette itself is a modal dialog (`dialog.ts`) holding a combobox over a listbox
 * (`combobox.ts`); this module adds what is specific to command palettes:
 *   - `filterCommands` ranks commands against what was typed: label prefix, then the start of a
 *     word, then a substring, then a keyword, then the letters in order ("tgt" finds "Toggle dark
 *     theme"). An empty query keeps every command in its given order.
 *   - `groupCommands` splits commands into named sections in order of first appearance.
 *   - `createHotkey` listens for a shortcut such as `mod+k` (Ctrl or Cmd) and prevents the
 *     browser's own handling of it.
 *
 * No framework, no dependencies.
 */

export interface CommandItem {
  id: string;
  label: string;
  /** Section heading. Commands without one are listed last, together. */
  group?: string;
  /** Extra words that find the command although they are not in its label. */
  keywords?: readonly string[];
  disabled?: boolean;
}

const RANK_PREFIX = 0;
const RANK_WORD_START = 1;
const RANK_SUBSTRING = 2;
const RANK_KEYWORD = 3;
const RANK_SUBSEQUENCE = 4;

function isSubsequence(needle: string, haystack: string): boolean {
  let position = 0;
  for (const character of haystack) {
    if (character === needle[position]) position += 1;
    if (position === needle.length) return true;
  }
  return false;
}

function rankCommand(command: CommandItem, needle: string): number | null {
  const label = command.label.toLowerCase();
  if (label.startsWith(needle)) return RANK_PREFIX;
  if (label.split(/\s+/).some((word) => word.startsWith(needle))) return RANK_WORD_START;
  if (label.includes(needle)) return RANK_SUBSTRING;
  if (command.keywords?.some((keyword) => keyword.toLowerCase().includes(needle))) {
    return RANK_KEYWORD;
  }
  return isSubsequence(needle, label) ? RANK_SUBSEQUENCE : null;
}

/** Commands matching `query`, best match first; equal matches keep their given order. */
export function filterCommands<T extends CommandItem>(commands: readonly T[], query: string): T[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...commands];
  const ranked: Array<{ command: T; rank: number; index: number }> = [];
  commands.forEach((command, index) => {
    const rank = rankCommand(command, needle);
    if (rank !== null) ranked.push({ command, rank, index });
  });
  ranked.sort((a, b) => a.rank - b.rank || a.index - b.index);
  return ranked.map((entry) => entry.command);
}

export interface CommandGroup<T extends CommandItem> {
  group: string | undefined;
  items: T[];
}

/** Sections in order of first appearance; commands without a group form the last section. */
export function groupCommands<T extends CommandItem>(commands: readonly T[]): CommandGroup<T>[] {
  const named = new Map<string, T[]>();
  const ungrouped: T[] = [];
  for (const command of commands) {
    if (command.group === undefined) ungrouped.push(command);
    else named.set(command.group, [...(named.get(command.group) ?? []), command]);
  }
  const groups: CommandGroup<T>[] = [...named].map(([group, items]) => ({ group, items }));
  if (ungrouped.length > 0) groups.push({ group: undefined, items: ungrouped });
  return groups;
}

export interface HotkeyOptions {
  /** `+`-separated modifiers and a key, e.g. `mod+k` or `mod+shift+p`. `mod` is Ctrl or Cmd. Default `mod+k`. */
  combo?: string;
  /** Called when the shortcut is pressed, after its default was prevented. */
  onTrigger: (event: KeyboardEvent) => void;
  /** Where to listen. Default `document`. */
  target?: EventTarget;
}

export interface HotkeyInstance {
  destroy: () => void;
}

interface ParsedCombo {
  key: string;
  mod: boolean;
  shift: boolean;
  alt: boolean;
}

function parseCombo(combo: string): ParsedCombo {
  const parts = combo.toLowerCase().split("+");
  const key = parts[parts.length - 1];
  const modifiers = parts.slice(0, -1);
  return {
    key,
    mod: modifiers.includes("mod"),
    shift: modifiers.includes("shift"),
    alt: modifiers.includes("alt"),
  };
}

export function createHotkey(options: HotkeyOptions): HotkeyInstance {
  const { combo = "mod+k", onTrigger, target = document } = options;
  const wanted = parseCombo(combo);

  function handleKeyDown(event: Event): void {
    if (!(event instanceof KeyboardEvent)) return;
    const hasMod = event.ctrlKey || event.metaKey;
    const matches =
      event.key.toLowerCase() === wanted.key &&
      hasMod === wanted.mod &&
      event.shiftKey === wanted.shift &&
      event.altKey === wanted.alt;
    if (!matches) return;
    event.preventDefault();
    onTrigger(event);
  }

  target.addEventListener("keydown", handleKeyDown);
  return { destroy: () => target.removeEventListener("keydown", handleKeyDown) };
}
