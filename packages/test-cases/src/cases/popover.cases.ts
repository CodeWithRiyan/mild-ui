// Shared cases for <Popover /> (a "Filters" button opening a panel with a search field and an
// Apply button; `arrow` goes to the content)
import type { ComponentCases } from "../types";

const trigger = { role: "button", name: "Filters" };

export const popoverCases: ComponentCases = {
  component: "Popover",
  cases: [
    {
      name: "closed: the trigger says it opens a dialog, and that it is collapsed",
      props: {},
      query: trigger,
      expected: { attributes: { "aria-haspopup": "dialog", "aria-expanded": "false" } },
    },
    {
      name: "open: the panel is a dialog named by its trigger",
      props: { defaultOpen: true },
      query: { role: "dialog", name: "Filters" },
      expected: { classes: ["mild-popover"], attributes: { "data-state": "open" } },
      parts: [
        { query: trigger, attributes: { "aria-expanded": "true" } },
        { query: { role: "textbox", name: "Search" } },
      ],
    },
    {
      name: "arrow renders a decorative arrow in the panel",
      props: { defaultOpen: true, arrow: true },
      query: { selector: ".mild-popover__arrow" },
      expected: { attributes: { "aria-hidden": "true" } },
    },
  ],
};

export default popoverCases;
