// Shared cases for <CopyButton /> (a button that copies `value` with the clipboard API, and a
// polite live region that says "Copied", or why copying failed)
import type { ComponentCases } from "../types";

export const copyButtonCases: ComponentCases = {
  component: "CopyButton",
  cases: [
    {
      name: "default: a Copy button and an empty status",
      props: { value: "pnpm add @mild-ui/react" },
      query: { role: "button", name: "Copy" },
      expected: {
        classes: ["mild-copy-button__button"],
        attributes: { type: "button", "data-state": "idle" },
      },
      parts: [
        { query: { selector: ".mild-copy-button" } },
        {
          query: { selector: ".mild-copy-button__status" },
          attributes: { role: "status", "aria-live": "polite" },
          text: "",
        },
      ],
    },
    {
      name: "a label of your own, disabled",
      props: { value: "x", label: "Copy the command", disabled: true },
      query: { role: "button", name: "Copy the command" },
      expected: { attributes: { disabled: "" } },
    },
  ],
};

export default copyButtonCases;
