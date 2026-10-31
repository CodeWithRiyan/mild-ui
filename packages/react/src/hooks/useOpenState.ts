import * as React from "react";
import type { OpenStateProps } from "../types";

/** Controlled (`open`) or uncontrolled (`defaultOpen`) open state; `setOpen` also notifies. */
export function useOpenState({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
}: OpenStateProps): [boolean, (next: boolean) => void] {
  const [internal, setInternal] = React.useState(defaultOpen);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : internal;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setInternal(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );
  return [open, setOpen];
}
