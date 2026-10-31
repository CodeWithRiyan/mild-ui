"use client";

// packages/react/src/components/ContextMenu/ContextMenu.tsx
import * as React from "react";
import type { ContextMenuCoreProps } from "../../types";
import { useTrigger } from "../../utils/trigger";
import { useOpenState } from "../../hooks/useOpenState";
import { Portal } from "../Portal";
import { MenuSurface } from "../Menu/MenuSurface";

export interface ContextMenuProps extends ContextMenuCoreProps {
  /** The region that opens the menu. It must forward its ref and is made focusable. */
  trigger: React.ReactElement;
  /** Menu parts: `MenuItem`, `MenuCheckboxItem`, `MenuSub`, ... */
  children?: React.ReactNode;
  /** Class of the menu. */
  className?: string;
}

interface Point {
  x: number;
  y: number;
}

const OPENING_KEYS = new Set(["ContextMenu"]);

function isOpeningKey(event: React.KeyboardEvent): boolean {
  return OPENING_KEYS.has(event.key) || (event.key === "F10" && event.shiftKey);
}

/**
 * A menu at the pointer. Right-click opens it where the pointer is; the keyboard opens it at the
 * region with Shift+F10 or the Menu key. The menu behaves like `Menu`: arrows, type-ahead,
 * submenus, Escape, and focus returns to the region when it closes.
 */
export function ContextMenu({
  trigger,
  children,
  className,
  label,
  size = "md",
  container,
  disabled = false,
  open: openProp,
  defaultOpen,
  onOpenChange,
}: ContextMenuProps): React.ReactElement {
  const [open, setOpen] = useOpenState({ open: openProp, defaultOpen, onOpenChange });
  const [point, setPoint] = React.useState<Point>({ x: 0, y: 0 });
  const anchor = React.useRef<HTMLSpanElement | null>(null);
  const shown = open && !disabled;
  const { node, element } = useTrigger(trigger, {
    tabIndex: (trigger.props as { tabIndex?: number }).tabIndex ?? 0,
    onContextMenu: (event: React.MouseEvent) => {
      if (disabled) return;
      event.preventDefault();
      setPoint({ x: event.clientX, y: event.clientY });
      setOpen(true);
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      if (disabled || !isOpeningKey(event)) return;
      event.preventDefault();
      const rect = event.currentTarget.getBoundingClientRect();
      setPoint({ x: rect.left, y: rect.bottom });
      setOpen(true);
    },
  });
  const getAnchor = React.useCallback(() => anchor.current, []);
  const getTrigger = React.useCallback(() => element.current, [element]);
  const close = React.useCallback(() => setOpen(false), [setOpen]);

  return (
    <>
      {node}
      {shown && (
        <Portal container={container}>
          {/* A new point remounts the menu so it is placed afresh. */}
          <React.Fragment key={`${point.x}:${point.y}`}>
            <span
              ref={anchor}
              aria-hidden="true"
              className="mild-context-menu__anchor"
              style={{ left: point.x, top: point.y }}
            />
            <MenuSurface
              size={size}
              label={label}
              className={className}
              placement="bottom-start"
              offset={0}
              initialFocus="first"
              getReference={getAnchor}
              getTrigger={getTrigger}
              onClose={close}
            >
              {children}
            </MenuSurface>
          </React.Fragment>
        </Portal>
      )}
    </>
  );
}
ContextMenu.displayName = "ContextMenu";
