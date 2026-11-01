import { createOverlayLayer, type OverlayDismissReason } from "@mild-ui/primitives/portal";
import { createPositioner } from "@mild-ui/primitives/positioner";
import type { FloatingPlacement } from "../types/popover";

export interface FloatingLayerOptions {
  /** The element the panel is anchored to; read when the panel mounts. */
  getReference: () => HTMLElement | null;
  placement: FloatingPlacement;
  offset: number;
  closeOnEscape: boolean;
  closeOnOutsidePress: boolean;
  closeOnFocusOutside: boolean;
  /** Make the panel as wide as its reference (select-like lists). */
  matchWidth?: boolean;
  onDismiss: (reason: OverlayDismissReason) => void;
}

/**
 * Anchors a panel to its reference (flip, shift) and joins the overlay stack, so only the
 * topmost layer reacts to Escape and outside presses. The reference counts as inside the layer:
 * pressing the trigger toggles instead of dismissing and re-opening.
 */
export function createFloatingLayer(
  element: HTMLElement,
  options: FloatingLayerOptions,
): { destroy: () => void } {
  const reference = options.getReference();
  const positioner = reference
    ? createPositioner({
        reference,
        floating: element,
        placement: options.placement,
        offset: options.offset,
        matchWidth: options.matchWidth,
      })
    : null;
  const layer = createOverlayLayer({
    element,
    ignore: [reference],
    closeOnEscape: options.closeOnEscape,
    closeOnOutsidePress: options.closeOnOutsidePress,
    closeOnFocusOutside: options.closeOnFocusOutside,
    onDismiss: options.onDismiss,
  });
  return {
    destroy() {
      positioner?.destroy();
      layer.destroy();
    },
  };
}

/**
 * Places a submenu next to its trigger item, on the end side (the start side in right-to-left
 * text), flipping when there is no room. Returns the cleanup.
 */
export function positionSubmenu(item: HTMLElement, sub: HTMLElement): () => void {
  const rtl = getComputedStyle(item).direction === "rtl";
  const positioner = createPositioner({
    reference: item,
    floating: sub,
    placement: rtl ? "left-start" : "right-start",
    offset: 0,
  });
  return () => positioner.destroy();
}
