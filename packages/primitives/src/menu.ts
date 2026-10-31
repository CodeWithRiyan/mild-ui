/**
 * Headless menu behaviour: roving focus, typeahead, submenus, and close requests.
 *
 * Follows the WAI-ARIA Authoring Practices menu pattern:
 * https://www.w3.org/WAI/ARIA/apg/patterns/menu/
 *
 *   - Down/Up Arrow move between items and wrap; Home/End jump to the first/last item.
 *   - Printable characters type ahead to the next item starting with what you typed.
 *   - Enter and Space activate the focused item (they click it).
 *   - Right Arrow on an item with `aria-haspopup="menu"` opens its submenu and focuses the first
 *     item in it; Left Arrow or Escape inside a submenu closes just that submenu. The arrows swap
 *     in right-to-left text.
 *   - Escape in the root menu and Tab ask the caller to close it; so does activating an item
 *     (unless it carries `data-keep-open`). Pointer hover focuses items and opens submenus.
 *
 * It drives DOM you already rendered. Items are the descendants with `role="menuitem"`,
 * `"menuitemcheckbox"` or `"menuitemradio"`; a submenu is the `role="menu"` element that follows
 * its trigger item as a sibling, and is shown by clearing `hidden`. Disabled items
 * (`aria-disabled="true"`) are skipped. Escape and outside presses on the root menu belong to the
 * overlay stack in `portal.ts`, and placement to `positioner.ts`; the frameworks compose them.
 */

const ITEM = '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]';
const DEFAULT_HOVER_DELAY = 100;
const TYPEAHEAD_RESET_MS = 500;

export type MenuCloseReason = "escape" | "tab" | "select";

export interface MenuOptions {
  /** The root menu element. Gets `role="menu"`. */
  menu: HTMLElement;
  /** The element that opened the menu; focus returns here on `destroy`. */
  trigger?: HTMLElement | null;
  /** Where focus starts. Default `"first"`; `"menu"` focuses the menu element itself. */
  initialFocus?: "first" | "last" | "menu";
  /** Called when the menu should close. It is not closed for you. */
  onClose?: (reason: MenuCloseReason) => void;
  /** Places an opened submenu next to its trigger item; returns a cleanup. */
  positionSub?: (item: HTMLElement, sub: HTMLElement) => () => void;
  /** Milliseconds of hover before a submenu opens or closes. Default `100`. */
  hoverDelay?: number;
}

export interface MenuInstance {
  /** Closes submenus, removes listeners, and returns focus to the trigger. */
  destroy: () => void;
}

const isDisabled = (item: Element): boolean => item.getAttribute("aria-disabled") === "true";
const labelOf = (item: Element): string => (item.textContent ?? "").trim().toLowerCase();

export function createMenu(options: MenuOptions): MenuInstance {
  const { menu, trigger, onClose, positionSub, initialFocus = "first" } = options;
  const hoverDelay = options.hoverDelay ?? DEFAULT_HOVER_DELAY;
  const openSubs = new Map<HTMLElement, () => void>();
  let hoverTimer: ReturnType<typeof setTimeout> | undefined;
  let search = "";
  let searchedAt = 0;

  menu.setAttribute("role", "menu");
  menu.setAttribute("tabindex", "-1");
  for (const item of menu.querySelectorAll<HTMLElement>(ITEM)) item.setAttribute("tabindex", "-1");

  const levelOf = (element: Element): HTMLElement =>
    element.closest<HTMLElement>('[role="menu"]') ?? menu;
  const itemOf = (target: EventTarget | null): HTMLElement | null =>
    target instanceof Element ? target.closest<HTMLElement>(ITEM) : null;
  const itemsOf = (level: HTMLElement): HTMLElement[] =>
    Array.from(level.querySelectorAll<HTMLElement>(ITEM)).filter(
      (item) => levelOf(item) === level && !isDisabled(item),
    );
  const subOf = (item: HTMLElement): HTMLElement | null => {
    const next = item.nextElementSibling;
    return item.getAttribute("aria-haspopup") === "menu" && next instanceof HTMLElement
      ? next
      : null;
  };
  const isRtl = (): boolean =>
    getComputedStyle(menu).direction === "rtl" || menu.closest('[dir="rtl"]') !== null;

  function openSub(item: HTMLElement, focusFirst: boolean): void {
    const sub = subOf(item);
    if (!sub) return;
    if (!openSubs.has(sub)) {
      sub.hidden = false;
      item.setAttribute("aria-expanded", "true");
      openSubs.set(sub, positionSub?.(item, sub) ?? (() => undefined));
    }
    if (focusFirst) itemsOf(sub)[0]?.focus();
  }

  function closeSub(sub: HTMLElement): void {
    if (!openSubs.has(sub)) return;
    for (const nested of [...openSubs.keys()])
      if (nested !== sub && sub.contains(nested)) closeSub(nested);
    openSubs.get(sub)?.();
    openSubs.delete(sub);
    sub.hidden = true;
    sub.previousElementSibling?.setAttribute("aria-expanded", "false");
  }

  function move(items: HTMLElement[], from: number, step: number): void {
    const count = items.length;
    if (count === 0) return;
    const next = from === -1 ? (step > 0 ? 0 : count - 1) : (from + step + count) % count;
    items[next].focus();
  }

  function typeahead(items: HTMLElement[], current: number, character: string): void {
    const now = Date.now();
    search = now - searchedAt > TYPEAHEAD_RESET_MS ? character : search + character;
    searchedAt = now;
    // One character, or the same one repeated, starts after the focused item so it cycles.
    const repeated = [...search].every((char) => char === search[0]);
    const query = repeated ? search[0] : search;
    const start = repeated ? current + 1 : current;
    for (let offset = 0; offset < items.length; offset += 1) {
      const item = items[(start + offset + items.length) % items.length];
      if (!labelOf(item).startsWith(query)) continue;
      item.focus();
      return;
    }
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    const level = levelOf(target);
    const items = itemsOf(level);
    const index = items.indexOf(target);
    const [forward, back] = isRtl() ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
    switch (event.key) {
      case "ArrowDown":
        return consume(event, () => move(items, index, 1));
      case "ArrowUp":
        return consume(event, () => move(items, index, -1));
      case "Home":
        return consume(event, () => items[0]?.focus());
      case "End":
        return consume(event, () => items[items.length - 1]?.focus());
      case forward:
        return consume(event, () => openSub(target, true));
      case back:
        if (level === menu) return;
        return consume(event, () => leaveSub(level));
      case "Enter":
      case " ":
        if (!itemOf(target)) return;
        return consume(event, () => (subOf(target) ? openSub(target, true) : target.click()));
      case "Escape":
        return consume(event, () => (level === menu ? onClose?.("escape") : leaveSub(level)));
      case "Tab":
        return consume(event, () => onClose?.("tab"));
      default:
        if (event.key.length > 1 || event.ctrlKey || event.metaKey || event.altKey) return;
        consume(event, () => typeahead(items, index, event.key.toLowerCase()));
    }
  }

  function leaveSub(sub: HTMLElement): void {
    closeSub(sub);
    (sub.previousElementSibling as HTMLElement | null)?.focus();
  }

  function consume(event: KeyboardEvent, action: () => void): void {
    event.preventDefault();
    event.stopPropagation();
    action();
  }

  function handleClick(event: MouseEvent): void {
    const item = itemOf(event.target);
    if (!item || isDisabled(item)) return;
    if (subOf(item)) return openSub(item, false);
    if (!item.hasAttribute("data-keep-open")) onClose?.("select");
  }

  function handleMouseOver(event: MouseEvent): void {
    const item = itemOf(event.target);
    if (!item || isDisabled(item)) return;
    if (document.activeElement !== item) item.focus();
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => {
      const own = subOf(item);
      for (const sub of [...openSubs.keys()]) if (sub !== own && !sub.contains(item)) closeSub(sub);
      if (own) openSub(item, false);
    }, hoverDelay);
  }

  const highlight = (event: FocusEvent, on: boolean): void => {
    itemOf(event.target)?.toggleAttribute("data-highlighted", on);
  };
  const handleFocusIn = (event: FocusEvent): void => highlight(event, true);
  const handleFocusOut = (event: FocusEvent): void => highlight(event, false);

  menu.addEventListener("keydown", handleKeyDown);
  menu.addEventListener("click", handleClick);
  menu.addEventListener("mouseover", handleMouseOver);
  menu.addEventListener("focusin", handleFocusIn);
  menu.addEventListener("focusout", handleFocusOut);

  const items = itemsOf(menu);
  const start = initialFocus === "last" ? items[items.length - 1] : items[0];
  (initialFocus === "menu" ? menu : (start ?? menu)).focus();

  return {
    destroy() {
      clearTimeout(hoverTimer);
      for (const cleanup of openSubs.values()) cleanup();
      openSubs.clear();
      menu.removeEventListener("keydown", handleKeyDown);
      menu.removeEventListener("click", handleClick);
      menu.removeEventListener("mouseover", handleMouseOver);
      menu.removeEventListener("focusin", handleFocusIn);
      menu.removeEventListener("focusout", handleFocusOut);
      const active = document.activeElement;
      if (!active || active === document.body || menu.contains(active)) trigger?.focus();
    },
  };
}
