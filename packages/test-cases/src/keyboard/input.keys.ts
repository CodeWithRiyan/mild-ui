// Keyboard contract of <Input>: a tab stop that takes typing; a disabled input is skipped.
import type { ComponentKeyboard } from "../types";

const email = { role: "textbox", name: "Email" };

export const inputKeys: ComponentKeyboard = {
  component: "Input",
  scenarios: [
    {
      name: "Tab focuses it and it takes typing",
      props: { "aria-label": "Email" },
      steps: [
        { key: "Tab", from: "start", expect: { focus: email } },
        { key: "h", expect: { state: [{ ...email, value: "h" }] } },
        { key: "i", expect: { state: [{ ...email, value: "hi" }] } },
      ],
    },
    {
      name: "a disabled input is skipped by Tab",
      props: { "aria-label": "Email", isDisabled: true },
      steps: [{ key: "Tab", from: "start", expect: { focus: "body" } }],
    },
  ],
};

export default inputKeys;
