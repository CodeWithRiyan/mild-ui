import { describe, expect, it } from "vitest";
import {
  clampPage,
  describePage,
  getPageCount,
  getPaginationItems,
  type PaginationItem,
} from "./pagination";

const compact = (items: PaginationItem[]) =>
  items.map((item) => (item.type === "page" ? item.page : "…"));

describe("getPageCount / clampPage", () => {
  it("rounds up and never goes below one page", () => {
    expect(getPageCount(95, 10)).toBe(10);
    expect(getPageCount(100, 10)).toBe(10);
    expect(getPageCount(0, 10)).toBe(1);
    expect(getPageCount(5, 0)).toBe(1);
  });

  it("clamps the page into 1..pageCount", () => {
    expect(clampPage(0, 5)).toBe(1);
    expect(clampPage(9, 5)).toBe(5);
    expect(clampPage(3.7, 5)).toBe(3);
    expect(clampPage(Number.NaN, 5)).toBe(1);
    expect(clampPage(2, 0)).toBe(1);
  });
});

describe("getPaginationItems", () => {
  it("shows every page when they fit", () => {
    expect(compact(getPaginationItems({ page: 2, pageCount: 5 }))).toEqual([1, 2, 3, 4, 5]);
    expect(getPaginationItems({ page: 1, pageCount: 1 })).toHaveLength(1);
  });

  it("collapses the far end with an ellipsis", () => {
    expect(compact(getPaginationItems({ page: 1, pageCount: 20 }))).toEqual([
      1,
      2,
      3,
      4,
      5,
      "…",
      20,
    ]);
  });

  it("collapses both ends in the middle", () => {
    expect(compact(getPaginationItems({ page: 10, pageCount: 20 }))).toEqual([
      1,
      "…",
      9,
      10,
      11,
      "…",
      20,
    ]);
  });

  it("collapses the near end at the tail", () => {
    expect(compact(getPaginationItems({ page: 20, pageCount: 20 }))).toEqual([
      1,
      "…",
      16,
      17,
      18,
      19,
      20,
    ]);
  });

  it("never replaces a single page by an ellipsis", () => {
    expect(compact(getPaginationItems({ page: 4, pageCount: 8 }))).toEqual([1, 2, 3, 4, 5, "…", 8]);
  });

  it("honours siblings and boundaries and marks the current page", () => {
    const items = getPaginationItems({ page: 10, pageCount: 30, siblings: 2, boundaries: 2 });
    expect(compact(items)).toEqual([1, 2, "…", 8, 9, 10, 11, 12, "…", 29, 30]);
    expect(items.find((item) => item.type === "page" && item.current)).toMatchObject({ page: 10 });
    expect(items.filter((item) => item.type === "ellipsis").map((item) => item.key)).toEqual([
      "start",
      "end",
    ]);
  });
});

describe("describePage", () => {
  it("names the page for assistive tech", () => {
    expect(describePage(3, 10)).toBe("Page 3 of 10");
  });
});
