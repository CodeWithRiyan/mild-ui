// Drawer component types.
import type { DialogCoreProps } from "./dialog";

/** Edge of the viewport the drawer slides in from. */
export type DrawerSide = "left" | "right" | "top" | "bottom";
export type DrawerSize = "sm" | "md" | "lg" | "full";

export interface DrawerCoreProps extends Omit<DialogCoreProps, "size"> {
  /** Edge the drawer is attached to. Default `"right"`. */
  side?: DrawerSide;
  /** Width (left, right) or height (top, bottom). Default `"md"`. */
  size?: DrawerSize;
}
