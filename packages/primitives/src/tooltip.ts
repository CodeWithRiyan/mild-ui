/**
 * Headless tooltip behaviour.
 *
 * Follows the WAI-ARIA Authoring Practices tooltip pattern:
 * https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/
 *
 *   - The tooltip element gets `role="tooltip"` and the trigger points at it with
 *     `aria-describedby`, so its text is read as the trigger's description whether or not it is
 *     showing.
 *   - It shows on pointer hover (after `openDelay`) and on keyboard focus of the trigger (at
 *     once), and hides when the pointer leaves (after `closeDelay`, unless the trigger has
 *     focus) or focus moves away. Moving the pointer
 *     onto the tooltip itself keeps it open.
 *   - Escape hides it while it is showing. An open tooltip is an overlay on the shared stack
 *     (`./overlay-stack`), so inside a dialog the first Escape hides the tooltip and the next
 *     one closes the dialog; a click outside hides it too.
 *   - While showing, it is placed next to the trigger by the positioner (`./positioner`):
 *     on `placement`'s side, flipped to the other side when it does not fit and shifted to stay
 *     in the viewport. It writes `left` / `top` (in the tooltip's containing block) and
 *     `data-side` / `data-align`, and follows scrolling, resizing, layout shifts and the end of
 *     animations.
 *
 * No framework, no dependencies beyond those two: it drives elements you already rendered and
 * reports visibility through `onOpenChange`; the caller renders the open/closed state (a
 * `hidden` attribute, a class, ...) and calls `update()` once the tooltip is visible, if it
 * shows it later than synchronously. `setOpen` syncs state the caller owns without calling back.
 */

import { createOverlay, type OverlayInstance } from "./overlay-stack.js";
import {
  cssLength,
  parsePlacement,
  placeElement,
  watchMoves,
  type Placement,
  type Position,
} from "./positioner.js";

export type { Placement as TooltipPlacement } from "./positioner.js";

export interface TooltipOptions {
  /** The element the tooltip describes. */
  trigger: HTMLElement;
  /** The tooltip element. Gets `role="tooltip"` and an id if it has none. */
  tooltip: HTMLElement;
  /** Milliseconds of hover/focus before showing. Default `300`. */
  openDelay?: number;
  /** Milliseconds after leaving before hiding. Default `100`. */
  closeDelay?: number;
  /** Called when the tooltip should show or hide. */
  onOpenChange?: (open: boolean) => void;
  /** Preferred side and alignment. Default `"top"`. */
  placement?: Placement;
  /**
   * Gap between the trigger and the tooltip, in pixels. Default: the tooltip's
   * `--mild-tooltip-offset` custom property (px or rem), else 8.
   */
  offset?: number;
  /** Minimum distance from the viewport's edges. Default `8`. */
  padding?: number;
  /** An arrow element inside the tooltip, positioned to point at the trigger. */
  arrow?: HTMLElement | null;
  /** Position the tooltip. Default `true`; `false` leaves placement to your CSS. */
  position?: boolean;
}

export interface TooltipInstance {
  readonly trigger: HTMLElement;
  readonly tooltip: HTMLElement;
  isOpen: () => boolean;
  /** Shows or hides immediately, without calling `onOpenChange`. */
  setOpen: (open: boolean) => void;
  /** Changes the preferred placement (applied on the next `update()`). */
  setPlacement: (placement: Placement) => void;
  /**
   * Places the tooltip now, if it is open and visible (no `hidden` attribute); returns the
   * position, or `null` when there was nothing to place.
   */
  update: () => Position | null;
  /**
   * Cancels pending timers, leaves the overlay stack and removes the listeners. Leaves the ARIA
   * attributes in place.
   */
  destroy: () => void;
}

let nextId = 0;

export function createTooltip(options: TooltipOptions): TooltipInstance {
  const {
    trigger,
    tooltip,
    openDelay = 300,
    closeDelay = 100,
    onOpenChange,
    padding = 8,
    arrow = null,
    position = true,
  } = options;
  let placement: Placement = options.placement ?? "top";
  let open = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let overlay: OverlayInstance | null = null;
  let stopWatching: (() => void) | null = null;

  if (!tooltip.id) tooltip.id = `mild-tooltip-${++nextId}`;
  tooltip.setAttribute("role", "tooltip");
  const describedBy = (trigger.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
  if (!describedBy.includes(tooltip.id)) {
    trigger.setAttribute("aria-describedby", [...describedBy, tooltip.id].join(" "));
  }

  function cancel(): void {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  }

  /** Joins or leaves the overlay stack and starts or stops following scroll and resize. */
  function apply(): void {
    if (open && !overlay) {
      overlay = createOverlay({
        element: tooltip,
        inside: () => [trigger],
        onEscape: hideNow,
        onOutsideClick: hideNow,
        // A tooltip never takes focus, so it has none to give back.
        returnFocus: false,
      });
      if (position) {
        window.addEventListener("resize", reposition);
        document.addEventListener("scroll", reposition, { capture: true, passive: true });
        // An ancestor that was animating (a dialog zooming in) has settled: place again.
        document.addEventListener("animationend", reposition, true);
        document.addEventListener("transitionend", reposition, true);
        stopWatching = watchMoves(trigger, tooltip, reposition);
      }
    } else if (!open && overlay) {
      overlay.destroy();
      overlay = null;
      window.removeEventListener("resize", reposition);
      document.removeEventListener("scroll", reposition, { capture: true });
      document.removeEventListener("animationend", reposition, true);
      document.removeEventListener("transitionend", reposition, true);
      stopWatching?.();
      stopWatching = null;
    }
  }

  function update(): Position | null {
    if (!open || !position || tooltip.hidden) return null;
    return placeElement(trigger, tooltip, {
      ...parsePlacement(placement),
      offset: options.offset ?? cssLength(tooltip, "--mild-tooltip-offset", 8),
      padding,
      arrow,
    });
  }

  function reposition(): void {
    update();
  }

  function set(next: boolean): void {
    cancel();
    if (next === open) return;
    open = next;
    apply();
    onOpenChange?.(open);
    // Shown synchronously by the callback (no framework): place it now. Otherwise the caller
    // calls update() once it has rendered the open state.
    update();
  }

  function schedule(next: boolean, delay: number): void {
    cancel();
    if (next === open) return;
    if (delay <= 0) {
      set(next);
      return;
    }
    timer = setTimeout(() => {
      timer = null;
      set(next);
    }, delay);
  }

  // Whether the trigger has focus: then the pointer leaving does not hide the tooltip (a
  // keyboard user's tooltip must not vanish because the mouse, or the page under it, moved).
  let focused = false;
  const show = () => schedule(true, openDelay);
  const hide = () => {
    if (focused) cancel();
    else schedule(false, closeDelay);
  };
  // Focus shows without delay: keyboard users should not wait for a hover heuristic.
  const showNow = () => set(true);
  const hideNow = () => set(false);
  const focus = () => {
    focused = true;
    showNow();
  };
  const blur = () => {
    focused = false;
    hideNow();
  };

  trigger.addEventListener("mouseenter", show);
  trigger.addEventListener("mouseleave", hide);
  trigger.addEventListener("focus", focus);
  trigger.addEventListener("blur", blur);
  tooltip.addEventListener("mouseenter", show);
  tooltip.addEventListener("mouseleave", hide);

  return {
    trigger,
    tooltip,
    isOpen: () => open,
    setOpen: (next: boolean) => {
      cancel();
      open = next;
      apply();
    },
    setPlacement: (next: Placement) => {
      placement = next;
    },
    update,
    destroy: () => {
      cancel();
      open = false;
      apply();
      trigger.removeEventListener("mouseenter", show);
      trigger.removeEventListener("mouseleave", hide);
      trigger.removeEventListener("focus", focus);
      trigger.removeEventListener("blur", blur);
      tooltip.removeEventListener("mouseenter", show);
      tooltip.removeEventListener("mouseleave", hide);
    },
  };
}
