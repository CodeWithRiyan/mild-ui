// CommandPalette types.
import type { PortalContainer } from "./portal";

export interface CommandItem {
  id: string;
  /** Text shown and searched. */
  label: string;
  /** Section heading. Commands without one are listed last. */
  group?: string;
  /** Extra words that find the command. */
  keywords?: readonly string[];
  /** Shortcut hint shown at the end of the row, e.g. `"⌘N"`. Display only. */
  shortcut?: string;
  disabled?: boolean;
  /** Called when the command runs (Enter or click), before the palette's `select` event. */
  onSelect?: (command: CommandItem) => void;
}

export type CommandFilter = (commands: readonly CommandItem[], query: string) => CommandItem[];

export interface CommandPaletteProps {
  commands: readonly CommandItem[];
  /** `v-model:open`: whether the palette is shown. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Global shortcut that toggles the palette. `false` turns it off. Default `"mod+k"` (Ctrl or Cmd + K). */
  shortcut?: string | false;
  /** `v-model:query`: the search text. Use it to fetch commands from a server. */
  query?: string;
  /**
   * How commands are narrowed by the search text. Default: ranked matching on label and keywords.
   * Pass `null` when `commands` is already filtered (server-side search).
   */
  filter?: CommandFilter | null;
  /** Commands are on their way. */
  loading?: boolean;
  /** Loading the commands failed. */
  error?: boolean;
  /** Accessible name of the palette and its input. Default `"Command palette"`. */
  label?: string;
  placeholder?: string;
  /** Shown when nothing matches. Default `"No results"`. */
  emptyMessage?: string;
  loadingMessage?: string;
  errorMessage?: string;
  /** Builds the live-region text announcing how many commands match. */
  formatResultCount?: (count: number) => string;
  /** Where the palette is mounted. Default `document.body`. */
  container?: PortalContainer;
}
