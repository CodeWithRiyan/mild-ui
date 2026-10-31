// Shared cases for <ContextMenu /> (a region labelled "Canvas"; items Cut and Paste)
import type { ComponentCases } from "../types";

export const contextMenuCases: ComponentCases = {
  component: "ContextMenu",
  cases: [
    {
      name: "closed: the region is focusable and no menu is rendered",
      props: {},
      query: { selector: "[data-testid='region']" },
      expected: { attributes: { tabindex: "0" } },
    },
    {
      name: "open: renders a named menu of items",
      props: { defaultOpen: true, label: "Canvas actions" },
      query: { role: "menu", name: "Canvas actions" },
      expected: { classes: ["mild-menu", "mild-menu--md"] },
      parts: [{ query: { role: "menuitem", name: "Paste" }, classes: ["mild-menu__item"] }],
    },
    {
      name: "size and className map onto the menu",
      props: { defaultOpen: true, size: "lg", className: "custom-context" },
      query: { role: "menu" },
      expected: { classes: ["mild-menu--lg", "custom-context"] },
    },
    {
      name: "disabled keeps the menu closed",
      props: { defaultOpen: true, disabled: true },
      query: { selector: "[data-testid='region']" },
      expected: { attributes: { tabindex: "0" } },
    },
  ],
};

export default contextMenuCases;
