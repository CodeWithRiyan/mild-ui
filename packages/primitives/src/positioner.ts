/**
 * Floating element positioning (tooltips, popovers, menus).
 *
 * `computePosition` is pure geometry: given the reference rectangle, the floating element's
 * size and the viewport, it returns where the floating element goes:
 *
 *   - **side and alignment**: on `side` of the reference ("top", "right", "bottom", "left"),
 *     `offset` pixels away, aligned to its `start`, `center` or `end` along the other axis;
 *   - **flip**: when it does not fit on that side, it moves to the opposite side if that one
 *     fits (or has more room);
 *   - **shift**: it slides along the reference's edge to stay inside the viewport, `padding`
 *     pixels from its edges;
 *   - **arrow**: the offset of an arrow inside the floating element that keeps pointing at the
 *     reference's centre after the shift, clamped so it never leaves the floating element.
 *
 * Everything is in viewport (client) coordinates, as `getBoundingClientRect` reports them, so
 * the function runs (and is tested) without a DOM layout. `placeElement` and `autoPlace` are
 * the thin DOM layer: they measure, call `computePosition`, and write `left` / `top` relative to
 * the floating element's containing block.
 */

export type Side = "top" | "right" | "bottom" | "left";
export type Align = "start" | "center" | "end";
/** `"top"`, `"top-start"`, `"left-end"`, ... */
export type Placement = Side | `${Side}-${Exclude<Align, "center">}`;

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface ArrowOptions {
  /** Length of the arrow along the floating element's edge (its width on top/bottom). */
  size: number;
  /** Minimum distance between the arrow and the floating element's corners. Default `0`. */
  padding?: number;
}

export interface PositionOptions {
  /** The element the floating one is attached to (viewport coordinates). */
  reference: Rect;
  /** Size of the floating element. */
  floating: Size;
  /** The area to stay inside (viewport coordinates); usually the window. */
  viewport: Rect;
  /** Preferred side. Default `"bottom"`. */
  side?: Side;
  /** Alignment along the side. Default `"center"`. */
  align?: Align;
  /** Gap between the reference and the floating element. Default `0`. */
  offset?: number;
  /** Move to the opposite side when the preferred one does not fit. Default `true`. */
  flip?: boolean;
  /** Slide along the side to stay inside the viewport. Default `true`. */
  shift?: boolean;
  /** Minimum distance from the viewport's edges for flip and shift. Default `0`. */
  padding?: number;
  /** Compute an arrow offset. */
  arrow?: ArrowOptions;
}

export interface Position {
  /** Left edge of the floating element (viewport coordinates). */
  x: number;
  /** Top edge of the floating element (viewport coordinates). */
  y: number;
  /** The side it ended up on (differs from the preferred one after a flip). */
  side: Side;
  align: Align;
  /** `side` or `side-align`, as in `Placement`. */
  placement: Placement;
  /** Whether it moved to the opposite side. */
  flipped: boolean;
  /** How far the shift moved it along the side (0 when it fit as aligned). */
  shifted: number;
  /**
   * Offset of the arrow from the floating element's left edge (`x`, sides top and bottom) or top
   * edge (`y`, sides left and right); `null` without `arrow`.
   */
  arrow: { x: number; y: null } | { x: null; y: number } | null;
}

const OPPOSITE: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };

/** `"top-start"` -> `{ side: "top", align: "start" }`; `"left"` -> center. */
export function parsePlacement(placement: Placement): { side: Side; align: Align } {
  const [side, align] = placement.split("-") as [Side, Align | undefined];
  return { side, align: align ?? "center" };
}

const isVertical = (side: Side) => side === "top" || side === "bottom";

/** Room between the reference and the viewport edge on `side`, minus the padding. */
function room(side: Side, reference: Rect, viewport: Rect, padding: number): number {
  switch (side) {
    case "top":
      return reference.y - viewport.y - padding;
    case "bottom":
      return viewport.y + viewport.height - (reference.y + reference.height) - padding;
    case "left":
      return reference.x - viewport.x - padding;
    default:
      return viewport.x + viewport.width - (reference.x + reference.width) - padding;
  }
}

/** Top-left corner of the floating element on `side`, aligned, before any shift. */
function place(side: Side, align: Align, reference: Rect, floating: Size, offset: number) {
  const vertical = isVertical(side);
  // Main axis: away from the reference by `offset`.
  let x = 0;
  let y = 0;
  if (side === "top") y = reference.y - floating.height - offset;
  else if (side === "bottom") y = reference.y + reference.height + offset;
  else if (side === "left") x = reference.x - floating.width - offset;
  else x = reference.x + reference.width + offset;
  // Cross axis: the alignment.
  const start = vertical ? reference.x : reference.y;
  const length = vertical ? reference.width : reference.height;
  const size = vertical ? floating.width : floating.height;
  const cross =
    align === "start"
      ? start
      : align === "end"
        ? start + length - size
        : start + (length - size) / 2;
  if (vertical) x = cross;
  else y = cross;
  return { x, y };
}

export function computePosition(options: PositionOptions): Position {
  const {
    reference,
    floating,
    viewport,
    side: preferred = "bottom",
    align = "center",
    offset = 0,
    flip = true,
    shift = true,
    padding = 0,
    arrow,
  } = options;

  // Flip: keep the preferred side if the floating element fits there; otherwise take the
  // opposite side when it fits, or when it simply has more room.
  let side = preferred;
  const needed = (isVertical(preferred) ? floating.height : floating.width) + offset;
  if (flip && room(preferred, reference, viewport, padding) < needed) {
    const opposite = OPPOSITE[preferred];
    const oppositeRoom = room(opposite, reference, viewport, padding);
    if (oppositeRoom >= needed || oppositeRoom > room(preferred, reference, viewport, padding)) {
      side = opposite;
    }
  }

  let { x, y } = place(side, align, reference, floating, offset);
  const vertical = isVertical(side);

  // Shift: clamp the cross axis into the viewport. A floating element larger than the viewport
  // sticks to the start edge, so its beginning (usually the text) stays readable.
  let shifted = 0;
  if (shift) {
    const position = vertical ? x : y;
    const size = vertical ? floating.width : floating.height;
    const min = (vertical ? viewport.x : viewport.y) + padding;
    const max = (vertical ? viewport.x + viewport.width : viewport.y + viewport.height) - padding;
    const clamped = Math.max(min, Math.min(position, max - size));
    shifted = clamped - position;
    if (vertical) x = clamped;
    else y = clamped;
  }

  // Arrow: points at the reference's centre, measured from the floating element's edge.
  let arrowPosition: Position["arrow"] = null;
  if (arrow) {
    const arrowPadding = arrow.padding ?? 0;
    const size = vertical ? floating.width : floating.height;
    const centre = vertical
      ? reference.x + reference.width / 2
      : reference.y + reference.height / 2;
    const raw = centre - (vertical ? x : y) - arrow.size / 2;
    const max = Math.max(arrowPadding, size - arrow.size - arrowPadding);
    const value = Math.max(arrowPadding, Math.min(raw, max));
    arrowPosition = vertical ? { x: value, y: null } : { x: null, y: value };
  }

  return {
    x,
    y,
    side,
    align,
    placement: align === "center" ? side : (`${side}-${align}` as Placement),
    flipped: side !== preferred,
    shifted,
    arrow: arrowPosition,
  };
}

// ---------------------------------------------------------------------------------------------
// DOM layer
// ---------------------------------------------------------------------------------------------

export interface PlaceOptions extends Omit<
  PositionOptions,
  "reference" | "floating" | "viewport" | "arrow"
> {
  /** Arrow element inside the floating one; gets `left` (top/bottom) or `top` (left/right). */
  arrow?: HTMLElement | null;
  /** Arrow padding from the floating element's corners. Default `0`. */
  arrowPadding?: number;
  /** Boundary. Default: the window's client area. */
  viewport?: Rect;
}

function toRect(rect: DOMRect): Rect {
  return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
}

/** The window's client area (without scrollbars). */
export function viewportRect(): Rect {
  const root = document.documentElement;
  return {
    x: 0,
    y: 0,
    width: root.clientWidth || window.innerWidth,
    height: root.clientHeight || window.innerHeight,
  };
}

/**
 * Measures `reference` (an element, or a rectangle in viewport coordinates such as the pointer
 * position of a context menu) and `floating`, computes the position and writes it: `left` / `top` in
 * the floating element's containing block (the viewport for `position: fixed`, its offset
 * parent otherwise), `data-side` and `data-align` on it, and the arrow's offset.
 */
export function placeElement(
  reference: Element | Rect,
  floating: HTMLElement,
  options: PlaceOptions = {},
): Position {
  const { arrow, arrowPadding, viewport, ...rest } = options;
  const floatingRect = floating.getBoundingClientRect();
  const arrowRect = arrow?.getBoundingClientRect();
  const side = options.side ?? "bottom";
  const position = computePosition({
    ...rest,
    reference:
      "getBoundingClientRect" in reference ? toRect(reference.getBoundingClientRect()) : reference,
    floating: { width: floatingRect.width, height: floatingRect.height },
    viewport: viewport ?? viewportRect(),
    arrow: arrowRect
      ? { size: isVertical(side) ? arrowRect.width : arrowRect.height, padding: arrowPadding }
      : undefined,
  });

  // Viewport coordinates -> the containing block's coordinates. A scaled ancestor (a dialog
  // opening with a zoom animation) scales the measured rectangles but not `left` / `top`, so
  // the offset is divided by the parent's current scale.
  let { x, y } = position;
  const fixed = getComputedStyle(floating).position === "fixed";
  const parent = fixed ? null : floating.offsetParent;
  if (parent instanceof HTMLElement) {
    const box = parent.getBoundingClientRect();
    const scaleX = parent.offsetWidth > 0 ? box.width / parent.offsetWidth : 1;
    const scaleY = parent.offsetHeight > 0 ? box.height / parent.offsetHeight : 1;
    x = (x - box.left) / (scaleX || 1) - parent.clientLeft + parent.scrollLeft;
    y = (y - box.top) / (scaleY || 1) - parent.clientTop + parent.scrollTop;
  }
  floating.style.left = `${Math.round(x)}px`;
  floating.style.top = `${Math.round(y)}px`;
  floating.setAttribute("data-side", position.side);
  floating.setAttribute("data-align", position.align);

  if (arrow && position.arrow) {
    if (position.arrow.x !== null) {
      arrow.style.left = `${Math.round(position.arrow.x)}px`;
      arrow.style.top = "";
    } else {
      arrow.style.top = `${Math.round(position.arrow.y)}px`;
      arrow.style.left = "";
    }
    arrow.setAttribute("data-side", position.side);
  }
  return position;
}

export interface AutoPlaceInstance {
  /** Measures and positions now; returns the position. */
  update: () => Position;
  /** Stops following scroll and resize. */
  destroy: () => void;
}

/**
 * `placeElement` now and again whenever the window resizes or anything scrolls, until
 * `destroy()`. Use it while the floating element is showing.
 */
export function autoPlace(
  reference: Element | Rect,
  floating: HTMLElement,
  options: PlaceOptions | (() => PlaceOptions) = {},
): AutoPlaceInstance {
  const read = typeof options === "function" ? options : () => options;
  const update = () => placeElement(reference, floating, read());
  const listener = () => {
    update();
  };
  window.addEventListener("resize", listener);
  // Capture: scroll events do not bubble, and any scrolling ancestor can move the reference.
  document.addEventListener("scroll", listener, { capture: true, passive: true });
  update();
  return {
    update,
    destroy: () => {
      window.removeEventListener("resize", listener);
      document.removeEventListener("scroll", listener, { capture: true });
    },
  };
}

/**
 * Calls `onMove` whenever `reference` moves or changes size, or `floating` changes size, checked
 * once per animation frame until the returned function is called. This catches what scroll and
 * resize events do not: layout shifts (a web font loading, content above growing). Where there
 * is no `requestAnimationFrame` (server), it does nothing.
 */
export function watchMoves(
  reference: Element,
  floating: HTMLElement,
  onMove: () => void,
): () => void {
  if (typeof requestAnimationFrame !== "function") return () => {};
  const measure = () => {
    const a = reference.getBoundingClientRect();
    const b = floating.getBoundingClientRect();
    return `${a.left},${a.top},${a.width},${a.height},${b.width},${b.height}`;
  };
  let last = measure();
  let frame = requestAnimationFrame(function check() {
    const now = measure();
    if (now !== last) {
      last = now;
      onMove();
    }
    frame = requestAnimationFrame(check);
  });
  return () => cancelAnimationFrame(frame);
}

/**
 * A length custom property of `element` (`--mild-popover-offset: 0.5rem`) in pixels: px and rem
 * values are understood, anything else (or nothing) gives `fallback`. The overlays read their
 * gap to the trigger this way, so the theme decides it.
 */
export function cssLength(element: HTMLElement, property: string, fallback: number): number {
  const value = getComputedStyle(element).getPropertyValue(property).trim();
  const amount = Number.parseFloat(value);
  if (Number.isNaN(amount)) return fallback;
  if (value.endsWith("rem")) {
    return amount * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
  }
  return amount;
}
