/**
 * Copying text to the clipboard, with errors a person can act on.
 *
 * `copyText` uses `navigator.clipboard.writeText`. It fails with a `ClipboardError`:
 *   - `"unavailable"`: there is no clipboard API (an insecure page: not https or localhost, or an
 *     old browser);
 *   - `"blocked"`: the browser refused (a permission policy, an iframe without
 *     `allow="clipboard-write"`, a denied permission).
 *
 * `createCopyButton` wires a button: a click copies, and the status ("copied", "error") is
 * reported, then reset after a while. The caller announces it (an `aria-live` region).
 */

export type ClipboardErrorReason = "unavailable" | "blocked";

export class ClipboardError extends Error {
  readonly reason: ClipboardErrorReason;

  constructor(reason: ClipboardErrorReason, options?: { cause?: unknown }) {
    super(
      reason === "unavailable"
        ? "Copying is not available on this page (the clipboard needs https). Select the text and copy it yourself."
        : "The browser blocked the clipboard. Select the text and copy it yourself (Ctrl+C, or ⌘C on a Mac).",
    );
    this.name = "ClipboardError";
    this.reason = reason;
    if (options && "cause" in options) (this as { cause?: unknown }).cause = options.cause;
  }
}

/** Writes `text` to the clipboard; rejects with a `ClipboardError`. */
export async function copyText(text: string): Promise<void> {
  const clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard;
  if (!clipboard?.writeText) throw new ClipboardError("unavailable");
  try {
    await clipboard.writeText(text);
  } catch (cause) {
    throw new ClipboardError("blocked", { cause });
  }
}

export type CopyStatus = "idle" | "copied" | "error";

export interface CopyButtonOptions {
  button: HTMLElement;
  /** The text to copy, read at click time. */
  getText: () => string;
  /** How long "copied" / "error" stays before going back to "idle", in ms. Default 2000. */
  resetAfter?: number;
  onStatusChange?: (status: CopyStatus, error: ClipboardError | null) => void;
}

export interface CopyButtonInstance {
  readonly button: HTMLElement;
  /** Copies now (as a click does). */
  copy: () => Promise<void>;
  getStatus: () => CopyStatus;
  destroy: () => void;
}

export function createCopyButton(options: CopyButtonOptions): CopyButtonInstance {
  const { button, getText, onStatusChange } = options;
  const resetAfter = options.resetAfter ?? 2000;
  let status: CopyStatus = "idle";
  let timer: ReturnType<typeof setTimeout> | null = null;
  let destroyed = false;

  function setStatus(next: CopyStatus, error: ClipboardError | null): void {
    status = next;
    onStatusChange?.(next, error);
    if (timer !== null) clearTimeout(timer);
    timer = null;
    // An error stays until the next try: it says what to do instead.
    if (next === "copied") timer = setTimeout(() => setStatus("idle", null), resetAfter);
  }

  async function copy(): Promise<void> {
    try {
      await copyText(getText());
      if (!destroyed) setStatus("copied", null);
    } catch (error) {
      if (!destroyed) setStatus("error", error as ClipboardError);
    }
  }

  const handleClick = () => {
    void copy();
  };
  button.addEventListener("click", handleClick);

  return {
    button,
    copy,
    getStatus: () => status,
    destroy: () => {
      destroyed = true;
      if (timer !== null) clearTimeout(timer);
      button.removeEventListener("click", handleClick);
    },
  };
}
