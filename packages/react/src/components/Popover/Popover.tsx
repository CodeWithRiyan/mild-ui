"use client";

// packages/react/src/components/Popover/Popover.tsx
//
// A non-modal dialog anchored to its trigger. Behaviour (aria-expanded / aria-controls on the
// trigger, focus moved in, optional focus trap, Escape and outside clicks on the shared overlay
// stack, focus back to the trigger, placement with flip and shift) comes from
// `@mild-ui/primitives/popover`; this file renders the parts and maps props.
import * as React from "react";
import { createPopover } from "@mild-ui/primitives/popover";
import type { FloatingPlacement, PopoverCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { assignRef } from "../../utils/refs";
import { cloneWithProps } from "../../utils/slot";
import { Portal } from "../Portal";

interface PopoverContextValue {
  open: boolean;
  /** Changes whenever the open state is asked to change, so the parts re-render and resync. */
  revision: number;
  setOpen: (open: boolean) => void;
  triggerRef: React.MutableRefObject<HTMLElement | null>;
  triggerId: string;
  contentId: string;
  placement: FloatingPlacement;
  trapFocus: boolean;
  closeOnEscape: boolean;
  closeOnOutsideClick: boolean;
}

const PopoverContext = React.createContext<PopoverContextValue | null>(null);

function usePopoverContext(part: string): PopoverContextValue {
  const context = React.useContext(PopoverContext);
  if (!context) throw new Error(`<${part}> must be rendered inside <Popover>.`);
  return context;
}

export interface PopoverProps extends PopoverCoreProps {
  /** A `PopoverTrigger`, then a `PopoverContent`. */
  children?: React.ReactNode;
}

/**
 * A panel that opens next to its trigger: a non-modal dialog (`role="dialog"`, named by the
 * trigger). Controlled through `open` + `onOpenChange`, or uncontrolled with `defaultOpen`.
 * Opening moves focus into it; Escape, a click outside or (unless `trapFocus`) focus leaving
 * it closes it, and focus returns to the trigger.
 */
export function Popover({
  open,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom",
  trapFocus = false,
  closeOnEscape = true,
  closeOnOutsideClick = true,
  children,
}: PopoverProps): React.ReactElement {
  const [isOpen, setOpen, revision] = useControllableState(open, defaultOpen, onOpenChange);
  const id = React.useId();
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const context = React.useMemo<PopoverContextValue>(
    () => ({
      open: isOpen,
      revision,
      setOpen,
      triggerRef,
      triggerId: `${id}-trigger`,
      contentId: `${id}-content`,
      placement,
      trapFocus,
      closeOnEscape,
      closeOnOutsideClick,
    }),
    [isOpen, setOpen, id, placement, trapFocus, closeOnEscape, closeOnOutsideClick, revision],
  );
  return <PopoverContext.Provider value={context}>{children}</PopoverContext.Provider>;
}
Popover.displayName = "Popover";

export interface PopoverTriggerProps {
  /** The single element that opens the popover (a `Button`, a `button`): it must forward its ref. */
  children: React.ReactElement;
}

/** Makes its child the popover's trigger: `aria-haspopup`, `aria-expanded`, `aria-controls`. */
export function PopoverTrigger({ children }: PopoverTriggerProps): React.ReactElement {
  const context = usePopoverContext("PopoverTrigger");
  return cloneWithProps(
    children,
    {
      id: context.triggerId,
      "aria-haspopup": "dialog",
      "aria-expanded": context.open,
      "aria-controls": context.contentId,
    },
    context.triggerRef,
  );
}
PopoverTrigger.displayName = "PopoverTrigger";

export interface PopoverContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Show an arrow pointing at the trigger. */
  arrow?: boolean;
  /** Element focused when the popover opens. Default: its first tabbable element. */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}

/**
 * The panel, rendered in a `Portal` (so nothing on the server) and kept mounted while closed
 * (`hidden`), so the trigger's `aria-controls` always points at it in the browser. Named by the
 * trigger unless it has an `aria-label` or `aria-labelledby` of its own.
 */
export const PopoverContent = React.forwardRef<HTMLDivElement, PopoverContentProps>(
  ({ arrow = false, initialFocusRef, className, children, ...rest }, ref) => {
    const context = usePopoverContext("PopoverContent");
    const arrowRef = React.useRef<HTMLSpanElement>(null);

    const machine = useMachine(
      (content: HTMLDivElement, options) =>
        createPopover({
          trigger: context.triggerRef.current ?? content,
          content,
          arrow: arrowRef.current,
          ...options,
        }),
      {
        onOpenChange: context.setOpen,
        placement: context.placement,
        trapFocus: context.trapFocus,
        closeOnEscape: context.closeOnEscape,
        closeOnOutsideClick: context.closeOnOutsideClick,
        initialFocus: () => initialFocusRef?.current ?? null,
      },
      undefined,
      [arrow, context.trapFocus, context.closeOnEscape, context.closeOnOutsideClick],
    );

    // After every render: the primitive follows the open state and, once the panel is
    // visible, places it and moves focus in.
    useIsomorphicLayoutEffect(() => {
      const instance = machine.instance.current;
      if (!instance) return;
      instance.setOpen(context.open);
      instance.setPlacement(context.placement);
      instance.update();
    });

    const composedRef = React.useCallback(
      (element: HTMLDivElement | null) => {
        machine.ref(element);
        assignRef(ref, element);
      },
      [machine, ref],
    );

    const named = rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined;
    return (
      <Portal>
        <div
          ref={composedRef}
          role="dialog"
          tabIndex={-1}
          aria-labelledby={named ? undefined : context.triggerId}
          hidden={!context.open}
          data-state={context.open ? "open" : "closed"}
          className={cn("mild-popover", className)}
          {...rest}
          // After the props: the trigger's aria-controls names this id.
          id={context.contentId}
        >
          {arrow && <span ref={arrowRef} className="mild-popover__arrow" aria-hidden="true" />}
          {children}
        </div>
      </Portal>
    );
  },
);
PopoverContent.displayName = "PopoverContent";

export interface PopoverCloseProps {
  /** The single element that closes the popover (a `Button`). */
  children: React.ReactElement;
}

/** Makes its child close the popover when clicked. */
export function PopoverClose({ children }: PopoverCloseProps): React.ReactElement {
  const context = usePopoverContext("PopoverClose");
  return cloneWithProps(children, { onClick: () => context.setOpen(false) }, null);
}
PopoverClose.displayName = "PopoverClose";
