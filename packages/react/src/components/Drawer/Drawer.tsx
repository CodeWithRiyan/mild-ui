"use client";

// packages/react/src/components/Drawer/Drawer.tsx
//
// A modal dialog attached to one edge of the viewport. Focus trap, Escape, scroll lock and focus
// return all come from the Dialog it is built on (`@mild-ui/primitives/dialog`); the Drawer adds
// the side and the slide-in geometry.
import * as React from "react";
import type { DrawerCoreProps, DrawerSide, DrawerSize } from "../../types";
import { cn } from "../../utils";
import {
  Dialog,
  DialogBody,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  type DialogContentProps,
} from "../Dialog";

interface DrawerContextValue {
  side: DrawerSide;
  size: DrawerSize;
}

const DrawerContext = React.createContext<DrawerContextValue>({ side: "right", size: "md" });

export interface DrawerProps extends DrawerCoreProps {
  children?: React.ReactNode;
  /** Class of the overlay. */
  className?: string;
}

/**
 * Drawer root. Controlled through `open` + `onOpenChange`. It slides in from `side`
 * (`"right"` by default) over an overlay; everything else behaves like `Dialog`.
 */
function DrawerRoot({
  side = "right",
  size = "md",
  className,
  ...rest
}: DrawerProps): React.ReactElement | null {
  const context = React.useMemo(() => ({ side, size }), [side, size]);
  return (
    <DrawerContext.Provider value={context}>
      <Dialog
        {...rest}
        // The drawer's own size is its width or height; the dialog's max-width must not cap it.
        size="full"
        className={cn("mild-drawer-overlay", `mild-drawer-overlay--${side}`, className)}
      />
    </DrawerContext.Provider>
  );
}
DrawerRoot.displayName = "Drawer";

export type DrawerContentProps = DialogContentProps;

/** The drawer panel: a `role="dialog"` named by `DrawerTitle`. */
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

export const DrawerHeader = DialogHeader;
export const DrawerTitle = DialogTitle;
export const DrawerDescription = DialogDescription;
export const DrawerBody = DialogBody;
export const DrawerFooter = DialogFooter;
export const DrawerCloseButton = DialogCloseButton;

/**
 * Drawer root with its parts as properties: `Drawer.Content`, `Drawer.Header`, `Drawer.Title`,
 * `Drawer.Description`, `Drawer.Body`, `Drawer.Footer` and `Drawer.CloseButton`. The flat names
 * (`DrawerContent`, ...) stay exported and are the same components.
 */
export const Drawer = /* @__PURE__ */ Object.assign(DrawerRoot, {
  Content: DrawerContent,
  Header: DrawerHeader,
  Title: DrawerTitle,
  Description: DrawerDescription,
  Body: DrawerBody,
  Footer: DrawerFooter,
  CloseButton: DrawerCloseButton,
});
