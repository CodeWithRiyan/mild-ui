// packages/vue/src/types/portal.ts
// Portal types.

/** Where an overlay is mounted: an element, a CSS selector, or (default) `document.body`. */
export type PortalContainer = HTMLElement | string | null;

export interface PortalCoreProps {
  /** Mount target. A selector that matches nothing falls back to `document.body`. */
  container?: PortalContainer;
  /** Render the children in place instead of in the container. */
  disabled?: boolean;
}

export type PortalProps = PortalCoreProps;
