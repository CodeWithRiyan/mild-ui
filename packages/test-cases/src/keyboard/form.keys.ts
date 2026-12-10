// Keyboard contract of <FormField>: Tab reaches the labelled control, which takes typing.
import type { ComponentKeyboard } from "../types";

const email = { role: "textbox", name: "Email" };

export const formKeys: ComponentKeyboard = {
  component: "Form",
  scenarios: [
    {
      name: "Tab reaches the labelled input, which takes typing",
      props: { name: "email", label: "Email" },
      steps: [
        { key: "Tab", from: "start", expect: { focus: email } },
        { key: "a", expect: { state: [{ ...email, value: "a" }] } },
      ],
    },
  ],
};

export default formKeys;
