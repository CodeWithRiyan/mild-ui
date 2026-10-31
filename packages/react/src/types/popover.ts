// packages/react/src/types/popover.ts
// Popover and HoverCard types.
import type { PortalContainer } from "./portal";

/** Side of the trigger the panel opens on, optionally aligned to the `start` or `end` edge. */
export type FloatingPlacement =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "top-start"
  | "top-end"
  | "bottom-start"
  | "bottom-end"
  | "left-start"
  | "left-end"
  | "right-start"
  | "right-end";

export type FloatingSize = "sm" | "md" | "lg";

/** Open state shared by the floating components: controlled (`open`) or uncontrolled. */
export interface OpenStateProps {
  /** Controlled open state. Pair it with `onOpenChange`. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the user asks to open or close it. */
  onOpenChange?: (open: boolean) => void;
}

export interface FloatingCoreProps extends OpenStateProps {
  /** Preferred side. It flips to the opposite side when there is no room. */
  placement?: FloatingPlacement;
  /** Gap in px between the trigger and the panel. Default `8`. */
  offset?: number;
  size?: FloatingSize;
  /** Where the panel is mounted: an element, a CSS selector, or `document.body`. */
  container?: PortalContainer;
  /** Ignore the trigger: it never opens. */
  disabled?: boolean;
}

export interface PopoverCoreProps extends FloatingCoreProps {
  /** Close on Escape. Default `true`. */
  closeOnEscape?: boolean;
  /** Close on a press outside the panel. Default `true`. */
  closeOnOutsidePress?: boolean;
  /** Accessible name of the panel (`aria-label`). */
  label?: string;
}

export interface HoverCardCoreProps extends FloatingCoreProps {
  /** Milliseconds of hover before opening. Default `700`. */
  openDelay?: number;
  /** Milliseconds after leaving before closing. Default `300`. */
  closeDelay?: number;
  /** Accessible name of the card (`aria-label`). */
  label?: string;
}
