import { afterEach, describe, expect, it, vi } from "vitest";
import {
  autoPlace,
  watchMoves,
  computePosition,
  parsePlacement,
  placeElement,
  viewportRect,
  type PositionOptions,
  type Rect,
} from "./positioner";

// Every test uses made-up rectangles: a 1000×800 viewport, a 100×40 reference in the middle
// and a 60×20 floating element, unless a test moves them.
const viewport: Rect = { x: 0, y: 0, width: 1000, height: 800 };
const reference: Rect = { x: 450, y: 380, width: 100, height: 40 };
const floating = { width: 60, height: 20 };

const position = (options: Partial<PositionOptions> = {}) =>
  computePosition({ reference, floating, viewport, ...options });

describe("computePosition: side and alignment", () => {
  it("defaults to bottom, centred", () => {
    expect(position()).toMatchObject({
      x: 470,
      y: 420,
      side: "bottom",
      align: "center",
      placement: "bottom",
      flipped: false,
      shifted: 0,
      arrow: null,
    });
  });

  it.each([
    ["top", 470, 360 - 8],
    ["bottom", 470, 420 + 8],
    ["left", 450 - 60 - 8, 390],
    ["right", 550 + 8, 390],
  ] as const)("places on the %s side, offset away from the reference", (side, x, y) => {
    expect(position({ side, offset: 8 })).toMatchObject({ x, y, side });
  });

  it.each([
    ["top", "start", 450, 360],
    ["top", "end", 490, 360],
    ["bottom", "start", 450, 420],
    ["left", "start", 390, 380],
    ["left", "end", 390, 400],
    ["right", "end", 550, 400],
  ] as const)("aligns %s-%s to the reference's edge", (side, align, x, y) => {
    expect(position({ side, align })).toMatchObject({
      x,
      y,
      placement: `${side}-${align}`,
    });
  });

  it("parses placements", () => {
    expect(parsePlacement("top")).toEqual({ side: "top", align: "center" });
    expect(parsePlacement("left-end")).toEqual({ side: "left", align: "end" });
  });
});

describe("computePosition: flip", () => {
  const nearTop: Rect = { x: 450, y: 10, width: 100, height: 40 };
  const nearRight: Rect = { x: 930, y: 380, width: 60, height: 40 };

  it("moves to the opposite side when the preferred one does not fit", () => {
    const result = position({ reference: nearTop, side: "top", offset: 8 });
    expect(result).toMatchObject({ side: "bottom", y: 58, flipped: true });

    expect(position({ reference: nearRight, side: "right" })).toMatchObject({
      side: "left",
      x: 870,
      flipped: true,
    });
  });

  it("counts the offset and the padding as part of the room needed", () => {
    const tight: Rect = { x: 450, y: 30, width: 100, height: 40 };
    expect(position({ reference: tight, side: "top" }).side).toBe("top");
    expect(position({ reference: tight, side: "top", offset: 12 }).side).toBe("bottom");
    expect(position({ reference: tight, side: "top", padding: 12 }).side).toBe("bottom");
  });

  it("stays when neither side fits and the opposite one has less room", () => {
    const tall = { width: 60, height: 500 };
    const lowish: Rect = { x: 450, y: 450, width: 100, height: 40 };
    // 450px above, 310px below: neither fits 500px, top has more room.
    expect(position({ reference: lowish, floating: tall, side: "top" })).toMatchObject({
      side: "top",
      flipped: false,
    });
    // Preferring bottom (310px) flips to the roomier top.
    expect(position({ reference: lowish, floating: tall, side: "bottom" }).side).toBe("top");
  });

  it("can be turned off", () => {
    expect(position({ reference: nearTop, side: "top", flip: false })).toMatchObject({
      side: "top",
      y: -10,
      flipped: false,
    });
  });
});

describe("computePosition: shift", () => {
  it("slides back inside the viewport along the side", () => {
    const nearLeft: Rect = { x: 5, y: 380, width: 20, height: 40 };
    const result = position({ reference: nearLeft, side: "bottom" });
    // Centred would be x = -15; it is clamped to 0.
    expect(result).toMatchObject({ x: 0, shifted: 15 });

    const nearRight: Rect = { x: 975, y: 380, width: 20, height: 40 };
    expect(position({ reference: nearRight, side: "top" })).toMatchObject({
      x: 940,
      shifted: -15,
    });
  });

  it("keeps the padding from the viewport edge", () => {
    const nearLeft: Rect = { x: 5, y: 380, width: 20, height: 40 };
    expect(position({ reference: nearLeft, padding: 8 }).x).toBe(8);
  });

  it("shifts vertically for left and right sides", () => {
    const nearBottom: Rect = { x: 450, y: 790, width: 100, height: 8 };
    expect(position({ reference: nearBottom, side: "right" })).toMatchObject({
      y: 780,
      shifted: -4,
    });
  });

  it("sticks a floating element larger than the viewport to the start edge", () => {
    const wide = { width: 1200, height: 20 };
    expect(position({ floating: wide, side: "bottom" }).x).toBe(0);
  });

  it("can be turned off", () => {
    const nearLeft: Rect = { x: 5, y: 380, width: 20, height: 40 };
    expect(position({ reference: nearLeft, shift: false })).toMatchObject({ x: -15, shifted: 0 });
  });
});

describe("computePosition: arrow", () => {
  it("centres the arrow on the reference", () => {
    expect(position({ side: "top", arrow: { size: 10 } }).arrow).toEqual({ x: 25, y: null });
    expect(position({ side: "left", arrow: { size: 10 } }).arrow).toEqual({ x: null, y: 5 });
  });

  it("follows the reference after a shift", () => {
    const nearLeft: Rect = { x: 5, y: 380, width: 20, height: 40 };
    // Reference centre x = 15, floating shifted to x = 0: arrow at 15 - 5 = 10.
    expect(position({ reference: nearLeft, arrow: { size: 10 } }).arrow).toEqual({
      x: 10,
      y: null,
    });
  });

  it("is clamped inside the floating element, away from its corners", () => {
    const farLeft: Rect = { x: -200, y: 380, width: 20, height: 40 };
    expect(position({ reference: farLeft, arrow: { size: 10, padding: 4 } }).arrow).toEqual({
      x: 4,
      y: null,
    });
    const farRight: Rect = { x: 1200, y: 380, width: 20, height: 40 };
    expect(position({ reference: farRight, arrow: { size: 10, padding: 4 } }).arrow).toEqual({
      x: 46,
      y: null,
    });
  });
});

// ---------------------------------------------------------------------------------------------
// The DOM layer, with getBoundingClientRect stubbed to fake rectangles (jsdom has no layout).
// ---------------------------------------------------------------------------------------------

function fakeRect(element: Element, rect: Rect): void {
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
    ...rect,
    left: rect.x,
    top: rect.y,
    right: rect.x + rect.width,
    bottom: rect.y + rect.height,
    toJSON: () => rect,
  } as DOMRect);
}

function mount() {
  const anchor = document.createElement("button");
  const bubble = document.createElement("div");
  const arrow = document.createElement("span");
  bubble.append(arrow);
  document.body.append(anchor, bubble);
  fakeRect(anchor, reference);
  fakeRect(bubble, { x: 0, y: 0, ...floating });
  fakeRect(arrow, { x: 0, y: 0, width: 10, height: 10 });
  return { anchor, bubble, arrow };
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("placeElement", () => {
  it("writes left/top, the final side and alignment, and the arrow offset", () => {
    const { anchor, bubble, arrow } = mount();
    const result = placeElement(anchor, bubble, {
      side: "top",
      offset: 8,
      arrow,
      viewport,
    });
    expect(result.side).toBe("top");
    expect(bubble.style.left).toBe("470px");
    expect(bubble.style.top).toBe("352px");
    expect(bubble.getAttribute("data-side")).toBe("top");
    expect(bubble.getAttribute("data-align")).toBe("center");
    expect(arrow.style.left).toBe("25px");
    expect(arrow.getAttribute("data-side")).toBe("top");
  });

  it("takes a rectangle as the reference (a point, for a context menu)", () => {
    const { bubble } = mount();
    const result = placeElement({ x: 200, y: 100, width: 0, height: 0 }, bubble, {
      side: "bottom",
      align: "start",
      viewport,
    });
    expect(result).toMatchObject({ x: 200, y: 100 });
    expect(bubble.style.left).toBe("200px");
  });

  it("positions the arrow along the vertical edge on the left and right", () => {
    const { anchor, bubble, arrow } = mount();
    placeElement(anchor, bubble, { side: "right", arrow, arrowPadding: 2, viewport });
    expect(arrow.style.top).toBe("5px");
    expect(arrow.style.left).toBe("");
  });

  it("converts to the offset parent's coordinates unless the element is fixed", () => {
    const { anchor, bubble } = mount();
    const parent = document.createElement("div");
    fakeRect(parent, { x: 400, y: 300, width: 300, height: 300 });
    Object.defineProperty(bubble, "offsetParent", { configurable: true, value: parent });
    placeElement(anchor, bubble, { viewport });
    expect(bubble.style.left).toBe("70px");
    expect(bubble.style.top).toBe("120px");

    bubble.style.position = "fixed";
    placeElement(anchor, bubble, { viewport });
    expect(bubble.style.left).toBe("470px");
  });

  it("undoes the scale of a scaled offset parent (a zoom animation)", () => {
    const { anchor, bubble } = mount();
    const parent = document.createElement("div");
    // Laid out 600px wide, drawn at half size: 300px on screen.
    fakeRect(parent, { x: 400, y: 300, width: 300, height: 300 });
    Object.defineProperty(parent, "offsetWidth", { configurable: true, value: 600 });
    Object.defineProperty(parent, "offsetHeight", { configurable: true, value: 600 });
    Object.defineProperty(bubble, "offsetParent", { configurable: true, value: parent });
    placeElement(anchor, bubble, { viewport });
    expect(bubble.style.left).toBe("140px");
    expect(bubble.style.top).toBe("240px");
  });

  it("uses the window's client area as the viewport by default", () => {
    expect(viewportRect()).toEqual({
      x: 0,
      y: 0,
      width: window.innerWidth,
      height: window.innerHeight,
    });
    const { anchor, bubble } = mount();
    expect(placeElement(anchor, bubble).side).toBe("bottom");
  });
});

describe("autoPlace", () => {
  it("places now and again on resize and scroll, until destroyed", () => {
    const { anchor, bubble } = mount();
    let side: "top" | "bottom" = "top";
    const auto = autoPlace(anchor, bubble, () => ({ side, viewport }));
    expect(bubble.getAttribute("data-side")).toBe("top");

    side = "bottom";
    window.dispatchEvent(new Event("resize"));
    expect(bubble.getAttribute("data-side")).toBe("bottom");

    side = "top";
    document.body.dispatchEvent(new Event("scroll"));
    expect(bubble.getAttribute("data-side")).toBe("top");

    auto.destroy();
    side = "bottom";
    window.dispatchEvent(new Event("resize"));
    expect(bubble.getAttribute("data-side")).toBe("top");
    expect(auto.update().side).toBe("bottom");
  });

  it("accepts plain options", () => {
    const { anchor, bubble } = mount();
    autoPlace(anchor, bubble, { side: "left", viewport }).destroy();
    expect(bubble.getAttribute("data-side")).toBe("left");
    autoPlace(anchor, bubble).destroy();
    expect(bubble.getAttribute("data-side")).toBe("bottom");
  });
});

describe("watchMoves", () => {
  it("calls back once per frame when the reference moves or either element resizes", () => {
    vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] });
    try {
      const { anchor, bubble } = mount();
      const onMove = vi.fn();
      const stop = watchMoves(anchor, bubble, onMove);
      vi.advanceTimersToNextFrame();
      expect(onMove).not.toHaveBeenCalled();

      fakeRect(anchor, { ...reference, x: reference.x + 8 });
      vi.advanceTimersToNextFrame();
      expect(onMove).toHaveBeenCalledTimes(1);
      vi.advanceTimersToNextFrame();
      expect(onMove).toHaveBeenCalledTimes(1);

      fakeRect(bubble, { x: 0, y: 0, width: 99, height: 20 });
      vi.advanceTimersToNextFrame();
      expect(onMove).toHaveBeenCalledTimes(2);

      stop();
      fakeRect(anchor, reference);
      vi.advanceTimersToNextFrame();
      expect(onMove).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("does nothing without requestAnimationFrame (on a server)", () => {
    const { anchor, bubble } = mount();
    vi.stubGlobal("requestAnimationFrame", undefined);
    try {
      const stop = watchMoves(anchor, bubble, () => {});
      expect(() => stop()).not.toThrow();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
