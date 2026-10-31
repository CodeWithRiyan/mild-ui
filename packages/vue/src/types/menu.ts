// packages/vue/src/types/menu.ts
// Menu and ContextMenu types.
import type { FloatingCoreProps, OpenStateProps } from "./popover";
import type { PortalContainer } from "./portal";

export interface MenuProps extends FloatingCoreProps {
  /** Accessible name of the menu (`aria-label`). */
  label?: string;
}

export interface ContextMenuProps extends OpenStateProps {
  size?: FloatingCoreProps["size"];
  container?: PortalContainer;
  /** Ignore the right click: the browser's own menu shows. */
  disabled?: boolean;
  /** Accessible name of the menu (`aria-label`). */
  label?: string;
}

export type MenuItemVariant = "default" | "danger";

export interface MenuItemProps {
  disabled?: boolean;
  variant?: MenuItemVariant;
  /** Keep the menu open after this item is chosen. */
  keepOpen?: boolean;
  /** Hint shown at the end, such as a key combination. Use the `shortcut` slot for rich content. */
  shortcut?: string;
}

export interface MenuCheckboxItemProps extends MenuItemProps {
  /** Controlled state (`v-model:checked`). */
  checked?: boolean;
  defaultChecked?: boolean;
}

export interface MenuRadioGroupProps {
  /** Selected value (`v-model`). */
  modelValue?: string;
  defaultValue?: string;
}

export interface MenuRadioItemProps extends MenuItemProps {
  value: string;
}

export interface MenuSubProps {
  /** Text of the item that opens the submenu. */
  label: string;
  disabled?: boolean;
}
