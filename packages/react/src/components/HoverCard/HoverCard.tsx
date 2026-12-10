"use client";

// packages/react/src/components/HoverCard/HoverCard.tsx
//
// A preview card for a link, shown while the pointer rests on it (after 700 ms) or while it has
// keyboard focus, and hidden 300 ms after the pointer leaves. Behaviour (timing, Escape and
// outside clicks on the shared overlay stack, placement) comes from
// `@mild-ui/primitives/hover-card`; this file renders the parts and maps props.
//
// A hover card is supplementary by design: touch and screen reader users may never see it, so
// it adds no ARIA relation to its trigger and must never hold the only copy of anything
// important. The trigger's destination (the profile, the page) has the full content.
import * as React from "react";
import { createHoverCard } from "@mild-ui/primitives/hover-card";
import type { FloatingPlacement, HoverCardCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { assignRef } from "../../utils/refs";
import { cloneWithProps } from "../../utils/slot";
import { Portal } from "../Portal";

interface HoverCardContextValue {
  open: boolean;
  /** Changes whenever the open state is asked to change, so the parts re-render and resync. */
  revision: number;
  setOpen: (open: boolean) => void;
  triggerRef: React.MutableRefObject<HTMLElement | null>;
  openDelay: number;
  closeDelay: number;
  placement: FloatingPlacement;
}

const HoverCardContext = React.createContext<HoverCardContextValue | null>(null);

function useHoverCardContext(part: string): HoverCardContextValue {
  const context = React.useContext(HoverCardContext);
  if (!context) throw new Error(`<${part}> must be rendered inside <HoverCard>.`);
  return context;
}

export interface HoverCardProps extends HoverCardCoreProps {
  /** A `HoverCardTrigger`, then a `HoverCardContent`. */
  children?: React.ReactNode;
}

/**
 * A preview of what a link leads to, next to the link. Opens after `openDelay` (700 ms) of
 * hover or at once on keyboard focus; closes `closeDelay` (300 ms) after the pointer leaves the
 * link and the card, on blur, on Escape or on a click outside.
 */
export function HoverCard({
  open,
  defaultOpen = false,
  onOpenChange,
  openDelay = 700,
  closeDelay = 300,
  placement = "bottom",
  children,
}: HoverCardProps): React.ReactElement {
  const [isOpen, setOpen, revision] = useControllableState(open, defaultOpen, onOpenChange);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const context = React.useMemo<HoverCardContextValue>(
    () => ({ open: isOpen, revision, setOpen, triggerRef, openDelay, closeDelay, placement }),
    [isOpen, setOpen, openDelay, closeDelay, placement, revision],
  );
  return <HoverCardContext.Provider value={context}>{children}</HoverCardContext.Provider>;
}
HoverCard.displayName = "HoverCard";

export interface HoverCardTriggerProps {
  /** The single element the card previews, usually a link: it must forward its ref. */
  children: React.ReactElement;
}

/** Makes its child the card's trigger. It adds no attributes: the card is supplementary. */
export function HoverCardTrigger({ children }: HoverCardTriggerProps): React.ReactElement {
  const context = useHoverCardContext("HoverCardTrigger");
  return cloneWithProps(children, {}, context.triggerRef);
}
HoverCardTrigger.displayName = "HoverCardTrigger";

export interface HoverCardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Show an arrow pointing at the trigger. */
  arrow?: boolean;
}

/** The card, rendered in a `Portal` and kept mounted while closed (`hidden`). */
export const HoverCardContent = React.forwardRef<HTMLDivElement, HoverCardContentProps>(
  ({ arrow = false, className, children, ...rest }, ref) => {
    const context = useHoverCardContext("HoverCardContent");
    const arrowRef = React.useRef<HTMLSpanElement>(null);

    const machine = useMachine(
      (content: HTMLDivElement, options) =>
        createHoverCard({
          trigger: context.triggerRef.current ?? content,
          content,
          arrow: arrowRef.current,
          ...options,
        }),
      {
        onOpenChange: context.setOpen,
        openDelay: context.openDelay,
        closeDelay: context.closeDelay,
        placement: context.placement,
      },
      undefined,
      [arrow, context.openDelay, context.closeDelay],
    );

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

    return (
      <Portal>
        <div
          ref={composedRef}
          hidden={!context.open}
          data-state={context.open ? "open" : "closed"}
          className={cn("mild-hover-card", className)}
          {...rest}
        >
          {arrow && <span ref={arrowRef} className="mild-hover-card__arrow" aria-hidden="true" />}
          {children}
        </div>
      </Portal>
    );
  },
);
HoverCardContent.displayName = "HoverCardContent";
