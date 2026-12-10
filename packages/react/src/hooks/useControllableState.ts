// packages/react/src/hooks/useControllableState.ts
// Internal (not exported from the package): state that a parent may control.
import * as React from "react";

/**
 * `[value, setValue]` for a prop pair like `open` / `defaultOpen` + `onOpenChange`. Without the
 * controlled prop, the hook keeps the state. With it, the prop wins and `setValue` only asks,
 * through `onChange`; it also re-renders, so a component whose parent ignores the request syncs
 * its primitive back to the prop in its next layout effect. The third value changes on every
 * request: put it in the dependencies of a context value so that the parts re-render too.
 */
export function useControllableState<T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void,
): [T, (value: T) => void, number] {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const [revision, rerender] = React.useReducer((count: number) => count + 1, 0);
  const isControlled = controlled !== undefined;
  const value = isControlled ? controlled : uncontrolled;
  const latest = React.useRef({ isControlled, onChange });
  latest.current = { isControlled, onChange };

  const setValue = React.useCallback((next: T) => {
    if (latest.current.isControlled) rerender();
    else setUncontrolled(next);
    latest.current.onChange?.(next);
  }, []);

  return [value, setValue, revision];
}
