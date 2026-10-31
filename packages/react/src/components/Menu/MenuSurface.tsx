"use client";

// packages/react/src/components/Menu/MenuSurface.tsx
//
// The floating `role="menu"` shared by Menu and ContextMenu. Keys, typeahead and submenus come
// from `@mild-ui/primitives/menu`; placement and outside presses from the positioner and the
// overlay stack. Escape is left to the menu so it can close a submenu before the whole menu.
import * as React from "react";
import { createMenu, type MenuCloseReason } from "@mild-ui/primitives/menu";
import type { FloatingPlacement } from "../../types";
import { cn } from "../../utils";
import { createFloatingLayer, positionSubmenu } from "../../utils/floating-layer";
import { useMachine } from "../../hooks/useMachine";

export type MenuInitialFocus = "first" | "last" | "menu";

export interface MenuSurfaceProps {
  id?: string;
  size: "sm" | "md" | "lg";
  label?: string;
  className?: string;
  placement: FloatingPlacement;
  offset: number;
  initialFocus: MenuInitialFocus;
  /** The element the menu is anchored to. */
  getReference: () => HTMLElement | null;
  /** The element focus returns to. */
  getTrigger: () => HTMLElement | null;
  onClose: (reason: MenuCloseReason | "outside") => void;
  children?: React.ReactNode;
}

export function MenuSurface({
  id,
  size,
  label,
  className,
  placement,
  offset,
  initialFocus,
  getReference,
  getTrigger,
  onClose,
  children,
}: MenuSurfaceProps): React.ReactElement {
  const machine = useMachine(
    (element: HTMLDivElement, options) => {
      const layer = createFloatingLayer(element, {
        getReference: options.getReference,
        placement: options.placement,
        offset: options.offset,
        closeOnEscape: false,
        closeOnOutsidePress: true,
        closeOnFocusOutside: false,
        onDismiss: () => options.onClose("outside"),
      });
      const menu = createMenu({
        menu: element,
        trigger: options.getTrigger(),
        initialFocus: options.initialFocus,
        onClose: options.onClose,
        positionSub: positionSubmenu,
      });
      return {
        destroy() {
          menu.destroy();
          layer.destroy();
        },
      };
    },
    { getReference, getTrigger, onClose, placement, offset, initialFocus },
    undefined,
    [placement, offset],
  );

  return (
    <div
      ref={machine.ref}
      id={id}
      aria-label={label}
      data-state="open"
      className={cn("mild-menu", `mild-menu--${size}`, className)}
    >
      {children}
    </div>
  );
}
