/**
 * Headless modal dialog behaviour.
 *
 * Follows the WAI-ARIA Authoring Practices dialog (modal) pattern:
 * https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
 *
 *   - Focus moves into the dialog when it opens (the `initialFocus` element, else the first
 *     tabbable element, else the dialog itself) and is trapped: Tab and Shift+Tab cycle inside
 *     the dialog, and focus that lands outside (programmatically, or through the browser chrome)
 *     is brought back in.
 *   - Escape closes the dialog.
 *   - When the dialog closes, focus returns to the element that had it before the dialog opened
 *     (the trigger), unless `returnFocus` says otherwise.
 *   - While a modal dialog is open the page behind it does not scroll.
 *
 * Dialogs nest through the shared overlay stack (`./overlay-stack`): every open dialog joins it,
 * Escape and outside clicks go to the top overlay only, and the topmost modal dialog traps focus,
 * so nested dialogs close one at a time, from the top down. The scroll lock is counted across
 * overlays and released when the last modal one closes.
 *
 * No framework, no dependencies beyond the stack: it drives DOM you already rendered. Closing is delegated to
 * `onClose`, so the caller (React state, a `hidden` attribute, ...) decides what closing means;
 * the instance only ever leaves the stack through `destroy()`.
 */

import { createOverlay } from "./overlay-stack.js";

export interface DialogOptions {
  /** The dialog element (`role="dialog"` or `"alertdialog"`). Gets `aria-modal="true"`. */
  element: HTMLElement;
  /** Called when the user asks to close the dialog (Escape, or an outside click if enabled). */
  onClose?: () => void;
  /** Element to focus on open. Default: the first tabbable element, else the dialog itself. */
  initialFocus?: HTMLElement | null;
  /**
   * Where focus goes on `destroy()`: an element, `true` for the element that was focused when
   * the dialog was created, or `false` to leave focus alone. Default `true`.
   */
  returnFocus?: HTMLElement | boolean;
  /** Close on Escape. Default `true`. */
  closeOnEscape?: boolean;
  /**
   * Close on a click outside the dialog element (on the overlay behind it). Default `false`:
   * only the top overlay gets outside clicks.
   */
  closeOnOutsideClick?: boolean;
  /** Trap focus and lock the page scroll. Default `true`. */
  modal?: boolean;
}

export interface DialogInstance {
  readonly element: HTMLElement;
  /** Whether this dialog is the topmost open one (the one handling Escape and the trap). */
  isTop: () => boolean;
  /** Moves focus to the initial element (or the first tabbable / the dialog). */
  focusInitial: () => void;
  /** Leaves the stack, unlocks the scroll if last, returns focus, removes listeners. */
  destroy: () => void;
}

const TABBABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), ' +
  'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), ' +
  '[contenteditable]:not([contenteditable="false"])';

function isVisible(element: HTMLElement): boolean {
  // `hidden` ancestors and display:none are not tabbable; jsdom has no layout, so the
  // attribute is the signal that can be read in every environment.
  return !element.closest("[hidden]") && element.getAttribute("aria-hidden") !== "true";
}

function tabbableIn(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(TABBABLE)).filter(isVisible);
}

export function createDialog(options: DialogOptions): DialogInstance {
  const {
    element,
    onClose,
    initialFocus,
    closeOnEscape = true,
    closeOnOutsideClick = false,
    modal = true,
  } = options;

  element.setAttribute("aria-modal", String(modal));
  if (!element.hasAttribute("tabindex")) element.setAttribute("tabindex", "-1");

  // Joining the stack records the trigger (the focused element) for the return of focus.
  const overlay = createOverlay({
    element,
    modal,
    lockScroll: modal,
    returnFocus: options.returnFocus ?? true,
    onEscape: closeOnEscape ? () => onClose?.() : undefined,
    onOutsideClick: closeOnOutsideClick ? () => onClose?.() : undefined,
  });

  const instance: DialogInstance = {
    element,
    isTop: overlay.isTop,
    focusInitial,
    destroy,
  };

  function focusInitial(): void {
    const target = initialFocus ?? tabbableIn(element)[0] ?? element;
    target.focus();
  }

  function handleKeyDown(event: KeyboardEvent): void {
    // Escape is the stack's; the Tab trap belongs to the topmost modal overlay, and leaves
    // focus alone in an overlay opened above it (a popover, a menu).
    if (event.key !== "Tab" || !modal || !overlay.isTopModal()) return;
    if (overlay.containsAbove(document.activeElement)) return;
    // Cycle inside the dialog: Tab on the last tabbable wraps to the first, and back.
    const tabbable = tabbableIn(element);
    if (tabbable.length === 0) {
      event.preventDefault();
      element.focus();
      return;
    }
    const first = tabbable[0];
    const last = tabbable[tabbable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === element)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleFocusIn(event: FocusEvent): void {
    if (!modal || !overlay.isTopModal()) return;
    const target = event.target as Node | null;
    if (target && (element.contains(target) || overlay.containsAbove(target))) return;
    // Focus escaped (browser chrome, a script): bring it back to the dialog.
    focusInitial();
  }

  function destroy(): void {
    document.removeEventListener("keydown", handleKeyDown, true);
    document.removeEventListener("focusin", handleFocusIn);
    // Leaves the stack: releases the scroll lock if it was the last, returns focus.
    overlay.destroy();
  }

  document.addEventListener("keydown", handleKeyDown, true);
  document.addEventListener("focusin", handleFocusIn);
  focusInitial();

  return instance;
}
