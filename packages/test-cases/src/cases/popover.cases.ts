// Shared cases for <Popover /> (wrapping a button labelled "Open"; the panel reads "Panel body")
import type { ComponentCases } from "../types";

export const popoverCases: ComponentCases = {
  component: "Popover",
  cases: [
    {
      name: "closed: the trigger announces a dialog popup and no panel is rendered",
      props: {},
      query: { role: "button", name: "Open" },
      expected: {
        attributes: { "aria-haspopup": "dialog", "aria-expanded": "false" },
        absentAttributes: ["aria-controls"],
      },
    },
    {
      name: "open: renders a named dialog panel linked to the trigger",
      props: { defaultOpen: true, label: "Details" },
      query: { role: "dialog", name: "Details" },
      expected: {
        classes: ["mild-popover", "mild-popover--md"],
        attributes: { "data-state": "open" },
        text: "Panel body",
      },
      parts: [{ query: { role: "button", name: "Open" }, attributes: { "aria-expanded": "true" } }],
    },
    {
      name: "size and className map onto the panel",
      props: { defaultOpen: true, size: "lg", className: "custom-popover" },
      query: { role: "dialog" },
      expected: {
        classes: ["mild-popover--lg", "custom-popover"],
        absentClasses: ["mild-popover--md"],
      },
    },
    {
      name: "disabled keeps the panel closed",
      props: { defaultOpen: true, disabled: true },
      query: { role: "button", name: "Open" },
      expected: { attributes: { "aria-expanded": "false" } },
    },
  ],
};

export default popoverCases;
