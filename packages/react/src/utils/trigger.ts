import * as React from "react";

/** The ref a consumer put on the child element (a prop in React 19, `element.ref` before). */
export function getElementRef(
  element: React.ReactElement,
  version: string = React.version,
): React.Ref<unknown> | null {
  const isReact19 = Number(version.split(".")[0]) >= 19;
  if (isReact19) return (element.props as { ref?: React.Ref<unknown> }).ref ?? null;
  return (element as { ref?: React.Ref<unknown> }).ref ?? null;
}

export function assignRef<T>(ref: React.Ref<T> | null | undefined, value: T | null): void {
  if (typeof ref === "function") ref(value);
  else if (ref) (ref as { current: T | null }).current = value;
}

type TriggerProps = Record<string, unknown>;

export interface TriggerResult {
  /** The cloned trigger, to render. */
  node: React.ReactElement;
  /** The live trigger element, `null` before mount. */
  element: React.MutableRefObject<HTMLElement | null>;
}

/**
 * Clones the single trigger element with extra props and a ref that keeps the consumer's own
 * ref working. Handlers in `extra` run after the child's own handler of the same name, and are
 * skipped when that handler called `preventDefault`. `attach` also receives the element.
 */
export function useTrigger(
  child: React.ReactElement,
  extra: TriggerProps,
  attach?: (node: HTMLElement | null) => void,
): TriggerResult {
  const element = React.useRef<HTMLElement | null>(null);
  const childRef = getElementRef(child);
  const ref = React.useCallback(
    (node: HTMLElement | null) => {
      element.current = node;
      attach?.(node);
      assignRef(childRef, node);
    },
    [childRef, attach],
  );
  const own = child.props as TriggerProps;
  const merged: TriggerProps = { ...extra, ref };
  for (const [name, handler] of Object.entries(extra)) {
    const ownHandler = own[name];
    if (typeof handler !== "function" || typeof ownHandler !== "function") continue;
    merged[name] = (event: React.SyntheticEvent) => {
      ownHandler(event);
      if (!event.defaultPrevented) handler(event);
    };
  }
  return { node: React.cloneElement(child, merged as React.Attributes), element };
}
