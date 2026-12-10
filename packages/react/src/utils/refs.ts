// packages/react/src/utils/refs.ts
// Ref helpers shared by the components that compose a forwarded ref with their own (a
// primitive's machine, a child's ref under `asChild`). Internal: not exported from the package.
import * as React from "react";

/** The ref a consumer put on an element: a prop in React 19, `element.ref` before. */
export function getElementRef(
  element: React.ReactElement,
  reactVersion: string = React.version,
): React.Ref<unknown> | null {
  const isReact19 = Number(reactVersion.split(".")[0]) >= 19;
  if (isReact19) return (element.props as { ref?: React.Ref<unknown> }).ref ?? null;
  return (element as { ref?: React.Ref<unknown> }).ref ?? null;
}

/** Sets a callback or object ref (or nothing, for `null`/`undefined`). */
export function assignRef<T>(ref: React.Ref<T> | null | undefined, value: T | null): void {
  if (typeof ref === "function") ref(value);
  else if (ref) (ref as React.MutableRefObject<T | null>).current = value;
}
