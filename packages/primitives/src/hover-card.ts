/**
 * Headless hover card: a preview that appears next to a link while the pointer rests on it.
 *
 *   - It opens `openDelay` (700 ms) after the pointer enters the trigger, or at once when the
 *     trigger gets keyboard focus; it closes `closeDelay` (300 ms) after the pointer leaves the
 *     trigger and the card (moving onto the card keeps it open), or when focus leaves.
 *   - Escape and a click outside close it: an open card is an overlay on the shared stack
 *     (`./overlay-stack`), so inside a dialog the first Escape closes the card.
 *   - It is placed next to the trigger by the positioner (`./positioner`).
 *
 * A hover card is supplementary: it adds no ARIA relation to the trigger and is never the only
 * way to reach its content, because touch and screen reader users may never see it. Put the
 * essential information, or a link to it, on the trigger's destination.
 *
 * The caller renders the open state (the card's `hidden` attribute) from `onOpenChange` and
 * calls `update()` once the card is visible. `setOpen` syncs state without calling back.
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

export type { Placement as HoverCardPlacement } from "./positioner.js";

export interface HoverCardOptions {
  /** The element the card previews (usually a link). */
  trigger: HTMLElement;
  /** The card. */
  content: HTMLElement;
  /** Milliseconds of hover before opening. Default `700`. */
  openDelay?: number;
  /** Milliseconds after the pointer leaves before closing. Default `300`. */
  closeDelay?: number;
  /** Called when the card should open or close. */
  onOpenChange?: (open: boolean) => void;
  /** Preferred side and alignment. Default `"bottom"`. */
  placement?: Placement;
  /** Gap in pixels. Default: the card's `--mild-hover-card-offset` (px or rem), else 8. */
  offset?: number;
  /** Minimum distance from the viewport's edges. Default `8`. */
  padding?: number;
  /** An arrow element inside the card. */
  arrow?: HTMLElement | null;
}

export interface HoverCardInstance {
  readonly trigger: HTMLElement;
  readonly content: HTMLElement;
  isOpen: () => boolean;
  /** Opens or closes at once, without calling `onOpenChange`. */
  setOpen: (open: boolean) => void;
  /** Changes the preferred placement (applied on the next `update()`). */
  setPlacement: (placement: Placement) => void;
  /** Places the card if it is open and visible; returns the position or `null`. */
  update: () => Position | null;
  /** Cancels timers, closes it (without calling back), removes the listeners. */
  destroy: () => void;
}

export function createHoverCard(options: HoverCardOptions): HoverCardInstance {
  const {
    trigger,
    content,
    openDelay = 700,
    closeDelay = 300,
    onOpenChange,
    padding = 8,
    arrow = null,
  } = options;
  let placement: Placement = options.placement ?? "bottom";
  let open = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let overlay: OverlayInstance | null = null;
  let stopWatching: (() => void) | null = null;
  let focused = false;

  const reposition = () => {
    update();
  };

  function apply(): void {
    if (open && !overlay) {
      overlay = createOverlay({
        element: content,
        inside: () => [trigger],
        onEscape: () => set(false),
        onOutsideClick: () => set(false),
        // The card never takes focus, so it has none to give back.
        returnFocus: false,
      });
      window.addEventListener("resize", reposition);
      document.addEventListener("scroll", reposition, { capture: true, passive: true });
      stopWatching = watchMoves(trigger, content, reposition);
    } else if (!open && overlay) {
      overlay.destroy();
      overlay = null;
      window.removeEventListener("resize", reposition);
      document.removeEventListener("scroll", reposition, { capture: true });
      stopWatching?.();
      stopWatching = null;
    }
  }

  function cancel(): void {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  }

  function set(next: boolean): void {
    cancel();
    if (next === open) return;
    open = next;
    apply();
    onOpenChange?.(open);
    update();
  }

  function schedule(next: boolean, delay: number): void {
    cancel();
    if (next === open) return;
    timer = setTimeout(() => set(next), delay);
  }

  function update(): Position | null {
    if (!open || content.hidden) return null;
    return placeElement(trigger, content, {
      ...parsePlacement(placement),
      offset: options.offset ?? cssLength(content, "--mild-hover-card-offset", 8),
      padding,
      arrow,
    });
  }

  const enter = () => schedule(true, openDelay);
  // Back on the trigger or the card before the close delay ran out: stay open.
  const stay = () => {
    if (open) cancel();
  };
  const leave = () => {
    if (!focused) schedule(false, closeDelay);
  };
  const focus = () => {
    focused = true;
    set(true);
  };
  const blur = () => {
    focused = false;
    set(false);
  };

  trigger.addEventListener("mouseenter", enter);
  trigger.addEventListener("mouseleave", leave);
  trigger.addEventListener("focus", focus);
  trigger.addEventListener("blur", blur);
  content.addEventListener("mouseenter", stay);
  content.addEventListener("mouseleave", leave);

  return {
    trigger,
    content,
    isOpen: () => open,
    setOpen: (next) => {
      cancel();
      if (next === open) return;
      open = next;
      apply();
    },
    setPlacement: (next) => {
      placement = next;
    },
    update,
    destroy: () => {
      cancel();
      open = false;
      apply();
      trigger.removeEventListener("mouseenter", enter);
      trigger.removeEventListener("mouseleave", leave);
      trigger.removeEventListener("focus", focus);
      trigger.removeEventListener("blur", blur);
      content.removeEventListener("mouseenter", stay);
      content.removeEventListener("mouseleave", leave);
    },
  };
}
