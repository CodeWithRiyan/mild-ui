/**
 * The stack of open overlays (dialogs, tooltips, popovers), shared by every overlay on the page.
 *
 *   - **Order**: overlays are kept in the order they opened; the last one is the top.
 *   - **Escape** goes to the top overlay only, so nested overlays close one at a time, from the
 *     top down. An Escape that something inside already handled (`preventDefault()`, as a
 *     listbox does to close itself) is left alone.
 *   - **Outside clicks** go to the top overlay only: a click outside its element (and outside
 *     its `inside` elements, and outside any `[data-mild-overlay-branch]` such as the toast
 *     region) calls its `onOutsideClick`. A press that started inside and ended outside (a text
 *     selection) is not an outside click.
 *   - **Scroll lock** is counted: every overlay opened with `lockScroll` holds the page scroll,
 *     and it is released when the last of them closes.
 *   - **Focus** returns to the trigger (the element focused when the overlay opened, or
 *     `returnFocus`) when the overlay closes, unless the user has already put focus somewhere
 *     else outside it.
 *
 * The stack lives on `globalThis` under a `Symbol.for` key, so two copies of this module (two
 * bundles, two versions) still share one stack. Document listeners exist only while an overlay
 * is open. An overlay whose element left the document without `destroy()` is dropped.
 */

export interface OverlayOptions {
  /** The overlay's content element (a dialog panel, a tooltip bubble). */
  element: HTMLElement;
  /** Other elements that count as inside for outside clicks (a tooltip's trigger). */
  inside?: () => Array<Element | null | undefined>;
  /** Called on Escape while this overlay is the top one. Leave out to ignore Escape. */
  onEscape?: (event: KeyboardEvent) => void;
  /** Called on a click outside while this overlay is the top one. */
  onOutsideClick?: (event: MouseEvent) => void;
  /** A modal overlay (a dialog): consumers trap focus in the topmost one. Default `false`. */
  modal?: boolean;
  /** Hold the page scroll while open. Default: `modal`. */
  lockScroll?: boolean;
  /**
   * Where focus goes when the overlay closes: an element, `true` for the element focused when
   * it opened, `false` to leave focus alone. Default `true`.
   */
  returnFocus?: HTMLElement | boolean;
}

export interface OverlayInstance {
  readonly element: HTMLElement;
  readonly modal: boolean;
  /** Whether this overlay is the top one (the one that gets Escape and outside clicks). */
  isTop: () => boolean;
  /** Whether this is the topmost modal overlay (the one that traps focus). */
  isTopModal: () => boolean;
  /** Whether `node` is inside the overlay (its element or one of its `inside` elements). */
  contains: (node: Node | null) => boolean;
  /**
   * Whether `node` is inside an overlay opened after this one (a popover or a menu opened from
   * a dialog, rendered elsewhere in the document): a focus trap lets focus go there.
   */
  containsAbove: (node: Node | null) => boolean;
  /** Whether it is still on the stack. */
  isOpen: () => boolean;
  /** Replaces the Escape and outside-click handlers. */
  setHandlers: (handlers: Pick<OverlayOptions, "onEscape" | "onOutsideClick">) => void;
  /** Leaves the stack: releases its scroll lock and returns focus. Safe to call twice. */
  destroy: () => void;
}

/** Elements with this attribute (and their content) are never "outside" any overlay. */
export const OVERLAY_BRANCH_ATTRIBUTE = "data-mild-overlay-branch";

const SCROLL_LOCK_CLASS = "mild-modal-open";

interface Layer {
  instance: OverlayInstance;
  options: OverlayOptions;
  locks: boolean;
  /** Leaves the stack without moving focus (the element is gone). */
  drop: () => void;
}

interface StackState {
  layers: Layer[];
  lockCount: number;
  savedOverflow: string;
  pointerDownTarget: EventTarget | null;
  listeners: {
    keydown: (event: KeyboardEvent) => void;
    pointerdown: (event: Event) => void;
    click: (event: MouseEvent) => void;
  } | null;
}

const STATE_KEY = Symbol.for("@mild-ui/primitives/overlay-stack");

function state(): StackState {
  const store = globalThis as unknown as Record<symbol, StackState | undefined>;
  return (store[STATE_KEY] ??= {
    layers: [],
    lockCount: 0,
    savedOverflow: "",
    pointerDownTarget: null,
    listeners: null,
  });
}

/** Drops overlays whose element is no longer in the document. */
function prune(): Layer[] {
  const { layers } = state();
  for (const layer of layers.slice()) {
    if (!layer.instance.element.isConnected) layer.drop();
  }
  return layers;
}

function top(): Layer | undefined {
  const layers = prune();
  return layers[layers.length - 1];
}

function inBranch(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(`[${OVERLAY_BRANCH_ATTRIBUTE}]`) !== null;
}

function listen(): void {
  const current = state();
  if (current.listeners) return;
  const listeners: NonNullable<StackState["listeners"]> = {
    keydown(event) {
      if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
      const layer = top();
      const onEscape = layer?.options.onEscape;
      if (!onEscape) return;
      event.preventDefault();
      event.stopPropagation();
      onEscape(event);
    },
    pointerdown(event) {
      state().pointerDownTarget = event.target;
    },
    click(event) {
      const shared = state();
      const downTarget = shared.pointerDownTarget;
      shared.pointerDownTarget = null;
      const layer = top();
      const onOutsideClick = layer?.options.onOutsideClick;
      if (!layer || !onOutsideClick) return;
      const target = event.target as Node | null;
      if (layer.instance.contains(target) || inBranch(target)) return;
      // Pressed inside, released outside (selecting text): not an outside click.
      if (downTarget && (layer.instance.contains(downTarget as Node) || inBranch(downTarget))) {
        return;
      }
      onOutsideClick(event);
    },
  };
  current.listeners = listeners;
  document.addEventListener("keydown", listeners.keydown);
  // Capture: decided before the click reaches anything, so a trigger that opens an overlay on
  // this very click is not an "outside click" of it.
  document.addEventListener("pointerdown", listeners.pointerdown, true);
  document.addEventListener("click", listeners.click, true);
}

function unlisten(): void {
  const current = state();
  const { listeners } = current;
  if (!listeners) return;
  document.removeEventListener("keydown", listeners.keydown);
  document.removeEventListener("pointerdown", listeners.pointerdown, true);
  document.removeEventListener("click", listeners.click, true);
  current.listeners = null;
  current.pointerDownTarget = null;
}

function lockScroll(): void {
  const current = state();
  if (current.lockCount++ > 0) return;
  current.savedOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  document.body.classList.add(SCROLL_LOCK_CLASS);
}

function unlockScroll(): void {
  const current = state();
  if (current.lockCount === 0 || --current.lockCount > 0) return;
  document.body.style.overflow = current.savedOverflow;
  document.body.classList.remove(SCROLL_LOCK_CLASS);
}

/** Puts an overlay on top of the stack. `destroy()` takes it off. */
export function createOverlay(options: OverlayOptions): OverlayInstance {
  const settings: OverlayOptions = { ...options };
  const { element } = settings;
  const modal = settings.modal ?? false;
  const locks = settings.lockScroll ?? modal;
  const returnFocus = settings.returnFocus ?? true;
  const opener = typeof document === "undefined" ? null : document.activeElement;

  let open = true;

  const instance: OverlayInstance = {
    element,
    modal,
    isTop: () => top()?.instance === instance,
    isTopModal: () => {
      const layers = prune();
      for (let index = layers.length - 1; index >= 0; index--) {
        if (layers[index].instance.modal) return layers[index].instance === instance;
      }
      return false;
    },
    contains: (node) => {
      if (!node) return false;
      if (element.contains(node)) return true;
      return (settings.inside?.() ?? []).some((other) => !!other && other.contains(node));
    },
    containsAbove: (node) => {
      const layers = prune();
      const index = layers.indexOf(layer);
      return index !== -1 && layers.slice(index + 1).some((above) => above.instance.contains(node));
    },
    isOpen: () => open,
    setHandlers: (handlers) => {
      settings.onEscape = handlers.onEscape;
      settings.onOutsideClick = handlers.onOutsideClick;
    },
    destroy: () => {
      const active = document.activeElement;
      // Only put focus back if it is still in the overlay, or was lost with it (the body).
      const focusWasHere = !active || active === document.body || element.contains(active);
      if (!leave()) return;
      const target = returnFocus === true ? opener : returnFocus === false ? null : returnFocus;
      if (focusWasHere && target instanceof HTMLElement && target.isConnected) target.focus();
    },
  };

  /** Takes the layer off the stack; `false` if it already was. */
  function leave(): boolean {
    if (!open) return false;
    open = false;
    const { layers } = state();
    const index = layers.indexOf(layer);
    if (index !== -1) layers.splice(index, 1);
    if (locks) unlockScroll();
    if (layers.length === 0) unlisten();
    return true;
  }

  const layer: Layer = { instance, options: settings, locks, drop: () => void leave() };

  prune();
  state().layers.push(layer);
  if (locks) lockScroll();
  listen();
  return instance;
}

/** The open overlays, bottom to top. */
export function getOverlays(): OverlayInstance[] {
  return prune().map((layer) => layer.instance);
}

/** The top overlay, or `null`. */
export function getTopOverlay(): OverlayInstance | null {
  return top()?.instance ?? null;
}

/** How many open overlays hold the page scroll. */
export function getScrollLockCount(): number {
  return state().lockCount;
}
