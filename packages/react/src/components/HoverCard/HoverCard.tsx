"use client";

// packages/react/src/components/HoverCard/HoverCard.tsx
//
// Rich preview shown while the pointer rests on, or keyboard focus is on, a trigger. Timing
// comes from `createHoverIntent` in `@mild-ui/primitives/popover`; placement and Escape from the
// positioner and the overlay stack.
import * as React from "react";
import { createHoverIntent } from "@mild-ui/primitives/popover";
import type { HoverCardCoreProps } from "../../types";
import { cn } from "../../utils";
import { createFloatingLayer } from "../../utils/floating-layer";
import { useTrigger } from "../../utils/trigger";
import { useMachine } from "../../hooks/useMachine";
import { useOpenState } from "../../hooks/useOpenState";
import { Portal } from "../Portal";

export interface HoverCardProps extends HoverCardCoreProps {
  /** The single element that opens the card. It must forward its ref (buttons, links, ...). */
  trigger: React.ReactElement;
  /** Content of the card. */
  children?: React.ReactNode;
  /** Class of the card. */
  className?: string;
}

interface CardProps {
  id: string;
  size: NonNullable<HoverCardCoreProps["size"]>;
  label?: string;
  className?: string;
  placement: NonNullable<HoverCardCoreProps["placement"]>;
  offset: number;
  getTrigger: () => HTMLElement | null;
  onClose: () => void;
  onContent: (element: HTMLElement | null) => void;
  children?: React.ReactNode;
}

function HoverCardPanel({
  id,
  size,
  label,
  className,
  placement,
  offset,
  getTrigger,
  onClose,
  onContent,
  children,
}: CardProps): React.ReactElement {
  const machine = useMachine(
    (element: HTMLDivElement, options) =>
      createFloatingLayer(element, {
        getReference: options.getTrigger,
        placement: options.placement,
        offset: options.offset,
        closeOnEscape: true,
        closeOnOutsidePress: true,
        closeOnFocusOutside: false,
        onDismiss: options.onClose,
      }),
    { getTrigger, onClose, placement, offset },
    undefined,
    [placement, offset],
  );
  const ref = React.useCallback(
    (element: HTMLDivElement | null) => {
      machine.ref(element);
      onContent(element);
    },
    [machine, onContent],
  );

  return (
    <div
      ref={ref}
      id={id}
      aria-label={label}
      data-state="open"
      className={cn("mild-hover-card", `mild-hover-card--${size}`, className)}
    >
      {children}
    </div>
  );
}

/**
 * Previews content for a trigger without a click. Opens after `openDelay` of hover and at once on
 * keyboard focus; stays open while the pointer is on the trigger or the card, and closes after
 * `closeDelay`, on Escape or on a press outside. The trigger is described by the card
 * (`aria-describedby`) while it shows.
 */
export function HoverCard({
  trigger,
  children,
  className,
  placement = "bottom",
  offset = 8,
  size = "md",
  openDelay = 700,
  closeDelay = 300,
  container,
  disabled = false,
  label,
  open: openProp,
  defaultOpen,
  onOpenChange,
}: HoverCardProps): React.ReactElement {
  const cardId = `${React.useId()}-hover-card`;
  const [open, setOpen] = useOpenState({ open: openProp, defaultOpen, onOpenChange });
  const shown = open && !disabled;
  const intent = useMachine(
    (element: HTMLElement, options) => createHoverIntent({ trigger: element, ...options }),
    { openDelay, closeDelay, onOpenChange: setOpen },
    (instance) => instance.setOpen(open),
    [openDelay, closeDelay],
  );
  const { node, element } = useTrigger(
    trigger,
    { "aria-describedby": shown ? cardId : undefined },
    intent.ref,
  );
  const getTrigger = React.useCallback(() => element.current, [element]);
  const close = React.useCallback(() => setOpen(false), [setOpen]);
  const setContent = React.useCallback(
    (content: HTMLElement | null) => intent.instance.current?.setContent(content),
    [intent],
  );

  if (disabled) return trigger;
  return (
    <>
      {node}
      {shown && (
        <Portal container={container}>
          <HoverCardPanel
            id={cardId}
            size={size}
            label={label}
            className={className}
            placement={placement}
            offset={offset}
            getTrigger={getTrigger}
            onClose={close}
            onContent={setContent}
          >
            {children}
          </HoverCardPanel>
        </Portal>
      )}
    </>
  );
}
HoverCard.displayName = "HoverCard";
