/**
 * Headless model of a transfer list: two lists and the items that move between them.
 *
 * Each list is a multi-select listbox, and four buttons move the picked or all items across:
 * https://www.w3.org/WAI/ARIA/apg/patterns/listbox/
 *
 * Pure functions. The value is the set of ids on the target side; both lists always show their
 * items in the order of the original `items`, so moving never reshuffles what a person knows.
 */

export interface TransferItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export type TransferDirection = "toTarget" | "toSource";

export function splitItems<T extends TransferItem>(
  items: readonly T[],
  targetIds: readonly string[],
): { source: T[]; target: T[] } {
  const inTarget = new Set(targetIds);
  return {
    source: items.filter((item) => !inTarget.has(item.id)),
    target: items.filter((item) => inTarget.has(item.id)),
  };
}

/** The ids a person can pick: everything that is not disabled. */
export function selectableIds(items: readonly TransferItem[]): string[] {
  return items.filter((item) => !item.disabled).map((item) => item.id);
}

/** The new target ids after moving `ids`. Disabled items, and ids on the wrong side, stay put. */
export function moveIds(
  items: readonly TransferItem[],
  targetIds: readonly string[],
  ids: readonly string[],
  direction: TransferDirection,
): string[] {
  const moving = new Set(selectableIds(items).filter((id) => ids.includes(id)));
  const inTarget = new Set(targetIds);
  const next = items.filter((item) => {
    if (direction === "toTarget") return inTarget.has(item.id) || moving.has(item.id);
    return inTarget.has(item.id) && !moving.has(item.id);
  });
  return next.map((item) => item.id);
}

export function toggleId(selected: readonly string[], id: string): string[] {
  return selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id];
}

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** Items whose label contains the query, ignoring case and accents. An empty query keeps all. */
export function filterItems<T extends TransferItem>(items: readonly T[], query: string): T[] {
  const needle = normalize(query.trim());
  if (needle === "") return [...items];
  return items.filter((item) => normalize(item.label).includes(needle));
}
