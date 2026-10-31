/**
 * Headless popover content behaviour (non-modal dialog) and hover intent.
 *
 * Follows the WAI-ARIA Authoring Practices dialog pattern, non-modal flavour:
 * https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
 *
 *   - The content gets `role="dialog"` and focus moves into it: to its first tabbable element, or
 *     to the content itself when there is none.
 *   - Tabbing past either end of the content asks the caller to close it (focus then returns to
 *     the trigger) instead of leaving a popover floating behind the focus.
 *   - On `destroy` focus returns to the trigger, unless the user already moved it to another
 *     control.
 *
 * Escape and outside presses belong to the overlay stack in `portal.ts`; placement belongs to
 * `positioner.ts`. The frameworks compose the three.
 *
 * `createHoverIntent` is the hover card's trigger: it opens after a delay on hover, at once on
 * keyboard focus, and stays open while the pointer or focus is on the trigger or the content.
 * No framework, no dependencies: it drives elements you already rendered.
 */

const TABBABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
const DEFAULT_OPEN_DELAY = 700;
const DEFAULT_CLOSE_DELAY = 300;

export interface PopoverOptions {
  /** The element that opened the popover; focus returns here. */
  trigger: HTMLElement;
  /** The popover element. Gets `role="dialog"` (unless it has a role) and an id. */
  content: HTMLElement;
  /** Move focus into the content. Default `true`. */
  autoFocus?: boolean;
  /** Called with `false` when the user tabs out of the content. */
  onOpenChange?: (open: boolean) => void;
}

export interface PopoverInstance {
  /** Removes the listeners and returns focus to the trigger. */
  destroy: () => void;
}

let nextId = 0;

export function createPopover(options: PopoverOptions): PopoverInstance {
  const { trigger, content, autoFocus = true, onOpenChange } = options;
  if (!content.id) content.id = `mild-popover-${++nextId}`;
  if (!content.hasAttribute("role")) content.setAttribute("role", "dialog");
  if (!content.hasAttribute("tabindex")) content.setAttribute("tabindex", "-1");

  const tabbables = () => Array.from(content.querySelectorAll<HTMLElement>(TABBABLE));

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key !== "Tab") return;
    const list = tabbables();
    const edge = event.shiftKey ? list[0] : list[list.length - 1];
    if (list.length > 0 && document.activeElement !== edge) return;
    event.preventDefault();
    onOpenChange?.(false);
  }

  content.addEventListener("keydown", handleKeyDown);
  if (autoFocus) (tabbables()[0] ?? content).focus();

  return {
    destroy() {
      content.removeEventListener("keydown", handleKeyDown);
      const active = document.activeElement;
      if (!active || active === document.body || content.contains(active)) trigger.focus();
    },
  };
}

export interface HoverIntentOptions {
  trigger: HTMLElement;
  /** Milliseconds of hover before opening. Default `700`. */
  openDelay?: number;
  /** Milliseconds after leaving before closing. Default `300`. */
  closeDelay?: number;
  onOpenChange?: (open: boolean) => void;
}

export interface HoverIntentInstance {
  /** Registers the floating element (once rendered) so hovering it keeps the card open. */
  setContent: (content: HTMLElement | null) => void;
  isOpen: () => boolean;
  /** Syncs state the caller owns, without calling `onOpenChange`. */
  setOpen: (open: boolean) => void;
  destroy: () => void;
}

export function createHoverIntent(options: HoverIntentOptions): HoverIntentInstance {
  const { trigger, openDelay = DEFAULT_OPEN_DELAY, closeDelay = DEFAULT_CLOSE_DELAY } = options;
  let open = false;
  let content: HTMLElement | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function set(next: boolean): void {
    clearTimeout(timer);
    if (next === open) return;
    open = next;
    options.onOpenChange?.(open);
  }
  function schedule(next: boolean): void {
    clearTimeout(timer);
    timer = setTimeout(() => set(next), next ? openDelay : closeDelay);
  }
  const show = () => schedule(true);
  const hide = () => schedule(false);
  const showNow = () => set(true);
  // Focus moving from the trigger into the card is not leaving.
  const blur = (event: FocusEvent) => {
    if (!(event.relatedTarget instanceof Node && content?.contains(event.relatedTarget))) hide();
  };

  trigger.addEventListener("mouseenter", show);
  trigger.addEventListener("mouseleave", hide);
  trigger.addEventListener("focusin", showNow);
  trigger.addEventListener("focusout", blur);

  return {
    setContent(next) {
      for (const [type, handler] of [
        ["mouseenter", show],
        ["mouseleave", hide],
      ] as const) {
        content?.removeEventListener(type, handler);
        next?.addEventListener(type, handler);
      }
      content = next;
    },
    isOpen: () => open,
    setOpen(next) {
      clearTimeout(timer);
      open = next;
    },
    destroy() {
      clearTimeout(timer);
      trigger.removeEventListener("mouseenter", show);
      trigger.removeEventListener("mouseleave", hide);
      trigger.removeEventListener("focusin", showNow);
      trigger.removeEventListener("focusout", blur);
      content?.removeEventListener("mouseenter", show);
      content?.removeEventListener("mouseleave", hide);
      content = null;
    },
  };
}
