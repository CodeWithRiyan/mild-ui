// Shared cases for <Drawer /> (a modal dialog that slides in from a side of the screen; rendered
// with a DialogTitle "Settings", a close button and a "Save" button)
import type { ComponentCases } from "../types";

export const drawerCases: ComponentCases = {
  component: "Drawer",
  cases: [
    {
      name: "default: a modal dialog on the right",
      props: { open: true },
      query: { role: "dialog", name: "Settings" },
      expected: {
        classes: ["mild-drawer", "mild-drawer--right", "mild-drawer--md"],
        attributes: { "aria-modal": "true" },
      },
      parts: [{ query: { selector: ".mild-drawer-overlay" } }],
    },
    {
      name: "from another side, in another size",
      props: { open: true, side: "bottom", size: "lg" },
      query: { role: "dialog", name: "Settings" },
      expected: { classes: ["mild-drawer--bottom", "mild-drawer--lg"] },
    },
    {
      name: "left and full",
      props: { open: true, side: "left", size: "full" },
      query: { role: "dialog", name: "Settings" },
      expected: { classes: ["mild-drawer--left", "mild-drawer--full"] },
    },
  ],
};

export default drawerCases;
