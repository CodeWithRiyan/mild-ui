/**
 * Headless anchored positioning, built on `@floating-ui/dom`.
 *
 * Places a floating element (popover, menu, hover card, combobox list) next to a reference
 * element and keeps it in view:
 *
 *   - `flip` moves it to the opposite side when the requested side would overflow the viewport.
 *   - `shift` slides it along the edge so it never leaves the viewport.
 *   - an optional arrow element is centred on the reference.
 *   - `matchWidth` makes the floating element as wide as the reference (select-like lists).
 *
 * No framework: it writes inline styles to the elements you rendered and reports the result
 * through `onPositioned`. While the instance is alive it re-positions on scroll, resize and
 * reference/floating size changes (`autoUpdate`).
 */
import {
  arrow as arrowMiddleware,
  autoUpdate,
  computePosition,
  flip,
  offset as offsetMiddleware,
  shift,
  size,
  type Middleware,
} from "@floating-ui/dom";

export type PositionerSide = "top" | "bottom" | "left" | "right";
export type PositionerAlign = "start" | "end";
export type PositionerPlacement = PositionerSide | `${PositionerSide}-${PositionerAlign}`;

export interface PositionerResult {
  /** The placement actually used; differs from the request after a flip. */
  placement: PositionerPlacement;
  x: number;
  y: number;
  /** Arrow offset along the edge, when an arrow element was given. */
  arrow?: { x?: number; y?: number };
}

export interface PositionerOptions {
  reference: HTMLElement;
  floating: HTMLElement;
  /** Preferred placement. Default `"bottom"`. */
  placement?: PositionerPlacement;
  /** Gap in px between reference and floating element. Default `8`. */
  offset?: number;
  /** Minimum distance in px kept from the viewport edge when shifting. Default `8`. */
  padding?: number;
  /** Optional arrow element, centred on the reference. */
  arrow?: HTMLElement;
  /** Make the floating element as wide as the reference. */
  matchWidth?: boolean;
  /** Called after every computed position. */
  onPositioned?: (result: PositionerResult) => void;
}

export interface PositionerInstance {
  /** Computes and applies the position once. A no-op after `destroy`. */
  update: () => Promise<void>;
  /** Stops tracking and removes listeners. Leaves the last inline styles in place. */
  destroy: () => void;
}

const DEFAULT_OFFSET = 8;
const DEFAULT_PADDING = 8;
const OPPOSITE_SIDE: Record<PositionerSide, PositionerSide> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

function buildMiddleware(options: PositionerOptions): Middleware[] {
  const padding = options.padding ?? DEFAULT_PADDING;
  const middleware: Middleware[] = [
    offsetMiddleware(options.offset ?? DEFAULT_OFFSET),
    flip({ padding }),
    shift({ padding }),
  ];
  if (options.matchWidth) {
    middleware.push(
      size({
        apply({ rects, elements }) {
          elements.floating.style.width = `${rects.reference.width}px`;
        },
      }),
    );
  }
  if (options.arrow) middleware.push(arrowMiddleware({ element: options.arrow }));
  return middleware;
}

function applyStyles(options: PositionerOptions, result: PositionerResult): void {
  const { floating, arrow } = options;
  floating.style.position = "absolute";
  floating.style.left = `${result.x}px`;
  floating.style.top = `${result.y}px`;
  floating.dataset.placement = result.placement;
  if (!arrow || !result.arrow) return;
  const side = result.placement.split("-")[0] as PositionerSide;
  arrow.style.position = "absolute";
  arrow.style.left = result.arrow.x === undefined ? "" : `${result.arrow.x}px`;
  arrow.style.top = result.arrow.y === undefined ? "" : `${result.arrow.y}px`;
  arrow.dataset.side = OPPOSITE_SIDE[side];
}

export function createPositioner(options: PositionerOptions): PositionerInstance {
  const { reference, floating, placement = "bottom", onPositioned } = options;
  const middleware = buildMiddleware(options);
  let destroyed = false;

  async function update(): Promise<void> {
    if (destroyed) return;
    const computed = await computePosition(reference, floating, { placement, middleware });
    if (destroyed) return;
    const result: PositionerResult = {
      placement: computed.placement as PositionerPlacement,
      x: computed.x,
      y: computed.y,
      arrow: computed.middlewareData.arrow,
    };
    applyStyles(options, result);
    onPositioned?.(result);
  }

  const stopTracking = autoUpdate(reference, floating, () => void update());

  return {
    update,
    destroy() {
      destroyed = true;
      stopTracking();
    },
  };
}
