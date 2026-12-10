"use client";

// packages/react/src/components/Drawer/Drawer.tsx
//
// A modal dialog that slides in from a side of the screen. It is a Dialog (focus trap, Escape,
// the overlay click, focus back to the trigger, scroll lock, all from
// `@mild-ui/primitives/dialog` on the shared overlay stack): compose it with the Dialog parts
// (DialogHeader, DialogTitle, DialogBody, DialogFooter, DialogCloseButton).
import * as React from "react";
import type { DrawerCoreProps, DrawerSide, DrawerSize } from "../../types";
import { cn } from "../../utils";
import { Dialog, DialogContent, type DialogContentProps } from "../Dialog";

const DrawerContext = React.createContext<{ side: DrawerSide; size: DrawerSize }>({
  side: "right",
  size: "md",
});

export interface DrawerProps extends DrawerCoreProps {
  /** A `DrawerContent`. */
  children?: React.ReactNode;
  /** Class of the overlay. */
  className?: string;
}

/**
 * A panel on the `side` of the screen (right by default), over an overlay: a modal
 * `role="dialog"` named by its `DialogTitle`. Controlled through `open` + `onOpenChange`.
 * Escape, the overlay and a `DialogCloseButton` close it; drawers and dialogs stack, the top one
 * closing first.
 */
export function Drawer({
  side = "right",
  size = "md",
  className,
  children,
  ...rest
}: DrawerProps): React.ReactElement | null {
  const context = React.useMemo(() => ({ side, size }), [side, size]);
  return (
    <DrawerContext.Provider value={context}>
      <Dialog
        {...rest}
        size={size}
        className={cn("mild-drawer-overlay", `mild-drawer-overlay--${side}`, className)}
      >
        {children}
      </Dialog>
    </DrawerContext.Provider>
  );
}
Drawer.displayName = "Drawer";

export type DrawerContentProps = DialogContentProps;

/** The panel of a `Drawer`. */
export const DrawerContent = React.forwardRef<HTMLDivElement, DrawerContentProps>(
  ({ className, ...rest }, ref) => {
    const { side, size } = React.useContext(DrawerContext);
    return (
      <DialogContent
        ref={ref}
        className={cn("mild-drawer", `mild-drawer--${side}`, `mild-drawer--${size}`, className)}
        {...rest}
      />
    );
  },
);
DrawerContent.displayName = "DrawerContent";
