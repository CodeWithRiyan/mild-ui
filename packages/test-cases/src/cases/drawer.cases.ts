// Shared cases for <Drawer /> (open, holding a header titled "Filters" and a body "Drawer body")
import type { ComponentCases } from "../types";

export const drawerCases: ComponentCases = {
  component: "Drawer",
  cases: [
    {
      name: "open: a modal dialog named by its title, attached to the right at medium size",
      props: { open: true },
      query: { role: "dialog", name: "Filters" },
      expected: {
        classes: ["mild-modal-content", "mild-drawer", "mild-drawer--right", "mild-drawer--md"],
        attributes: { "aria-modal": "true" },
        text: "Drawer body",
      },
    },
    {
      name: "side left",
      props: { open: true, side: "left" },
      query: { role: "dialog" },
      expected: { classes: ["mild-drawer--left"], absentClasses: ["mild-drawer--right"] },
    },
    {
      name: "side top",
      props: { open: true, side: "top" },
      query: { role: "dialog" },
      expected: { classes: ["mild-drawer--top"] },
    },
    {
      name: "side bottom and size lg",
      props: { open: true, side: "bottom", size: "lg" },
      query: { role: "dialog" },
      expected: { classes: ["mild-drawer--bottom", "mild-drawer--lg"] },
    },
    {
      name: "the overlay follows the side and takes a className",
      props: { open: true, side: "left", className: "custom-overlay" },
      query: { selector: "[data-dialog-overlay]" },
      expected: {
        classes: ["mild-drawer-overlay", "mild-drawer-overlay--left", "custom-overlay"],
      },
    },
  ],
};

export default drawerCases;
