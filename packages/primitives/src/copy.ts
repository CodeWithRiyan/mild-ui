/**
 * Headless copy-to-clipboard with a timed confirmation.
 *
 * `copyText` writes through the async Clipboard API and falls back to `document.execCommand`
 * (older browsers, insecure origins). `createCopier` wraps it with the state a copy button needs:
 * a status (`idle`, `copied`, `error`) that returns to `idle` after `resetDelay`, plus success and
 * failure callbacks. Announcing the confirmation (a live region) is up to the caller.
 *
 * No framework, no dependencies.
 */

const DEFAULT_RESET_DELAY = 2000;
const COPY_ERROR = "Failed to copy to the clipboard";

function copyWithSelection(text: string): boolean {
  const previouslyFocused = document.activeElement as HTMLElement | null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previouslyFocused?.focus();
  }
}

/** Copies `text`; rejects when neither the Clipboard API nor the selection fallback works. */
export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    // Missing API or denied permission: try the selection route before giving up.
  }
  if (!copyWithSelection(text)) throw new Error(COPY_ERROR);
}

export type CopyStatus = "idle" | "copied" | "error";

export interface CopierOptions {
  /** How long `copied` or `error` stays on before returning to `idle`, in ms. Default `2000`. */
  resetDelay?: number;
  /** Called with the copied text after a successful copy. */
  onCopy?: (text: string) => void;
  /** Called when copying failed. */
  onError?: (error: Error) => void;
  /** Called whenever the status changes. */
  onStatusChange?: (status: CopyStatus) => void;
}

export interface CopierInstance {
  /** Copies the text. Resolves `true` on success, `false` after reporting the failure. */
  copy: (text: string) => Promise<boolean>;
  getStatus: () => CopyStatus;
  /** Stops the confirmation timer; later copies do nothing. */
  destroy: () => void;
}

export function createCopier(options: CopierOptions = {}): CopierInstance {
  const { resetDelay = DEFAULT_RESET_DELAY, onCopy, onError, onStatusChange } = options;
  let status: CopyStatus = "idle";
  let destroyed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function setStatus(next: CopyStatus): void {
    clearTimeout(timer);
    if (next !== "idle") timer = setTimeout(() => setStatus("idle"), resetDelay);
    if (next === status) return;
    status = next;
    onStatusChange?.(status);
  }

  return {
    async copy(text) {
      if (destroyed) return false;
      try {
        await copyText(text);
      } catch (error) {
        if (destroyed) return false;
        setStatus("error");
        // `copyText` only ever rejects with an Error.
        onError?.(error as Error);
        return false;
      }
      if (destroyed) return false;
      setStatus("copied");
      onCopy?.(text);
      return true;
    },
    getStatus: () => status,
    destroy() {
      destroyed = true;
      clearTimeout(timer);
    },
  };
}
