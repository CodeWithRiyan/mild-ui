/**
 * Headless popover: a non-modal dialog anchored to the button that opens it.
 *
 *   - The trigger gets `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` (the
 *     content's id); clicking it toggles the popover.
 *   - The content gets `role="dialog"` (unless it has a role) and is placed next to the trigger
 *     by the positioner (`./positioner`): on `placement`'s side, flipped when it does not fit,
 *     shifted inside the viewport, with an optional arrow.
 *   - Opening moves focus into the content (`initialFocus`, else its first tabbable element,
 *     else the content itself). With `trapFocus`, Tab and Shift+Tab cycle inside it; without,
 *     focus leaving the popover closes it.
 *   - An open popover is an overlay on the shared stack (`./overlay-stack`): Escape and a click
 *     outside close it (the topmost overlay only), and closing returns focus to the trigger.
 *
 * Like the other primitives it drives elements you already rendered and reports changes through
 * `onOpenChange`; the caller renders the open state (the content's `hidden` attribute) and
 * calls `update()` once the content is visible, which places it and moves focus in.
 * `setOpen` syncs state the caller owns without calling back.
 */

import { createOverlay, type OverlayInstance } from "./overlay-stack.js";
import {
  parsePlacement,
  cssLength,
  placeElement,
  watchMoves,
  type Placement,
  type Position,
} from "./positioner.js";

export type { Placement as PopoverPlacement } from "./positioner.js";

export interface PopoverOptions {
  /** The button that opens the popover. */
  trigger: HTMLElement;
  /** The popover element. Gets `role="dialog"` if it has no role, and an id if it has none. */
  content: HTMLElement;
  /** Called when the user opens or closes the popover. */
  onOpenChange?: (open: boolean) => void;
  /** Preferred side and alignment. Default `"bottom"`. */
  placement?: Placement;
  /**
   * Gap between the trigger and the popover, in pixels. Default: the content's
   * `--mild-popover-offset` custom property (px or rem), else 8.
   */
  offset?: number;
  /** Minimum distance from the viewport's edges. Default `8`. */
  padding?: number;
  /** An arrow element inside the content, positioned to point at the trigger. */
  arrow?: HTMLElement | null;
  /** Keep Tab and Shift+Tab inside the popover. Default `false`. */
  trapFocus?: boolean;
  /** Element focused on open. Default: the first tabbable element, else the content. */
  initialFocus?: HTMLElement | null | (() => HTMLElement | null | undefined);
  /** Close on Escape. Default `true`. */
  closeOnEscape?: boolean;
  /** Close on a click outside the popover and its trigger. Default `true`. */
  closeOnOutsideClick?: boolean;
}

export interface PopoverInstance {
  readonly trigger: HTMLElement;
  readonly content: HTMLElement;
  isOpen: () => boolean;
  /** Opens or closes without calling `onOpenChange`. */
  setOpen: (open: boolean) => void;
  /** Changes the preferred placement (applied on the next `update()`). */
  setPlacement: (placement: Placement) => void;
  /**
   * Once the content is visible (no `hidden` attribute): places it and, right after opening,
   * moves focus into it. Returns the position, or `null` when closed or hidden.
   */
  update: () => Position | null;
  /** Closes it (without calling back), removes the listeners. Leaves the ARIA attributes. */
  destroy: () => void;
}

const TABBABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), ' +
  'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), ' +
  '[contenteditable]:not([contenteditable="false"])';

function tabbableIn(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (element) => !element.closest("[hidden]"),
  );
}

let nextId = 0;

export function createPopover(options: PopoverOptions): PopoverInstance {
  const {
    trigger,
    content,
    onOpenChange,
    padding = 8,
    arrow = null,
    trapFocus = false,
    closeOnEscape = true,
    closeOnOutsideClick = true,
  } = options;
  let placement: Placement = options.placement ?? "bottom";
  let open = false;
  let focusPending = false;
  let overlay: OverlayInstance | null = null;
  let stopWatching: (() => void) | null = null;

  if (!content.id) content.id = `mild-popover-${++nextId}`;
  if (!content.hasAttribute("role")) content.setAttribute("role", "dialog");
  if (!content.hasAttribute("tabindex")) content.setAttribute("tabindex", "-1");
  trigger.setAttribute("aria-haspopup", "dialog");
  trigger.setAttribute("aria-controls", content.id);
  trigger.setAttribute("aria-expanded", "false");

  const reposition = () => {
    update();
  };

  /** Applies `open`: the trigger's state, the stack, the listeners. */
  function apply(): void {
    trigger.setAttribute("aria-expanded", String(open));
    if (open && !overlay) {
      focusPending = true;
      overlay = createOverlay({
        element: content,
        inside: () => [trigger],
        onEscape: closeOnEscape ? () => set(false) : undefined,
        onOutsideClick: closeOnOutsideClick ? () => set(false) : undefined,
        returnFocus: trigger,
      });
      window.addEventListener("resize", reposition);
      document.addEventListener("scroll", reposition, { capture: true, passive: true });
      stopWatching = watchMoves(trigger, content, reposition);
      document.addEventListener("keydown", handleKeyDown, true);
      document.addEventListener("focusin", handleFocusIn);
    } else if (!open && overlay) {
      focusPending = false;
      window.removeEventListener("resize", reposition);
      document.removeEventListener("scroll", reposition, { capture: true });
      stopWatching?.();
      stopWatching = null;
      document.removeEventListener("keydown", handleKeyDown, true);
      document.removeEventListener("focusin", handleFocusIn);
      // Returns focus to the trigger if it was inside the popover.
      overlay.destroy();
      overlay = null;
    }
  }

  function set(next: boolean): void {
    if (next === open) return;
    open = next;
    apply();
    onOpenChange?.(open);
    // Shown synchronously by the callback (no framework): place it and focus it now.
    update();
  }

  function focusInitial(): void {
    const initial =
      typeof options.initialFocus === "function" ? options.initialFocus() : options.initialFocus;
    (initial ?? tabbableIn(content)[0] ?? content).focus();
  }

  function update(): Position | null {
    if (!open || content.hidden) return null;
    const position = placeElement(trigger, content, {
      ...parsePlacement(placement),
      offset: options.offset ?? cssLength(content, "--mild-popover-offset", 8),
      padding,
      arrow,
    });
    if (focusPending) {
      focusPending = false;
      focusInitial();
    }
    return position;
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key !== "Tab" || !trapFocus || !content.contains(document.activeElement)) return;
    const tabbable = tabbableIn(content);
    const first = tabbable[0];
    const last = tabbable[tabbable.length - 1];
    const active = document.activeElement;
    if (!first) {
      event.preventDefault();
      content.focus();
    } else if (event.shiftKey && (active === first || active === content)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleFocusIn(event: FocusEvent): void {
    const target = event.target as Node | null;
    if (!target || content.contains(target) || trigger.contains(target)) return;
    // Focus taken by an overlay opened on top (a dialog) is that overlay's business.
    if (!overlay?.isTop()) return;
    // Focus moved to something else on the page (Tab out of an untrapped popover).
    if (trapFocus) focusInitial();
    else set(false);
  }

  const handleClick = () => set(!open);
  trigger.addEventListener("click", handleClick);

  return {
    trigger,
    content,
    isOpen: () => open,
    setOpen: (next) => {
      if (next === open) return;
      open = next;
      apply();
    },
    setPlacement: (next) => {
      placement = next;
    },
    update,
    destroy: () => {
      trigger.removeEventListener("click", handleClick);
      open = false;
      apply();
    },
  };
}
