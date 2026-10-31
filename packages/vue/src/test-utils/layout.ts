// Fakes the layout jsdom does not have, so the positioner can compute where a panel goes.
import { vi } from "vitest";

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

const VIEWPORT = { width: 1000, height: 800 };

function rectOf({ left, top, width, height }: Box): DOMRect {
  return {
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  } as DOMRect;
}

const PAGE: Box = { left: 0, top: 0, ...VIEWPORT };

/**
 * Gives the reference and the floating element a box (picked by `isFloating`; the reference is
 * the one with `data-layout-reference`), and everything else the whole viewport.
 * Returns a restore function.
 */
export function mockLayout(
  reference: Box,
  floating: Box,
  isFloating: (element: HTMLElement) => boolean,
): () => void {
  const boxOf = (element: HTMLElement): Box => {
    if (isFloating(element)) return floating;
    return element.hasAttribute("data-layout-reference") ? reference : PAGE;
  };
  const rect = vi
    .spyOn(HTMLElement.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: HTMLElement) {
      return rectOf(boxOf(this));
    });
  const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return boxOf(this).width;
  });
  const height = vi
    .spyOn(HTMLElement.prototype, "offsetHeight", "get")
    .mockImplementation(function (this: HTMLElement) {
      return boxOf(this).height;
    });
  const clientWidth = vi
    .spyOn(document.documentElement, "clientWidth", "get")
    .mockReturnValue(VIEWPORT.width);
  const clientHeight = vi
    .spyOn(document.documentElement, "clientHeight", "get")
    .mockReturnValue(VIEWPORT.height);
  return () => {
    for (const spy of [rect, width, height, clientWidth, clientHeight]) spy.mockRestore();
  };
}
