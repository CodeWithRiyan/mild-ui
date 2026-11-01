import { describe, expect, it } from "vitest";
import { computeVirtualWindow, keyScrollOffset, offsetToReveal } from "./virtual-list";

const base = { count: 1000, itemSize: 40, viewportSize: 400, overscan: 2 };

describe("computeVirtualWindow", () => {
  it("renders the visible items plus overscan and spaces the rest", () => {
    const window = computeVirtualWindow({ ...base, scrollOffset: 0 });
    expect(window).toEqual({ start: 0, end: 12, before: 0, after: 988 * 40, total: 40_000 });
  });

  it("moves with the scroll offset", () => {
    const window = computeVirtualWindow({ ...base, scrollOffset: 4000 });
    expect(window.start).toBe(98);
    expect(window.end).toBe(112);
    expect(window.before).toBe(98 * 40);
    expect(window.before + (window.end - window.start) * 40 + window.after).toBe(40_000);
  });

  it("clamps at the end and for an overscrolled offset", () => {
    const window = computeVirtualWindow({ ...base, scrollOffset: 999_999 });
    expect(window.end).toBe(1000);
    expect(window.after).toBe(0);
    expect(computeVirtualWindow({ ...base, scrollOffset: -50 }).start).toBe(0);
  });

  it("handles an empty list and bad sizes", () => {
    expect(computeVirtualWindow({ ...base, count: 0, scrollOffset: 0 })).toEqual({
      start: 0,
      end: 0,
      before: 0,
      after: 0,
      total: 0,
    });
    expect(computeVirtualWindow({ ...base, itemSize: 0, scrollOffset: 0 }).end).toBe(0);
    expect(
      computeVirtualWindow({ count: 5, itemSize: 10, viewportSize: 1000, scrollOffset: 0 }),
    ).toMatchObject({ start: 0, end: 5 });
  });

  it("defaults the overscan", () => {
    const window = computeVirtualWindow({
      count: 100,
      itemSize: 10,
      viewportSize: 100,
      scrollOffset: 500,
    });
    expect(window.start).toBeLessThan(50);
    expect(window.end).toBeGreaterThan(60);
  });
});

describe("offsetToReveal", () => {
  const view = { itemSize: 40, viewportSize: 400 };

  it("keeps the offset when the item is already visible", () => {
    expect(offsetToReveal(5, { ...view, scrollOffset: 0 })).toBe(0);
  });

  it("scrolls up or down by the least amount", () => {
    expect(offsetToReveal(2, { ...view, scrollOffset: 400 })).toBe(80);
    expect(offsetToReveal(20, { ...view, scrollOffset: 0 })).toBe(20 * 40 + 40 - 400);
  });
});

describe("keyScrollOffset", () => {
  const view = { count: 100, itemSize: 40, viewportSize: 400 };

  it("maps APG scroll keys", () => {
    expect(keyScrollOffset("ArrowDown", { ...view, scrollOffset: 0 })).toBe(40);
    expect(keyScrollOffset("ArrowUp", { ...view, scrollOffset: 100 })).toBe(60);
    expect(keyScrollOffset("PageDown", { ...view, scrollOffset: 0 })).toBe(400);
    expect(keyScrollOffset("PageUp", { ...view, scrollOffset: 100 })).toBe(0);
    expect(keyScrollOffset("Home", { ...view, scrollOffset: 900 })).toBe(0);
    expect(keyScrollOffset("End", { ...view, scrollOffset: 0 })).toBe(3600);
  });

  it("clamps and ignores other keys", () => {
    expect(keyScrollOffset("ArrowDown", { ...view, scrollOffset: 3600 })).toBe(3600);
    expect(keyScrollOffset("ArrowUp", { ...view, scrollOffset: 0 })).toBe(0);
    expect(keyScrollOffset("a", { ...view, scrollOffset: 0 })).toBeNull();
    expect(
      keyScrollOffset("End", { count: 2, itemSize: 40, viewportSize: 400, scrollOffset: 0 }),
    ).toBe(0);
  });
});
