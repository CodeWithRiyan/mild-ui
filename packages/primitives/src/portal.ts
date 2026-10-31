/**
 * Headless portal target and overlay stack.
 *
 * The shared base for everything that floats above the page: popovers, menus, hover cards,
 * dialogs and toasts.
 *
 *   - `resolvePortalContainer` decides where an overlay is mounted (an element, a selector, or
 *     `document.body`). The frameworks render into it with `createPortal` / `<Teleport>`.
 *   - `createOverlayLayer` joins the overlay stack. Only the topmost layer reacts to Escape and to
 *     presses outside it, so a menu inside a popover inside a dialog closes one layer at a time,
 *     from the top down. Dialogs join the same stack (see `dialog.ts`), so a popover opened from
 *     a dialog closes before the dialog does, and a layer under a modal dialog stays put.
 *
 * No framework, no dependencies. The stack lives on `globalThis` under a registered symbol
 * because primitives never import each other: every copy of this module and `dialog.ts` finds the
 * same array. Closing is delegated to `onDismiss`; the caller decides what closing means.
 */

export type OverlayDismissReason = "escape" | "outside" | "focus-outside";

export type PortalTarget = HTMLElement | string | null | undefined;

export interface OverlayLayerOptions {
  /** The floating element (popover panel, menu). */
  element: HTMLElement;
  /** Called when the user asks to dismiss the layer. It is not closed for you. */
  onDismiss?: (reason: OverlayDismissReason) => void;
  /** Dismiss on Escape. Default `true`. */
  closeOnEscape?: boolean;
  /** Dismiss on a pointer press outside the layer. Default `true`. */
  closeOnOutsidePress?: boolean;
  /** Dismiss when focus moves outside the layer (hover cards, non-modal menus). Default `false`. */
  closeOnFocusOutside?: boolean;
  /** Elements that count as inside the layer, typically the trigger that toggles it. */
  ignore?: ReadonlyArray<HTMLElement | null | undefined>;
}

export interface OverlayLayerInstance {
  readonly element: HTMLElement;
  /** Whether this layer is the topmost open one. */
  isTop: () => boolean;
  /** Leaves the stack and removes listeners. Safe to call twice. */
  destroy: () => void;
}

const STACK_KEY = Symbol.for("@mild-ui/primitives/overlay-stack");

type StackHost = { [STACK_KEY]?: object[] };

function sharedStack(): object[] {
  const host = globalThis as StackHost;
  host[STACK_KEY] ??= [];
  return host[STACK_KEY];
}

/** How many overlays (layers and dialogs) are open right now. */
export function getOverlayDepth(): number {
  return sharedStack().length;
}

/**
 * Resolves where an overlay is mounted: an element as is, a CSS selector, or `document.body`.
 * A selector that matches nothing (or is invalid) falls back to the body rather than throwing,
 * so a missing mount point never loses an overlay.
 */
export function resolvePortalContainer(target?: PortalTarget): HTMLElement {
  if (target instanceof HTMLElement) return target;
  if (typeof target === "string") {
    try {
      const match = document.querySelector<HTMLElement>(target);
      if (match) return match;
    } catch {
      // An invalid selector falls through to the body, like a selector with no match.
    }
  }
  return document.body;
}

export function createOverlayLayer(options: OverlayLayerOptions): OverlayLayerInstance {
  const { element, onDismiss, ignore = [] } = options;
  const closeOnEscape = options.closeOnEscape ?? true;
  const closeOnOutsidePress = options.closeOnOutsidePress ?? true;
  const closeOnFocusOutside = options.closeOnFocusOutside ?? false;
  const stack = sharedStack();
  const token = {};

  const isTop = (): boolean => stack[stack.length - 1] === token;

  const isInside = (target: EventTarget | null): boolean => {
    if (!(target instanceof Node)) return false;
    return element.contains(target) || ignore.some((other) => other?.contains(target));
  };

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key !== "Escape" || !closeOnEscape || !isTop()) return;
    event.preventDefault();
    event.stopPropagation();
    onDismiss?.("escape");
  }

  function handlePointerDown(event: Event): void {
    if (!closeOnOutsidePress || !isTop() || isInside(event.target)) return;
    onDismiss?.("outside");
  }

  function handleFocusIn(event: FocusEvent): void {
    if (!closeOnFocusOutside || !isTop() || isInside(event.target)) return;
    onDismiss?.("focus-outside");
  }

  function destroy(): void {
    document.removeEventListener("keydown", handleKeyDown, true);
    document.removeEventListener("pointerdown", handlePointerDown, true);
    document.removeEventListener("focusin", handleFocusIn);
    const index = stack.indexOf(token);
    if (index !== -1) stack.splice(index, 1);
  }

  stack.push(token);
  // Capture phase: the layer sees Escape and presses before anything inside the page does.
  document.addEventListener("keydown", handleKeyDown, true);
  document.addEventListener("pointerdown", handlePointerDown, true);
  document.addEventListener("focusin", handleFocusIn);

  return { element, isTop, destroy };
}
