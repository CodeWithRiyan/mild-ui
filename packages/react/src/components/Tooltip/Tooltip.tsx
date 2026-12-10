"use client";

// packages/react/src/components/Tooltip/Tooltip.tsx
//
// Behaviour (hover/focus timing, Escape, outside clicks) comes from
// `@mild-ui/primitives/tooltip`: an open tooltip is an overlay on the shared stack, so inside a
// dialog Escape hides the tooltip first. The primitive also places the bubble with the
// positioner (flip and shift inside the viewport) once it is rendered visible.
import * as React from "react";
import { createTooltip } from "@mild-ui/primitives/tooltip";
import type { TooltipCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { getElementRef, assignRef } from "../../utils/refs";

export interface TooltipProps extends TooltipCoreProps {
  /** The single element the tooltip describes. It must forward its ref (buttons, links, ...). */
  children: React.ReactElement;
  /** Class of the tooltip bubble. */
  className?: string;
  /** Id of the tooltip element. */
  id?: string;
}

/**
 * Describes its child with a small bubble (`role="tooltip"`, linked through
 * `aria-describedby`). Shows on hover after a delay and on keyboard focus at once; hides on
 * leave, blur, Escape or a click outside. The bubble stays in the DOM so the description is
 * always available. It opens on `placement`'s side, or the opposite one when that has no room.
 */
export function Tooltip({
  label,
  placement = "top",
  openDelay = 300,
  closeDelay = 100,
  disabled = false,
  multiline = false,
  children,
  className,
  id,
}: TooltipProps): React.ReactElement {
  const generatedId = React.useId();
  const tooltipId = id ?? `${generatedId}-tooltip`;
  const [open, setOpen] = React.useState(false);
  // The primitive's state as last reported: `sync` also runs right after `onOpenChange`, before
  // React re-renders with the new state, and must not push the stale one back.
  const openRef = React.useRef(false);
  const handleOpenChange = React.useCallback((next: boolean) => {
    openRef.current = next;
    setOpen(next);
  }, []);
  const triggerRef = React.useRef<HTMLElement | null>(null);

  // The machine is bound to the bubble (rendered after the child, so the trigger ref is set).
  // Sync runs after every render, once the bubble's `hidden` matches `open`: that is when it
  // can be measured and placed.
  const machine = useMachine(
    (tooltip: HTMLElement, options) =>
      createTooltip({ trigger: triggerRef.current ?? tooltip, tooltip, ...options }),
    { openDelay, closeDelay, placement, onOpenChange: handleOpenChange },
    (instance, options) => {
      if (instance.isOpen() !== openRef.current) instance.setOpen(openRef.current);
      instance.setPlacement(options.placement);
      instance.update();
    },
    [openDelay, closeDelay],
  );

  const child = React.Children.only(children);
  const childRef = getElementRef(child);
  const composedChildRef = React.useCallback(
    (element: HTMLElement | null) => {
      triggerRef.current = element;
      assignRef(childRef, element);
    },
    [childRef],
  );

  if (disabled) return child;

  return (
    <span className="mild-tooltip-anchor">
      {React.cloneElement(child, { ref: composedChildRef } as React.Attributes)}
      <span
        ref={machine.ref}
        id={tooltipId}
        role="tooltip"
        hidden={!open}
        data-state={open ? "open" : "closed"}
        data-placement={placement}
        className={cn(
          "mild-tooltip",
          `mild-tooltip--${placement}`,
          multiline && "mild-tooltip--multiline",
          className,
        )}
      >
        {label}
      </span>
    </span>
  );
}
Tooltip.displayName = "Tooltip";
