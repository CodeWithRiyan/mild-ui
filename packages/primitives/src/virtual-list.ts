/**
 * Headless windowing for long lists and tables of fixed-height items.
 *
 * Only the items near the viewport are rendered; spacers stand in for the rest so the scrollbar
 * keeps its size. Scrolling by keyboard follows the key bindings browsers use for a scrollable
 * region (Arrow, PageUp/PageDown, Home/End), which a script has to repeat because the items
 * outside the window do not exist yet:
 * https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html
 *
 * Pure functions: the frameworks read `scrollTop` and render `start..end` between two spacers.
 */

/** Items rendered beyond each edge of the viewport, so fast scrolling does not show blanks. */
export const DEFAULT_OVERSCAN = 4;

export interface VirtualWindowInput {
  count: number;
  /** Height of every item, in pixels. */
  itemSize: number;
  /** Height of the scrolling viewport, in pixels. */
  viewportSize: number;
  scrollOffset: number;
  overscan?: number;
}

export interface VirtualWindow {
  /** Index of the first rendered item. */
  start: number;
  /** Index after the last rendered item. */
  end: number;
  /** Pixels of spacer before the first rendered item. */
  before: number;
  /** Pixels of spacer after the last rendered item. */
  after: number;
  /** Height of the whole list. */
  total: number;
}

export function computeVirtualWindow(input: VirtualWindowInput): VirtualWindow {
  const { count, itemSize, viewportSize, overscan = DEFAULT_OVERSCAN } = input;
  if (count <= 0 || itemSize <= 0) return { start: 0, end: 0, before: 0, after: 0, total: 0 };
  const total = count * itemSize;
  const offset = Math.min(Math.max(0, input.scrollOffset), total);
  const first = Math.floor(offset / itemSize);
  const last = Math.ceil((offset + viewportSize) / itemSize);
  const start = Math.max(0, first - overscan);
  const end = Math.min(count, last + overscan);
  return { start, end, before: start * itemSize, after: (count - end) * itemSize, total };
}

interface ViewInput {
  itemSize: number;
  viewportSize: number;
  scrollOffset: number;
}

/** The smallest scroll offset change that brings item `index` fully into view. */
export function offsetToReveal(index: number, view: ViewInput): number {
  const top = index * view.itemSize;
  const bottom = top + view.itemSize;
  if (top < view.scrollOffset) return top;
  if (bottom > view.scrollOffset + view.viewportSize) return bottom - view.viewportSize;
  return view.scrollOffset;
}

/** The offset a scroll key asks for, or null when the key does not scroll. */
export function keyScrollOffset(key: string, view: ViewInput & { count: number }): number | null {
  const maxOffset = Math.max(0, view.count * view.itemSize - view.viewportSize);
  const requested = requestedOffset(key, view, maxOffset);
  if (requested === null) return null;
  return Math.min(maxOffset, Math.max(0, requested));
}

function requestedOffset(key: string, view: ViewInput, maxOffset: number): number | null {
  if (key === "ArrowDown") return view.scrollOffset + view.itemSize;
  if (key === "ArrowUp") return view.scrollOffset - view.itemSize;
  if (key === "PageDown") return view.scrollOffset + view.viewportSize;
  if (key === "PageUp") return view.scrollOffset - view.viewportSize;
  if (key === "Home") return 0;
  if (key === "End") return maxOffset;
  return null;
}
