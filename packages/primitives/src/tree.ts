/**
 * Headless tree model: the visible rows of a nested tree and the keys that move through them.
 *
 * Follows the tree view pattern (a flat list of `treeitem`s carrying `aria-level`,
 * `aria-posinset` and `aria-setsize`, one tab stop with a roving tabindex):
 * https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
 *
 *   - Arrow Down / Up move to the next / previous visible row; Home / End to the first / last.
 *   - Arrow Right opens a closed parent, then moves to its first child.
 *   - Arrow Left closes an open parent, then moves to the parent.
 *   - Enter and Space activate (select) the row; `*` opens every sibling; typing jumps to a label.
 *
 * Pure functions. The rows are flat, so a long tree windows with `./virtual-list` like any list.
 */

export interface TreeNodeLike {
  id: string;
  label: string;
  disabled?: boolean;
  children?: readonly TreeNodeLike[];
}

export interface FlatTreeRow<T extends TreeNodeLike = TreeNodeLike> {
  node: T;
  id: string;
  label: string;
  /** Depth, starting at 1 for the roots. */
  level: number;
  /** Position among the siblings, starting at 1. */
  posInSet: number;
  setSize: number;
  parentId: string | null;
  hasChildren: boolean;
  expanded: boolean;
  disabled: boolean;
}

export type TreeAction =
  | { type: "focus"; index: number }
  | { type: "expand"; id: string }
  | { type: "collapse"; id: string }
  | { type: "select"; id: string }
  | { type: "expandSiblings"; id: string };

/** The rows a person sees: children appear only under expanded parents. */
export function flattenTree<T extends TreeNodeLike>(
  nodes: readonly T[],
  expandedIds: readonly string[],
): FlatTreeRow<T>[] {
  const expandedSet = new Set(expandedIds);
  const rows: FlatTreeRow<T>[] = [];
  const visit = (siblings: readonly T[], level: number, parentId: string | null): void => {
    siblings.forEach((node, offset) => {
      const children = (node.children ?? []) as readonly T[];
      const expanded = children.length > 0 && expandedSet.has(node.id);
      rows.push({
        node,
        id: node.id,
        label: node.label,
        level,
        posInSet: offset + 1,
        setSize: siblings.length,
        parentId,
        hasChildren: children.length > 0,
        expanded,
        disabled: node.disabled === true,
      });
      if (expanded) visit(children, level + 1, node.id);
    });
  };
  visit(nodes, 1, null);
  return rows;
}

function enabledFrom(rows: readonly FlatTreeRow[], from: number, step: 1 | -1): number {
  for (let index = from; index >= 0 && index < rows.length; index += step) {
    if (!rows[index].disabled) return index;
  }
  return -1;
}

function focusAt(index: number, current: number): TreeAction | null {
  return index === -1 || index === current ? null : { type: "focus", index };
}

function horizontalAction(
  key: string,
  rows: readonly FlatTreeRow[],
  index: number,
): TreeAction | null {
  const row = rows[index];
  if (key === "ArrowRight") {
    if (!row.hasChildren) return null;
    if (!row.expanded) return { type: "expand", id: row.id };
    return focusAt(enabledFrom(rows, index + 1, 1), index);
  }
  if (row.expanded) return { type: "collapse", id: row.id };
  const parent = rows.findIndex((candidate) => candidate.id === row.parentId);
  return parent === -1 ? null : focusAt(parent, index);
}

/** What a key does on the row at `index`, or null when it does nothing. */
export function treeKeyAction(
  key: string,
  rows: readonly FlatTreeRow[],
  index: number,
): TreeAction | null {
  const row = rows[index];
  if (!row) return null;
  if (key === "ArrowDown") return focusAt(enabledFrom(rows, index + 1, 1), index);
  if (key === "ArrowUp") return focusAt(enabledFrom(rows, index - 1, -1), index);
  if (key === "Home") return focusAt(enabledFrom(rows, 0, 1), index);
  if (key === "End") return focusAt(enabledFrom(rows, rows.length - 1, -1), index);
  if (key === "ArrowRight" || key === "ArrowLeft") return horizontalAction(key, rows, index);
  if (row.disabled) return null;
  if (key === "Enter" || key === " ") return { type: "select", id: row.id };
  return key === "*" ? { type: "expandSiblings", id: row.id } : null;
}

/** Ids of the siblings of `id` (itself included) that can be opened. */
export function siblingIds(rows: readonly FlatTreeRow[], id: string): string[] {
  const row = rows.find((candidate) => candidate.id === id);
  if (!row) return [];
  return rows
    .filter((c) => c.parentId === row.parentId && c.hasChildren && !c.disabled)
    .map((c) => c.id);
}

/**
 * Index of the next enabled row whose label starts with `query`, wrapping around. A single typed
 * letter starts after the current row so repeating it cycles; longer text may match in place.
 */
export function findTypeaheadMatch(
  rows: readonly FlatTreeRow[],
  index: number,
  query: string,
): number {
  if (query === "" || rows.length === 0) return -1;
  const needle = query.toLowerCase();
  const first = query.length === 1 ? 1 : 0;
  for (let offset = first; offset < rows.length + first; offset += 1) {
    const candidate = (index + offset) % rows.length;
    const row = rows[candidate];
    if (!row.disabled && row.label.toLowerCase().startsWith(needle)) return candidate;
  }
  return -1;
}

export function toggleId(ids: readonly string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id];
}

export interface TreeState {
  expanded: readonly string[];
  selected: readonly string[];
  /** Whether more than one row can be selected. */
  multiple: boolean;
}

export interface TreeStateChange {
  expanded: string[];
  selected: string[];
  /** The row that should take focus, or null to leave focus where it is. */
  focusId: string | null;
}

function select(selected: readonly string[], id: string, multiple: boolean): string[] {
  if (multiple) return toggleId(selected, id);
  return selected.includes(id) ? [] : [id];
}

/** The tree state after `action`: the pure half of every key and pointer interaction. */
export function applyTreeAction(
  action: TreeAction,
  rows: readonly FlatTreeRow[],
  state: TreeState,
): TreeStateChange {
  const change: TreeStateChange = {
    expanded: [...state.expanded],
    selected: [...state.selected],
    focusId: null,
  };
  if (action.type === "focus") change.focusId = rows[action.index]?.id ?? null;
  if (action.type === "expand") change.expanded = [...state.expanded, action.id];
  if (action.type === "collapse") {
    change.expanded = state.expanded.filter((id) => id !== action.id);
  }
  if (action.type === "select") change.selected = select(state.selected, action.id, state.multiple);
  if (action.type === "expandSiblings") {
    const open = new Set(state.expanded);
    change.expanded = [
      ...state.expanded,
      ...siblingIds(rows, action.id).filter((id) => !open.has(id)),
    ];
  }
  return change;
}

/** Window in which typed letters add up to one search text. */
export const TYPEAHEAD_TIMEOUT = 500;

/** Collects typed characters into a search text that resets after a pause. */
export function createTypeahead(now: () => number = () => Date.now()): {
  push: (key: string) => string;
} {
  let text = "";
  let last = 0;
  return {
    push(key) {
      const time = now();
      text = time - last > TYPEAHEAD_TIMEOUT ? key : text + key;
      last = time;
      return text;
    },
  };
}

/** True for a key that types a character (not Enter, Arrow, Space or `*`, which have their own jobs). */
export function isTypeaheadKey(event: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}): boolean {
  return (
    event.key.length === 1 &&
    event.key !== " " &&
    event.key !== "*" &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  );
}
