// packages/react/src/types/menu.ts
// Menu and ContextMenu types.
import type { FloatingCoreProps, OpenStateProps } from "./popover";
import type { PortalContainer } from "./portal";

export interface MenuCoreProps extends FloatingCoreProps {
  /** Accessible name of the menu (`aria-label`). */
  label?: string;
}

export interface ContextMenuCoreProps extends OpenStateProps {
  size?: FloatingCoreProps["size"];
  container?: PortalContainer;
  /** Ignore the right click: the browser's own menu shows. */
  disabled?: boolean;
  /** Accessible name of the menu (`aria-label`). */
  label?: string;
}

export type MenuItemVariant = "default" | "danger";

export interface MenuItemCoreProps {
  disabled?: boolean;
  variant?: MenuItemVariant;
  /** Keep the menu open after this item is chosen. */
  keepOpen?: boolean;
}
