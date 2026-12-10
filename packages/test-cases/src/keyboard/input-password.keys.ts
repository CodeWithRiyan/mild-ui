// Keyboard contract of <InputPassword>: the input, then the visibility toggle, are tab stops;
// Enter on the toggle shows the password (and the toggle says so).
import type { ComponentKeyboard } from "../types";

const input = { selector: "input" };

export const inputPasswordKeys: ComponentKeyboard = {
  component: "InputPassword",
  scenarios: [
    {
      name: "Tab reaches the input, then the toggle; Enter shows the password",
      props: { "aria-label": "Password" },
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: { focus: input, state: [{ ...input, attributes: { type: "password" } }] },
        },
        { key: "Tab", expect: { focus: { role: "button", name: "Show password" } } },
        {
          key: "Enter",
          expect: {
            focus: { role: "button", name: "Hide password" },
            state: [{ ...input, attributes: { type: "text" } }],
          },
        },
        {
          key: "Space",
          expect: {
            focus: { role: "button", name: "Show password" },
            state: [{ ...input, attributes: { type: "password" } }],
          },
        },
      ],
    },
  ],
};

export default inputPasswordKeys;
