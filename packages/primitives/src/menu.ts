/**
 * Headless menu: a menu button's menu, or a context menu, with submenus.
 *
 * Follows the WAI-ARIA Authoring Practices menu and menu button patterns:
 * https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/ and
 * https://www.w3.org/WAI/ARIA/apg/patterns/menu/
 *
 *   - The menu is `role="menu"`; its items are `menuitem`, `menuitemcheckbox` or `menuitemradio`
 *     elements (their state, `aria-checked`, is the caller's). Items are focused directly
 *     (`tabindex="-1"`); disabled items (`aria-disabled="true"`) are focusable but inert.
 *   - The trigger gets `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`. Enter,
 *     Space and ArrowDown open the menu on its first item, ArrowUp on its last.
 *   - In a menu: ArrowDown / ArrowUp move (and wrap), Home / End jump, typing a character moves
 *     to the next item starting with the typed text, Enter activates the item and closes the
 *     menu, Space activates it too but keeps the menu open for checkbox and radio items, Tab
 *     closes the menu and lets focus move on, Escape closes the innermost open menu.
 *   - Submenus: an item with `aria-haspopup="menu"` and `aria-controls` opens the menu it names
 *     with ArrowRight, Enter, Space or a hover; ArrowLeft (or Escape) closes it and focus goes
 *     back to its item. The primitive shows and hides submenus itself (`hidden`).
 *   - Activating an item dispatches a click on it, so the caller handles selection in one place
 *     (the item's click handler) for the pointer and the keyboard alike. A handler that calls
 *     `preventDefault()` keeps the menu open (and `onSelect` is not called).
 *   - Every open menu is an overlay on the shared stack (`./overlay-stack`): Escape goes to the
 *     innermost one, a click outside closes them all, focus returns to the trigger. Menus are
 *     placed by the positioner (`./positioner`): the root below the trigger (or at the pointer,
 *     see `openAt`), submenus beside their item, flipped and shifted to stay in the viewport.
 *   - Context menus: with `contextTarget`, a `contextmenu` event on it (a right click) opens the
 *     menu at the pointer, and the menu key or Shift+F10 on an element in it opens the menu at
 *     that element. Focus goes back to that element when the menu closes.
 *
 * The caller renders the root menu's open state (its `hidden` attribute) from `onOpenChange`
 * and calls `update()` once it is visible, which places it and focuses the item. `setOpen`
 * syncs state the caller owns without calling back.
 */

import { createOverlay, type OverlayInstance } from "./overlay-stack.js";
import {
  cssLength,
  parsePlacement,
  placeElement,
  watchMoves,
  type Placement,
  type Position,
  type Rect,
} from "./positioner.js";

export type { Placement as MenuPlacement } from "./positioner.js";

export interface MenuOptions {
  /** The root menu element. Gets `role="menu"` if it has no role. */
  menu: HTMLElement;
  /** The menu button. Leave out for a context menu. */
  trigger?: HTMLElement | null;
  /** An element whose `contextmenu` event opens the menu at the pointer (a context menu). */
  contextTarget?: HTMLElement | null;
  /** Called when the user opens or closes the (root) menu. */
  onOpenChange?: (open: boolean) => void;
  /** Called after an item is activated, with the item. */
  onSelect?: (item: HTMLElement) => void;
  /** Preferred placement of the root menu. Default `"bottom-start"`. */
  placement?: Placement;
  /** Gap between the trigger and the menu. Default: `--mild-menu-offset` (px or rem), else 4. */
  offset?: number;
  /** Minimum distance from the viewport's edges. Default `8`. */
  padding?: number;
  /** Wrap from the last item to the first with the arrow keys. Default `true`. */
  loop?: boolean;
  /** Milliseconds before typed characters are forgotten. Default `500`. */
  typeaheadTimeout?: number;
}

export interface MenuInstance {
  readonly menu: HTMLElement;
  isOpen: () => boolean;
  /** Opens or closes the menu without calling `onOpenChange`. */
  setOpen: (open: boolean) => void;
  /** Opens the menu at a point in viewport coordinates (a context menu), calling back. */
  openAt: (point: { x: number; y: number }) => void;
  /** Closes every open menu, calling back; focus returns to the trigger if it was in a menu. */
  close: () => void;
  /** Changes the preferred placement of the root menu (applied on the next `update()`). */
  setPlacement: (placement: Placement) => void;
  /**
   * Once the root menu is visible: places it (and open submenus) and, right after opening,
   * focuses the first or last item. Returns the root's position, or `null` when closed.
   */
  update: () => Position | null;
  /** Closes everything (without calling back) and removes the listeners. */
  destroy: () => void;
}

const ITEM = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]';

interface Submenu {
  element: HTMLElement;
  item: HTMLElement;
  overlay: OverlayInstance;
}

let nextId = 0;

const isDisabled = (item: HTMLElement) => item.getAttribute("aria-disabled") === "true";
const textOf = (item: HTMLElement) =>
  (item.getAttribute("data-text-value") ?? item.textContent ?? "").trim().toLowerCase();

/** The submenu an item opens, if any. */
function submenuOf(item: HTMLElement): HTMLElement | null {
  if (item.getAttribute("aria-haspopup") !== "menu") return null;
  const id = item.getAttribute("aria-controls");
  return id ? document.getElementById(id) : null;
}

export function createMenu(options: MenuOptions): MenuInstance {
  const {
    menu,
    trigger = null,
    contextTarget = null,
    onOpenChange,
    onSelect,
    padding = 8,
    loop = true,
    typeaheadTimeout = 500,
  } = options;
  let placement: Placement = options.placement ?? "bottom-start";
  let open = false;
  /** Which item to focus once the root is visible. */
  let focusPending: "first" | "last" | null = null;
  let point: Rect | null = null;
  let rootOverlay: OverlayInstance | null = null;
  let stopWatching: (() => void) | null = null;
  /** The element focused when the menu opened (a context menu's way back). */
  let opener: HTMLElement | null = null;
  /** Open submenus, outermost first. */
  const submenus: Submenu[] = [];
  const bound = new Set<HTMLElement>();
  let activating = false;
  let search = "";
  let searchTimer: ReturnType<typeof setTimeout> | null = null;

  if (!menu.id) menu.id = `mild-menu-${++nextId}`;
  if (!menu.hasAttribute("role")) menu.setAttribute("role", "menu");
  if (trigger) {
    if (!trigger.id) trigger.id = `${menu.id}-trigger`;
    trigger.setAttribute("aria-haspopup", "menu");
    trigger.setAttribute("aria-controls", menu.id);
    trigger.setAttribute("aria-expanded", "false");
    if (!menu.hasAttribute("aria-label") && !menu.hasAttribute("aria-labelledby")) {
      menu.setAttribute("aria-labelledby", trigger.id);
    }
  }

  // ------------------------------------------------------------------------------------------
  // Items and focus
  // ------------------------------------------------------------------------------------------

  /** The items of one menu (not those of its submenus). */
  function itemsOf(element: HTMLElement): HTMLElement[] {
    return Array.from(element.querySelectorAll<HTMLElement>(ITEM)).filter(
      (item) => item.closest('[role="menu"]') === element,
    );
  }

  function focusItem(item: HTMLElement | undefined): void {
    if (!item) return;
    item.setAttribute("tabindex", "-1");
    item.focus({ preventScroll: true });
  }

  /** Every menu element of the tree that is open: the root, then the open submenus. */
  const openMenus = (): HTMLElement[] => [menu, ...submenus.map((sub) => sub.element)];
  const inTree = (node: Node | null) =>
    !!node && openMenus().some((element) => element.contains(node));

  // ------------------------------------------------------------------------------------------
  // Root open / close
  // ------------------------------------------------------------------------------------------

  const reposition = () => {
    update();
  };

  function handleOutsideContextMenu(event: MouseEvent): void {
    const target = event.target as Node | null;
    if (inTree(target) || (contextTarget && target && contextTarget.contains(target))) return;
    closeAll(false);
  }

  /** Applies `open` to the trigger, the stack and the listeners. */
  function applyRoot(restoreFocus: boolean): void {
    trigger?.setAttribute("aria-expanded", String(open));
    if (open && !rootOverlay) {
      const active = document.activeElement;
      opener = active instanceof HTMLElement && active !== document.body ? active : null;
      for (const item of itemsOf(menu)) item.setAttribute("tabindex", "-1");
      bind(menu);
      rootOverlay = createOverlay({
        element: menu,
        inside: () => [trigger, ...submenus.map((sub) => sub.element)],
        onEscape: () => closeAll(true),
        onOutsideClick: () => closeAll(false),
        returnFocus: false,
      });
      window.addEventListener("resize", reposition);
      document.addEventListener("scroll", reposition, { capture: true, passive: true });
      document.addEventListener("contextmenu", handleOutsideContextMenu, true);
      document.addEventListener("click", handleClick);
      // A menu button's menu follows the button through layout shifts (a context menu stays put).
      if (trigger) stopWatching = watchMoves(trigger, menu, reposition);
    } else if (!open && rootOverlay) {
      focusPending = null;
      const focusWasInside =
        inTree(document.activeElement) || document.activeElement === document.body;
      while (submenus.length > 0) closeSubmenu(submenus[0].element, false);
      rootOverlay.destroy();
      rootOverlay = null;
      window.removeEventListener("resize", reposition);
      document.removeEventListener("scroll", reposition, { capture: true });
      document.removeEventListener("contextmenu", handleOutsideContextMenu, true);
      document.removeEventListener("click", handleClick);
      stopWatching?.();
      stopWatching = null;
      const back = trigger ?? opener;
      if (restoreFocus && focusWasInside && back?.isConnected) back.focus();
    }
  }

  function set(next: boolean, focus: "first" | "last" = "first"): void {
    if (next === open) return;
    open = next;
    if (open) focusPending = focus;
    applyRoot(true);
    onOpenChange?.(open);
    update();
  }

  function closeAll(restoreFocus: boolean): void {
    if (!open) return;
    open = false;
    applyRoot(restoreFocus);
    onOpenChange?.(false);
  }

  function update(): Position | null {
    if (!open || menu.hidden) return null;
    const offset = options.offset ?? cssLength(menu, "--mild-menu-offset", 4);
    const reference = point ?? trigger;
    const position = reference
      ? placeElement(reference, menu, {
          ...(point
            ? { side: "bottom" as const, align: "start" as const }
            : parsePlacement(placement)),
          offset: point ? 0 : offset,
          padding,
        })
      : null;
    for (const sub of submenus) placeSubmenu(sub);
    if (focusPending) {
      const items = itemsOf(menu);
      focusItem(focusPending === "last" ? items[items.length - 1] : items[0]);
      focusPending = null;
    }
    return position;
  }

  // ------------------------------------------------------------------------------------------
  // Submenus
  // ------------------------------------------------------------------------------------------

  function placeSubmenu(sub: Submenu): void {
    placeElement(sub.item, sub.element, { side: "right", align: "start", padding });
  }

  function openSubmenu(item: HTMLElement, focusFirst: boolean): void {
    const element = submenuOf(item);
    if (!element || isDisabled(item)) return;
    // One open submenu per level: close the siblings' (and theirs).
    const level = item.closest<HTMLElement>('[role="menu"]');
    if (level) closeLevelSubmenu(level, item);
    let sub = submenus.find((entry) => entry.element === element);
    if (!sub) {
      element.hidden = false;
      element.setAttribute("data-state", "open");
      item.setAttribute("aria-expanded", "true");
      for (const child of itemsOf(element)) child.setAttribute("tabindex", "-1");
      bind(element);
      const ancestors = openMenus();
      sub = {
        element,
        item,
        overlay: createOverlay({
          element,
          inside: () => [trigger, ...ancestors],
          onEscape: () => closeSubmenu(element, true),
          onOutsideClick: () => closeAll(false),
          returnFocus: false,
        }),
      };
      submenus.push(sub);
      placeSubmenu(sub);
    }
    if (focusFirst) focusItem(itemsOf(element)[0]);
  }

  /** Closes a submenu and the ones it opened; `focusParent` sends focus back to its item. */
  function closeSubmenu(element: HTMLElement, focusParent: boolean): void {
    const index = submenus.findIndex((sub) => sub.element === element);
    if (index === -1) return;
    const { item } = submenus[index];
    for (const sub of submenus.splice(index).reverse()) {
      sub.overlay.destroy();
      sub.element.hidden = true;
      sub.element.setAttribute("data-state", "closed");
      sub.item.setAttribute("aria-expanded", "false");
    }
    if (focusParent) focusItem(item);
  }

  // ------------------------------------------------------------------------------------------
  // Activation, keyboard, pointer
  // ------------------------------------------------------------------------------------------

  function activate(item: HTMLElement, close: boolean): void {
    if (isDisabled(item)) return;
    activating = true;
    let proceed: boolean;
    try {
      proceed = item.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    } finally {
      activating = false;
    }
    // The item's click handler called preventDefault(): it handled the selection itself.
    if (!proceed) return;
    onSelect?.(item);
    if (close) closeAll(true);
  }

  function typeahead(element: HTMLElement, items: HTMLElement[], char: string): void {
    if (searchTimer !== null) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      search = "";
      searchTimer = null;
    }, typeaheadTimeout);
    search += char.toLowerCase();
    // "aaa" cycles through the items starting with "a"; "ap" looks for "ap...".
    const repeated = search.split("").every((c) => c === search[0]);
    const needle = repeated ? search[0] : search;
    const current = items.indexOf(document.activeElement as HTMLElement);
    const start = repeated || current === -1 ? current + 1 : current;
    for (let offset = 0; offset < items.length; offset++) {
      const candidate = items[(start + offset + items.length) % items.length];
      if (textOf(candidate).startsWith(needle)) {
        closeLevelSubmenu(element, candidate);
        focusItem(candidate);
        return;
      }
    }
  }

  /** Closes the submenu open from `element`'s level, unless `item` is the one that opened it. */
  function closeLevelSubmenu(element: HTMLElement, item: HTMLElement | undefined): void {
    const sibling = submenus.find((sub) => sub.item.closest('[role="menu"]') === element);
    if (sibling && sibling.item !== item) closeSubmenu(sibling.element, false);
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const element = event.currentTarget as HTMLElement;
    const items = itemsOf(element);
    const item = (event.target as HTMLElement).closest<HTMLElement>(ITEM);
    const current = item && items.includes(item) ? item : null;
    const index = current ? items.indexOf(current) : -1;
    const move = (target: HTMLElement | undefined) => {
      closeLevelSubmenu(element, target);
      focusItem(target);
    };
    const step = (delta: number) => {
      let next = index === -1 ? (delta > 0 ? 0 : items.length - 1) : index + delta;
      if (loop) next = (next + items.length) % items.length;
      else next = Math.max(0, Math.min(items.length - 1, next));
      move(items[next]);
    };
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        step(1);
        return;
      case "ArrowUp":
        event.preventDefault();
        step(-1);
        return;
      case "Home":
      case "PageUp":
        event.preventDefault();
        move(items[0]);
        return;
      case "End":
      case "PageDown":
        event.preventDefault();
        move(items[items.length - 1]);
        return;
      case "ArrowRight":
        if (current && submenuOf(current)) {
          event.preventDefault();
          openSubmenu(current, true);
        }
        return;
      case "ArrowLeft":
        if (element !== menu) {
          event.preventDefault();
          closeSubmenu(element, true);
        }
        return;
      case "Enter":
      case " ":
        if (!current) return;
        event.preventDefault();
        if (submenuOf(current)) openSubmenu(current, true);
        else {
          const stays = event.key === " " && current.getAttribute("role") !== "menuitem";
          activate(current, !stays);
        }
        return;
      case "Tab":
        // Focus moves on from the trigger: close without stopping the key.
        closeAll(true);
        return;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault();
          typeahead(element, items, event.key);
        }
    }
  }

  /**
   * Pointer clicks on items. Listened to on the document, after the item's own handlers (a
   * framework's included), so that an item that called preventDefault() keeps the menu open.
   */
  function handleClick(event: MouseEvent): void {
    if (activating || event.defaultPrevented) return;
    const item = (event.target as HTMLElement).closest<HTMLElement>(ITEM);
    const element = item?.closest<HTMLElement>('[role="menu"]');
    if (!item || !element || !bound.has(element) || !inTree(element) || isDisabled(item)) return;
    if (submenuOf(item)) {
      openSubmenu(item, true);
      return;
    }
    onSelect?.(item);
    // Checkbox and radio items toggle in place; plain items close the menu.
    if (item.getAttribute("role") === "menuitem") closeAll(true);
  }

  function handleMouseOver(event: MouseEvent): void {
    const element = event.currentTarget as HTMLElement;
    const item = (event.target as HTMLElement).closest<HTMLElement>(ITEM);
    if (!item || item.closest('[role="menu"]') !== element) return;
    if (document.activeElement !== item) focusItem(item);
    // Hovering another item of this level closes the submenu it had open.
    closeLevelSubmenu(element, item);
    if (submenuOf(item)) openSubmenu(item, false);
  }

  function bind(element: HTMLElement): void {
    if (bound.has(element)) return;
    bound.add(element);
    if (!element.hasAttribute("tabindex")) element.setAttribute("tabindex", "-1");
    element.addEventListener("keydown", handleKeyDown);
    element.addEventListener("mouseover", handleMouseOver);
  }

  // ------------------------------------------------------------------------------------------
  // Trigger and context target
  // ------------------------------------------------------------------------------------------

  function handleTriggerClick(): void {
    point = null;
    if (open) closeAll(true);
    else set(true, "first");
  }

  function handleTriggerKeyDown(event: KeyboardEvent): void {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    point = null;
    if (open) {
      focusPending = event.key === "ArrowUp" ? "last" : "first";
      update();
    } else set(true, event.key === "ArrowUp" ? "last" : "first");
  }

  function openAt(at: { x: number; y: number }): void {
    point = { x: at.x, y: at.y, width: 0, height: 0 };
    if (open) {
      while (submenus.length > 0) closeSubmenu(submenus[0].element, false);
      focusPending = "first";
      update();
    } else set(true, "first");
  }

  function handleContextMenu(event: MouseEvent): void {
    event.preventDefault();
    const target = event.target as HTMLElement;
    // The menu key and Shift+F10 report no pointer position: open at the focused element.
    if (event.clientX === 0 && event.clientY === 0) {
      const rect = target.getBoundingClientRect();
      openAt({ x: rect.left, y: rect.bottom });
    } else {
      openAt({ x: event.clientX, y: event.clientY });
    }
  }

  /** The menu key and Shift+F10, handled directly so they work wherever the platform's
   * contextmenu event does not follow them. */
  function handleContextKey(event: KeyboardEvent): void {
    if (event.key !== "ContextMenu" && !(event.key === "F10" && event.shiftKey)) return;
    event.preventDefault();
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    openAt({ x: rect.left, y: rect.bottom });
  }

  trigger?.addEventListener("click", handleTriggerClick);
  trigger?.addEventListener("keydown", handleTriggerKeyDown);
  contextTarget?.addEventListener("contextmenu", handleContextMenu);
  contextTarget?.addEventListener("keydown", handleContextKey);

  return {
    menu,
    isOpen: () => open,
    setOpen: (next) => {
      if (next === open) return;
      open = next;
      if (open) focusPending = "first";
      applyRoot(true);
    },
    openAt,
    close: () => closeAll(true),
    setPlacement: (next) => {
      placement = next;
    },
    update,
    destroy: () => {
      open = false;
      applyRoot(false);
      if (searchTimer !== null) clearTimeout(searchTimer);
      trigger?.removeEventListener("click", handleTriggerClick);
      trigger?.removeEventListener("keydown", handleTriggerKeyDown);
      contextTarget?.removeEventListener("contextmenu", handleContextMenu);
      contextTarget?.removeEventListener("keydown", handleContextKey);
      for (const element of bound) {
        element.removeEventListener("keydown", handleKeyDown);
        element.removeEventListener("mouseover", handleMouseOver);
      }
      bound.clear();
    },
  };
}
