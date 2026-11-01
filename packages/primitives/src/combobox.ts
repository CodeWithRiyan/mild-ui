/**
 * Headless combobox with a listbox popup (list autocomplete).
 *
 * Follows the WAI-ARIA Authoring Practices combobox pattern:
 * https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
 *
 * DOM focus stays on the text input; the active option is announced through
 * `aria-activedescendant`. Keyboard support on the input:
 *   - Down/Up Arrow open the list and activate the first/last option, or move the active option
 *     (no wrapping unless `loop` is set). Alt+Down opens without activating anything.
 *   - Enter selects the active option. With no active option it is left alone, so the form the
 *     input belongs to can still submit.
 *   - Escape closes an open list; Tab closes it and lets focus move on.
 *   - Typing asks to open the list. Home, End and the other keys keep editing the text.
 *
 * Options are the `role="option"` descendants of the list, read from the DOM; each value comes from
 * `data-value`, falling back to the text content. Open state belongs to the caller (`isOpen`,
 * `onOpenChange`), because the list is usually rendered only while open: call `refresh()` after
 * every render. Placement and outside presses belong to `positioner.ts` and `portal.ts`.
 *
 * No framework, no dependencies: it drives DOM you already rendered.
 */

export interface ComboboxOptions {
  /** The text input. Gets `role="combobox"` and the `aria-*` state. */
  input: HTMLInputElement;
  /** The listbox element, or `null` while it is not rendered. Gets `role="listbox"`. */
  getList: () => HTMLElement | null;
  /** Id of the list, for `aria-controls`. */
  listId: string;
  /** Whether the list is open right now. */
  isOpen: () => boolean;
  /** The user asks to open or close the list. It is not toggled for you. */
  onOpenChange?: (open: boolean) => void;
  /** The user chose an option (Enter or click), with its value. */
  onSelect?: (value: string) => void;
  /** The active option changed, with its value or `null`. */
  onActiveChange?: (value: string | null) => void;
  /** Wrap from the last option to the first and back. Default `false`. */
  loop?: boolean;
  /** Activate the first enabled option whenever nothing is active. Default `false`. */
  autoHighlight?: boolean;
}

export interface ComboboxInstance {
  /** Value of the active option, or `null`. */
  getActiveValue: () => string | null;
  /** Activates the option with this value (or none) without selecting it. */
  setActiveValue: (value: string | null) => void;
  /** Re-reads the list and syncs `aria-*`. Call after every render of the list. */
  refresh: () => void;
  /** Removes listeners. Leaves the DOM attributes in place. */
  destroy: () => void;
}

export interface FilterableOption {
  label: string;
}

let idCounter = 0;

function isDisabled(element: HTMLElement): boolean {
  return element.hasAttribute("disabled") || element.getAttribute("aria-disabled") === "true";
}

function valueOf(element: HTMLElement): string {
  return element.getAttribute("data-value") ?? (element.textContent ?? "").trim();
}

/**
 * Default option filter: case-insensitive "contains" on the label, options that start with the
 * query first. An empty query keeps everything.
 */
export function filterOptions<T extends FilterableOption>(
  options: readonly T[],
  query: string,
): T[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...options];
  const matches = options.filter((option) => option.label.toLowerCase().includes(needle));
  const prefixed = matches.filter((option) => option.label.toLowerCase().startsWith(needle));
  return [...prefixed, ...matches.filter((option) => !prefixed.includes(option))];
}

export function createCombobox(options: ComboboxOptions): ComboboxInstance {
  const { input, getList, listId, isOpen, onOpenChange, onSelect, onActiveChange } = options;
  const loop = options.loop ?? false;
  const autoHighlight = options.autoHighlight ?? false;

  let attachedList: HTMLElement | null = null;
  let items: HTMLElement[] = [];
  let active: HTMLElement | null = null;
  // Set when ArrowDown/ArrowUp opens a closed list: applied once the list is rendered.
  let pending: "first" | "last" | null = null;

  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-haspopup", "listbox");
  input.setAttribute("autocomplete", "off");

  const enabledItems = (): HTMLElement[] => items.filter((item) => !isDisabled(item));

  function render(): void {
    for (const item of items) {
      if (item === active) item.setAttribute("data-active", "true");
      else item.removeAttribute("data-active");
    }
    if (active) input.setAttribute("aria-activedescendant", active.id);
    else input.removeAttribute("aria-activedescendant");
  }

  function activate(item: HTMLElement | null, scroll: boolean): void {
    if (item === active) return;
    active = item;
    render();
    if (scroll) item?.scrollIntoView?.({ block: "nearest" });
    onActiveChange?.(item ? valueOf(item) : null);
  }

  function move(step: 1 | -1): void {
    const enabled = enabledItems();
    if (enabled.length === 0) return;
    const index = active ? enabled.indexOf(active) : -1;
    if (index === -1) return activate(enabled[step > 0 ? 0 : enabled.length - 1], true);
    const next = index + step;
    if (next >= 0 && next < enabled.length) return activate(enabled[next], true);
    if (loop) activate(enabled[(next + enabled.length) % enabled.length], true);
  }

  function select(item: HTMLElement | null): void {
    if (item && !isDisabled(item)) onSelect?.(valueOf(item));
  }

  const optionAt = (event: Event): HTMLElement | null =>
    (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
  const handleMouseDown = (event: MouseEvent): void => event.preventDefault();
  const handleClick = (event: MouseEvent): void => select(optionAt(event));
  const handleMouseMove = (event: MouseEvent): void => {
    const option = optionAt(event);
    if (option && !isDisabled(option)) activate(option, false);
  };

  function attach(list: HTMLElement | null): void {
    if (list === attachedList) return;
    for (const [type, handler] of [
      ["mousedown", handleMouseDown],
      ["click", handleClick],
      ["mousemove", handleMouseMove],
    ] as const) {
      attachedList?.removeEventListener(type, handler as EventListener);
      list?.addEventListener(type, handler as EventListener);
    }
    attachedList = list;
  }

  function applyPending(): void {
    const enabled = enabledItems();
    if (!pending || enabled.length === 0) return;
    activate(pending === "first" ? enabled[0] : enabled[enabled.length - 1], true);
    pending = null;
  }

  function refresh(): void {
    const open = isOpen();
    const list = open ? getList() : null;
    attach(list);
    input.setAttribute("aria-expanded", String(open));
    if (list) {
      list.setAttribute("role", "listbox");
      input.setAttribute("aria-controls", listId);
    } else {
      input.removeAttribute("aria-controls");
    }
    items = list ? Array.from(list.querySelectorAll<HTMLElement>('[role="option"]')) : [];
    for (const item of items) {
      if (!item.id) item.id = `mild-combobox-option-${++idCounter}`;
    }
    if (active && !items.includes(active)) active = null;
    if (!active && autoHighlight && items.length > 0) active = enabledItems()[0] ?? null;
    render();
    applyPending();
  }

  function requestOpen(side: "first" | "last" | null): void {
    pending = side;
    onOpenChange?.(true);
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const open = isOpen();
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        const down = event.key === "ArrowDown";
        if (!open) return requestOpen(event.altKey ? null : down ? "first" : "last");
        if (!event.altKey) move(down ? 1 : -1);
        return;
      }
      case "Enter":
        if (!open || !active) return;
        event.preventDefault();
        select(active);
        return;
      case "Escape":
        if (!open) return;
        event.preventDefault();
        pending = null;
        onOpenChange?.(false);
        return;
      case "Tab":
        if (open) onOpenChange?.(false);
        return;
      default:
    }
  }

  function handleInput(): void {
    pending = null;
    if (!isOpen()) onOpenChange?.(true);
  }

  function handleBlur(event: FocusEvent): void {
    if (!isOpen()) return;
    const next = event.relatedTarget;
    if (next instanceof Node && getList()?.contains(next)) return;
    pending = null;
    onOpenChange?.(false);
  }

  input.addEventListener("keydown", handleKeyDown);
  input.addEventListener("input", handleInput);
  input.addEventListener("blur", handleBlur);
  refresh();

  return {
    getActiveValue: () => (active ? valueOf(active) : null),
    setActiveValue(value) {
      activate(
        value === null ? null : (items.find((item) => valueOf(item) === value) ?? null),
        true,
      );
    },
    refresh,
    destroy() {
      input.removeEventListener("keydown", handleKeyDown);
      input.removeEventListener("input", handleInput);
      input.removeEventListener("blur", handleBlur);
      attach(null);
    },
  };
}
