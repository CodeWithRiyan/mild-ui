// Keyboard contract of <Toggle> (a toggle button): a tab stop; Enter and Space flip aria-pressed.
import type { ComponentKeyboard } from "../types";

const bold = { role: "button", name: "Bold" };

export const toggleKeys: ComponentKeyboard = {
  component: "Toggle",
  scenarios: [
    {
      name: "Enter and Space flip the pressed state",
      props: {},
      children: "Bold",
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: { focus: bold, state: [{ ...bold, attributes: { "aria-pressed": "false" } }] },
        },
        { key: "Enter", expect: { state: [{ ...bold, attributes: { "aria-pressed": "true" } }] } },
        { key: "Space", expect: { state: [{ ...bold, attributes: { "aria-pressed": "false" } }] } },
      ],
    },
  ],
};

export default toggleKeys;
