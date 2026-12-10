// packages/vue/src/types/portal.ts
export interface PortalProps {
  /** Where the content goes: a CSS selector or an element, as `<Teleport to>`. Default `"body"`. */
  to?: string | HTMLElement;
  /** Render the content in place instead. */
  disabled?: boolean;
}
