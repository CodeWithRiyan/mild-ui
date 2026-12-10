// packages/react/src/utils/slot.ts
// Internal (not exported from the package): the "trigger" parts (PopoverTrigger, MenuTrigger,
// HoverCardTrigger, ...) render no element of their own; they add props and a ref to their
// single child, which must be an element that forwards its ref (a button, a link, Button).
import * as React from "react";
import { cn } from "./cn";
import { assignRef, getElementRef } from "./refs";

type AnyProps = Record<string, unknown>;

/**
 * Clones the only child with `props` merged in: the child's own props win for plain values
 * (an explicit `id`, `aria-label`), handlers run both (the child's first), classes are joined,
 * and `ref` is set next to the child's own ref.
 */
export function cloneWithProps(
  children: React.ReactNode,
  props: AnyProps,
  ref: React.Ref<HTMLElement>,
): React.ReactElement {
  const child = React.Children.only(children) as React.ReactElement<AnyProps>;
  const own = child.props;
  const merged: AnyProps = { ...props, ...own };
  for (const [key, value] of Object.entries(props)) {
    const mine = own[key];
    if (/^on[A-Z]/.test(key) && typeof value === "function" && typeof mine === "function") {
      merged[key] = (...args: unknown[]) => {
        (mine as (...a: unknown[]) => void)(...args);
        (value as (...a: unknown[]) => void)(...args);
      };
    }
  }
  if (props.className || own.className) {
    merged.className = cn(props.className as string, own.className as string);
  }
  const childRef = getElementRef(child);
  merged.ref = (element: HTMLElement | null) => {
    assignRef(ref, element);
    assignRef(childRef as React.Ref<HTMLElement>, element);
  };
  return React.cloneElement(child, merged as Partial<AnyProps> & React.Attributes);
}
