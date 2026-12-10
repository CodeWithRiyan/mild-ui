"use client";

// packages/react/src/components/Portal/Portal.tsx
import * as React from "react";
import { createPortal } from "react-dom";
import { useHydrated, useIsomorphicLayoutEffect } from "../../hooks/useHydrated";

type Container = Element | DocumentFragment;

export interface PortalProps {
  children?: React.ReactNode;
  /**
   * Where the children go: an element, or a function returning one. The function is called
   * after mount, so it can return a ref to an element rendered in the same pass (before or
   * after the Portal). Default `document.body`.
   */
  container?: Container | null | (() => Container | null);
  /** Render the children in place instead of in the container. */
  disabled?: boolean;
}

/**
 * Renders its children into another part of the document (`document.body` by default) with
 * `createPortal`, keeping them in the React tree (context, events). Portals cannot be
 * server-rendered, so on the server and during hydration it renders nothing, and the children
 * appear once the page is hydrated. `disabled` renders them in place, on the server too.
 */
export function Portal({
  children,
  container,
  disabled = false,
}: PortalProps): React.ReactElement | null {
  const hydrated = useHydrated();
  const [found, setFound] = React.useState<Container | null>(null);
  // The function is called once the tree is committed: in a layout effect (before paint), and
  // again in an effect, by which time the refs of elements rendered after the Portal are set
  // too. The same element again makes React bail out, so an inline function does not loop.
  const resolve = () => {
    if (typeof container === "function") setFound(container());
  };
  useIsomorphicLayoutEffect(resolve, [container]);
  React.useEffect(resolve, [container]);

  if (disabled) return <>{children}</>;
  if (!hydrated) return null;
  const target = typeof container === "function" ? found : (container ?? document.body);
  if (!target) return null;
  return createPortal(children, target);
}
Portal.displayName = "Portal";
