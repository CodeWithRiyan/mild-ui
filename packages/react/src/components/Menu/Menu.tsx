"use client";

// packages/react/src/components/Menu/Menu.tsx
import * as React from "react";
import type { MenuCoreProps } from "../../types";
import { useTrigger } from "../../utils/trigger";
import { useOpenState } from "../../hooks/useOpenState";
import { Portal } from "../Portal";
import { MenuSurface, type MenuInitialFocus } from "./MenuSurface";

export interface MenuProps extends MenuCoreProps {
  /** The single element that opens the menu. It must forward its ref (buttons, links, ...). */
  trigger: React.ReactElement;
  /** `MenuItem`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuLabel`, `MenuSeparator`, `MenuSub`. */
  children?: React.ReactNode;
  /** Class of the menu. */
  className?: string;
}

/**
 * A dropdown menu button (WAI-ARIA menu button + menu). Click, Enter, Space or Down Arrow on
 * the trigger opens it on the first item, Up Arrow on the last. Arrow keys move, type-ahead
 * jumps, Right Arrow opens a submenu, Escape closes one level, Tab closes the menu. Choosing an
 * item closes it and returns focus to the trigger.
 */
export function Menu({
  trigger,
  children,
  className,
  label,
  placement = "bottom-start",
  offset = 4,
  size = "md",
  container,
  disabled = false,
  open: openProp,
  defaultOpen,
  onOpenChange,
}: MenuProps): React.ReactElement {
  const menuId = `${React.useId()}-menu`;
  const [open, setOpen] = useOpenState({ open: openProp, defaultOpen, onOpenChange });
  const initialFocus = React.useRef<MenuInitialFocus>("first");
  const shown = open && !disabled;
  const { node, element } = useTrigger(trigger, {
    "aria-haspopup": "menu",
    "aria-expanded": shown,
    "aria-controls": shown ? menuId : undefined,
    onClick: () => {
      if (disabled) return;
      initialFocus.current = "first";
      setOpen(!open);
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      if (disabled || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
      event.preventDefault();
      initialFocus.current = event.key === "ArrowUp" ? "last" : "first";
      setOpen(true);
    },
  });
  const getElement = React.useCallback(() => element.current, [element]);
  const close = React.useCallback(() => setOpen(false), [setOpen]);

  return (
    <>
      {node}
      {shown && (
        <Portal container={container}>
          <MenuSurface
            id={menuId}
            size={size}
            label={label}
            className={className}
            placement={placement}
            offset={offset}
            initialFocus={initialFocus.current}
            getReference={getElement}
            getTrigger={getElement}
            onClose={close}
          >
            {children}
          </MenuSurface>
        </Portal>
      )}
    </>
  );
}
Menu.displayName = "Menu";
