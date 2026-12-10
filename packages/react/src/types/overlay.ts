// Popover, HoverCard, Menu and ContextMenu component types.

/** Side of the trigger the floating element opens on, and its alignment along that side. */
export type FloatingPlacement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "left-start"
  | "left-end"
  | "right"
  | "right-start"
  | "right-end";

/** Open state, controlled (`open` + `onOpenChange`) or not (`defaultOpen`). */
export interface OpenStateProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface PopoverCoreProps extends OpenStateProps {
  /** Preferred side and alignment; it flips and shifts to stay in the viewport. Default `"bottom"`. */
  placement?: FloatingPlacement;
  /** Keep Tab and Shift+Tab inside the popover. Default `false`: focus leaving it closes it. */
  trapFocus?: boolean;
  /** Close on Escape. Default `true`. */
  closeOnEscape?: boolean;
  /** Close on a click outside the popover and its trigger. Default `true`. */
  closeOnOutsideClick?: boolean;
}

export interface HoverCardCoreProps extends OpenStateProps {
  /** Milliseconds of hover before opening. Default `700`. */
  openDelay?: number;
  /** Milliseconds after the pointer leaves before closing. Default `300`. */
  closeDelay?: number;
  /** Default `"bottom"`. */
  placement?: FloatingPlacement;
}

export interface MenuCoreProps extends OpenStateProps {
  /** Default `"bottom-start"`. */
  placement?: FloatingPlacement;
  /** Wrap from the last item to the first with the arrow keys. Default `true`. */
  loop?: boolean;
}

export type ContextMenuCoreProps = OpenStateProps;
