"use client";

// packages/react/src/components/Portal/Portal.tsx
//
// Renders its children into another part of the document (the body by default) so an overlay
// escapes clipping and stacking contexts. The mount target comes from
// `@mild-ui/primitives/portal`, the same module Popover and Menu overlays stack on.
import * as React from "react";
import { createPortal } from "react-dom";
import { resolvePortalContainer } from "@mild-ui/primitives/portal";
import type { PortalCoreProps } from "../../types";
import { useHydrated } from "../../hooks/useHydrated";

export interface PortalProps extends PortalCoreProps {
  children?: React.ReactNode;
}

/**
 * Mounts `children` in `container` (default `document.body`). Portals cannot be server-rendered,
 * so nothing renders until the page is hydrated; with `disabled` the children render in place.
 */
export function Portal({ container, disabled = false, children }: PortalProps): React.ReactElement {
  const hydrated = useHydrated();
  if (disabled) return <>{children}</>;
  if (!hydrated) return <></>;
  return <>{createPortal(children, resolvePortalContainer(container))}</>;
}
Portal.displayName = "Portal";
