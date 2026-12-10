// Keyboard contract of <Collapsible> (APG disclosure): the trigger is a tab stop; Enter and
// Space show and hide the content. Rendered with a "Details" trigger.
import type { ComponentKeyboard } from "../types";

const details = { role: "button", name: "Details" };

export const collapsibleKeys: ComponentKeyboard = {
  component: "Collapsible",
  scenarios: [
    {
      name: "Enter and Space toggle the content",
      props: {},
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: {
            focus: details,
            state: [{ ...details, attributes: { "aria-expanded": "false" } }],
          },
        },
        {
          key: "Enter",
          expect: {
            focus: details,
            state: [{ ...details, attributes: { "aria-expanded": "true" } }],
          },
        },
        {
          key: "Space",
          expect: {
            focus: details,
            state: [{ ...details, attributes: { "aria-expanded": "false" } }],
          },
        },
      ],
    },
  ],
};

export default collapsibleKeys;
