"use client";

// packages/react/src/components/Popover/Popover.tsx
//
// A non-modal dialog anchored to its trigger. Focus handling comes from
// `@mild-ui/primitives/popover`, placement from `/positioner`, and Escape / outside presses from
// the overlay stack in `/portal`; this file renders the panel through a portal and maps props.
import * as React from "react";
import { createPopover } from "@mild-ui/primitives/popover";
import type { PopoverCoreProps } from "../../types";
import { cn } from "../../utils";
import { createFloatingLayer } from "../../utils/floating-layer";
import { useTrigger } from "../../utils/trigger";
import { useMachine } from "../../hooks/useMachine";
import { useOpenState } from "../../hooks/useOpenState";
import { Portal } from "../Portal";

export interface PopoverProps extends PopoverCoreProps {
  /** The single element that toggles the popover. It must forward its ref (buttons, links, ...). */
  trigger: React.ReactElement;
  /** Content of the panel. */
  children?: React.ReactNode;
  /** Class of the panel. */
  className?: string;
}

interface PanelProps extends Required<
  Pick<PopoverCoreProps, "placement" | "offset" | "closeOnEscape" | "closeOnOutsidePress">
> {
  id: string;
  size: NonNullable<PopoverCoreProps["size"]>;
  label?: string;
  className?: string;
  getTrigger: () => HTMLElement | null;
  onClose: () => void;
  children?: React.ReactNode;
}

function PopoverPanel({
  id,
  size,
  label,
  className,
  placement,
  offset,
  closeOnEscape,
  closeOnOutsidePress,
  getTrigger,
  onClose,
  children,
}: PanelProps): React.ReactElement {
  const machine = useMachine(
    (element: HTMLDivElement, options) => {
      const trigger = options.getTrigger();
      const layer = createFloatingLayer(element, {
        getReference: options.getTrigger,
        placement: options.placement,
        offset: options.offset,
        closeOnEscape: options.closeOnEscape,
        closeOnOutsidePress: options.closeOnOutsidePress,
        closeOnFocusOutside: false,
        onDismiss: options.onClose,
      });
      const popover = trigger
        ? createPopover({ trigger, content: element, onOpenChange: options.onClose })
        : null;
      return {
        destroy() {
          popover?.destroy();
          layer.destroy();
        },
      };
    },
    { getTrigger, onClose, placement, offset, closeOnEscape, closeOnOutsidePress },
    undefined,
    [placement, offset, closeOnEscape, closeOnOutsidePress],
  );

  return (
    <div
      ref={machine.ref}
      id={id}
      aria-label={label}
      data-state="open"
      className={cn("mild-popover", `mild-popover--${size}`, className)}
    >
      {children}
    </div>
  );
}

/**
 * Anchors a panel to a trigger. The trigger toggles it; Escape, a press outside, or tabbing out
 * closes it and returns focus to the trigger. The panel flips to the opposite side and shifts
 * along the edge so it stays in view. Controlled through `open` + `onOpenChange`, or
 * uncontrolled with `defaultOpen`.
 */
export function Popover({
  trigger,
  children,
  className,
  placement = "bottom",
  offset = 8,
  size = "md",
  closeOnEscape = true,
  closeOnOutsidePress = true,
  container,
  disabled = false,
  label,
  open: openProp,
  defaultOpen,
  onOpenChange,
}: PopoverProps): React.ReactElement {
  const panelId = `${React.useId()}-popover`;
  const [open, setOpen] = useOpenState({ open: openProp, defaultOpen, onOpenChange });
  const shown = open && !disabled;
  const { node, element } = useTrigger(trigger, {
    "aria-haspopup": "dialog",
    "aria-expanded": shown,
    "aria-controls": shown ? panelId : undefined,
    onClick: () => {
      if (!disabled) setOpen(!open);
    },
  });
  const getTrigger = React.useCallback(() => element.current, [element]);
  const close = React.useCallback(() => setOpen(false), [setOpen]);

  return (
    <>
      {node}
      {shown && (
        <Portal container={container}>
          <PopoverPanel
            id={panelId}
            size={size}
            label={label}
            className={className}
            placement={placement}
            offset={offset}
            closeOnEscape={closeOnEscape}
            closeOnOutsidePress={closeOnOutsidePress}
            getTrigger={getTrigger}
            onClose={close}
          >
            {children}
          </PopoverPanel>
        </Portal>
      )}
    </>
  );
}
Popover.displayName = "Popover";
