// Shared cases for <CopyButton /> (copies the text "npm i mild-ui")
import type { ComponentCases } from "../types";

export const copyButtonCases: ComponentCases = {
  component: "CopyButton",
  cases: [
    {
      name: "icon only: a button named by label, idle",
      props: {},
      query: { role: "button", name: "Copy" },
      expected: {
        classes: ["mild-copy-button", "mild-copy-button--idle", "mild-icon-button"],
        attributes: { "data-status": "idle", type: "button" },
      },
    },
    {
      name: "icon only: label renames the button",
      props: { label: "Copy command" },
      query: { role: "button", name: "Copy command" },
      expected: { classes: ["mild-copy-button"] },
    },
    {
      name: "with text: a text button",
      props: {},
      children: "Copy command",
      query: { role: "button", name: "Copy command" },
      expected: {
        classes: ["mild-copy-button", "mild-button"],
        absentClasses: ["mild-icon-button"],
        text: "Copy command",
      },
    },
    {
      name: "variant and size map onto the button",
      props: { variant: "primary", size: "lg" },
      query: { role: "button", name: "Copy" },
      expected: { classes: ["mild-button--primary", "mild-icon-button--lg"] },
    },
    {
      name: "disabled",
      props: { disabled: true },
      query: { role: "button", name: "Copy" },
      expected: { attributes: { disabled: "" } },
    },
    {
      name: "the live region is present and empty until something is copied",
      props: {},
      query: { role: "status" },
      expected: { classes: ["mild-copy-button__status"], attributes: { "aria-live": "polite" } },
    },
  ],
};

export default copyButtonCases;
