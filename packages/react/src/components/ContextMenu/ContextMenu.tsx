"use client";

// packages/react/src/components/ContextMenu/ContextMenu.tsx
//
// A menu opened at the pointer by a right click on an area (or by the menu key / Shift+F10 on an
// element in it). It is a Menu: the same content, items, submenus and keyboard, from
// `@mild-ui/primitives/menu` in its context-menu mode (`contextTarget`, `openAt`).
import * as React from "react";
import type { ContextMenuCoreProps } from "../../types";
import { cn } from "../../utils";
import { assignRef } from "../../utils/refs";
import { MenuContent, MenuContext, useMenuRoot, type MenuContentProps } from "../Menu/Menu";

export interface ContextMenuProps extends ContextMenuCoreProps {
  /** A `ContextMenuTrigger` (the area), then a `ContextMenuContent` with Menu items. */
  children?: React.ReactNode;
}

/**
 * A context menu. Usually uncontrolled: it opens where the user right-clicks in its trigger
 * area and closes like any menu; `onOpenChange` reports both. Fill `ContextMenuContent` with
 * the Menu items (`MenuItem`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuSub`, ...).
 */
export function ContextMenu({ children, ...props }: ContextMenuProps): React.ReactElement {
  const context = useMenuRoot("context", props);
  return <MenuContext.Provider value={context}>{children}</MenuContext.Provider>;
}
ContextMenu.displayName = "ContextMenu";

export interface ContextMenuTriggerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** A dashed outline around the area. */
  outlined?: boolean;
}

/** The area whose right click (or menu key) opens the menu. */
export const ContextMenuTrigger = React.forwardRef<HTMLDivElement, ContextMenuTriggerProps>(
  ({ outlined = false, className, ...rest }, ref) => {
    const context = React.useContext(MenuContext);
    if (!context || context.kind !== "context") {
      throw new Error("<ContextMenuTrigger> must be rendered inside <ContextMenu>.");
    }
    const composedRef = React.useCallback(
      (element: HTMLDivElement | null) => {
        context.areaRef.current = element;
        assignRef(ref, element);
      },
      [context.areaRef, ref],
    );
    return (
      <div
        ref={composedRef}
        className={cn(
          "mild-context-menu-trigger",
          outlined && "mild-context-menu-trigger--outlined",
          className,
        )}
        {...rest}
      />
    );
  },
);
ContextMenuTrigger.displayName = "ContextMenuTrigger";

export type ContextMenuContentProps = MenuContentProps;

/** The menu (`MenuContent` with the context-menu surface). Give it an `aria-label`. */
export const ContextMenuContent = React.forwardRef<HTMLDivElement, ContextMenuContentProps>(
  (props, ref) => <MenuContent ref={ref} {...props} />,
);
ContextMenuContent.displayName = "ContextMenuContent";
