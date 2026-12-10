/**
 * A global keyboard shortcut such as Ctrl+K / ⌘K (the command palette's).
 *
 * `createHotkey({ key: "k", onTrigger })` listens on the document: the key with Ctrl or Meta
 * (⌘) calls `onTrigger` and cancels the browser's own use of the shortcut. Both modifiers work on
 * every platform, so a Windows user with a Mac keyboard layout is not stuck. Set `mod: false` for
 * a single key ("/"); such a shortcut is ignored while the user types in a field.
 */

export interface HotkeyOptions {
  /** The key, as `KeyboardEvent.key` spells it ("k", "/"). Case-insensitive. */
  key: string;
  /** Needs Ctrl or ⌘. Default `true`. */
  mod?: boolean;
  /** Where to listen. Default: the document. */
  target?: Document | HTMLElement;
  onTrigger: (event: KeyboardEvent) => void;
}

export interface HotkeyInstance {
  setEnabled: (enabled: boolean) => void;
  destroy: () => void;
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** Whether `event` is the shortcut. */
export function matchesHotkey(event: KeyboardEvent, key: string, mod = true): boolean {
  if (event.key.toLowerCase() !== key.toLowerCase() || event.altKey) return false;
  if (mod) return event.ctrlKey || event.metaKey;
  return !event.ctrlKey && !event.metaKey && !isTyping(event.target);
}

export function createHotkey(options: HotkeyOptions): HotkeyInstance {
  const { key, onTrigger } = options;
  const mod = options.mod ?? true;
  const target = options.target ?? document;
  let enabled = true;

  const handleKeyDown = (event: Event) => {
    const keyboard = event as KeyboardEvent;
    if (!enabled || keyboard.defaultPrevented || !matchesHotkey(keyboard, key, mod)) return;
    keyboard.preventDefault();
    onTrigger(keyboard);
  };
  target.addEventListener("keydown", handleKeyDown);

  return {
    setEnabled: (next) => {
      enabled = next;
    },
    destroy: () => target.removeEventListener("keydown", handleKeyDown),
  };
}
