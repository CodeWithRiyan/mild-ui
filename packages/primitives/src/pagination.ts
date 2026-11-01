/**
 * Headless pagination model: which page buttons to show and how pages are clamped.
 *
 * Follows the navigation landmark pattern (a `nav` with a list of links or buttons, the current
 * one marked with `aria-current="page"`):
 * https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/
 *
 * Pure functions. The frameworks keep the page (controlled or not) and render the buttons.
 * Cursor pagination has no page numbers, so it needs nothing from here.
 */

export const DEFAULT_SIBLINGS = 1;
export const DEFAULT_BOUNDARIES = 1;

export type PaginationItem =
  { type: "page"; page: number; current: boolean } | { type: "ellipsis"; key: "start" | "end" };

export interface PaginationInput {
  page: number;
  pageCount: number;
  /** Pages shown on each side of the current one. Default `1`. */
  siblings?: number;
  /** Pages always shown at the start and at the end. Default `1`. */
  boundaries?: number;
}

/** Number of pages for `total` items, at least one. */
export function getPageCount(total: number, pageSize: number): number {
  if (pageSize <= 0 || total <= 0) return 1;
  return Math.ceil(total / pageSize);
}

/** `page` as a whole number inside `1..pageCount`. */
export function clampPage(page: number, pageCount: number): number {
  const last = Math.max(1, Math.floor(pageCount));
  if (!Number.isFinite(page)) return 1;
  return Math.min(last, Math.max(1, Math.floor(page)));
}

function range(from: number, to: number): number[] {
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);
}

/** The buttons to render: page numbers with an ellipsis where pages are skipped. */
export function getPaginationItems(input: PaginationInput): PaginationItem[] {
  const { siblings = DEFAULT_SIBLINGS, boundaries = DEFAULT_BOUNDARIES } = input;
  const pageCount = Math.max(1, Math.floor(input.pageCount));
  const page = clampPage(input.page, pageCount);
  // The row keeps one length: boundaries, ellipsis, siblings around the current page, ellipsis.
  if (pageCount <= boundaries * 2 + siblings * 2 + 3) return toItems(range(1, pageCount), page);
  const lastStart = pageCount - boundaries + 1;
  const runStart = Math.max(
    Math.min(page - siblings, pageCount - boundaries - siblings * 2 - 1),
    boundaries + 2,
  );
  const runEnd = Math.min(Math.max(page + siblings, boundaries + siblings * 2 + 2), lastStart - 2);
  const items = toItems(range(1, boundaries), page);
  if (runStart > boundaries + 2) items.push({ type: "ellipsis", key: "start" });
  else items.push(...toItems([boundaries + 1], page));
  items.push(...toItems(range(runStart, runEnd), page));
  if (runEnd < lastStart - 2) items.push({ type: "ellipsis", key: "end" });
  else items.push(...toItems([lastStart - 1], page));
  return [...items, ...toItems(range(lastStart, pageCount), page)];
}

function toItems(pages: number[], current: number): PaginationItem[] {
  return pages.map((page) => ({ type: "page", page, current: page === current }));
}

/** The status text that announces the current page. */
export function describePage(page: number, pageCount: number): string {
  return `Page ${page} of ${pageCount}`;
}
