// packages/vue/src/types/overlay.ts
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

/** Open state: `v-model:open`, or uncontrolled from `defaultOpen`. */
export interface OpenStateProps {
  open?: boolean;
  defaultOpen?: boolean;
}

export interface PopoverProps extends OpenStateProps {
  /** Preferred side and alignment; it flips and shifts to stay in the viewport. Default `"bottom"`. */
  placement?: FloatingPlacement;
  /** Keep Tab and Shift+Tab inside the popover. Default `false`: focus leaving it closes it. */
  trapFocus?: boolean;
  /** Close on Escape. Default `true`. */
  closeOnEscape?: boolean;
  /** Close on a click outside the popover and its trigger. Default `true`. */
  closeOnOutsideClick?: boolean;
}

export interface PopoverContentProps {
  /** Show an arrow pointing at the trigger. */
  arrow?: boolean;
  /** Element focused when the popover opens (an element or a getter). Default: the first tabbable. */
  initialFocus?: HTMLElement | null | (() => HTMLElement | null | undefined);
}

export interface HoverCardProps extends OpenStateProps {
  /** Milliseconds of hover before opening. Default `700`. */
  openDelay?: number;
  /** Milliseconds after the pointer leaves before closing. Default `300`. */
  closeDelay?: number;
  /** Default `"bottom"`. */
  placement?: FloatingPlacement;
}

export interface HoverCardContentProps {
  /** Show an arrow pointing at the trigger. */
  arrow?: boolean;
}

export interface MenuProps extends OpenStateProps {
  /** Default `"bottom-start"`. */
  placement?: FloatingPlacement;
  /** Wrap from the last item to the first with the arrow keys. Default `true`. */
  loop?: boolean;
}

export type ContextMenuProps = OpenStateProps;

export interface ContextMenuTriggerProps {
  /** A dashed outline around the area. */
  outlined?: boolean;
}

export interface MenuItemBaseProps {
  /** Focusable (the arrow keys stop on it) but cannot be activated. */
  disabled?: boolean;
  /** The text typeahead matches. Default: the item's text. */
  textValue?: string;
}

export interface MenuItemProps extends MenuItemBaseProps {
  /** A keyboard shortcut shown at the end (decorative: wire the shortcut yourself). */
  shortcut?: string;
  /** Danger styling, for destructive actions. */
  destructive?: boolean;
  /** Indent the label to line up with checkbox and radio items. */
  inset?: boolean;
}

export interface MenuCheckboxItemProps extends MenuItemBaseProps {
  /** `v-model:checked` */
  checked?: boolean;
  defaultChecked?: boolean;
}

export interface MenuGroupProps {
  /** A visible label for the group, which also names it. */
  label?: string;
}

export interface MenuRadioGroupProps extends MenuGroupProps {
  /** `v-model` */
  modelValue?: string | null;
  defaultValue?: string | null;
}

export interface MenuRadioItemProps extends MenuItemBaseProps {
  value: string;
}

export type MenuSubTriggerProps = MenuItemBaseProps;
