// Keyboard contract of <Button>: a tab stop that Enter and Space activate; a disabled or
// loading button is not activated.
import type { ComponentKeyboard } from "../types";

const save = { role: "button", name: "Save" };

export const buttonKeys: ComponentKeyboard = {
  component: "Button",
  scenarios: [
    {
      name: "Tab focuses it; Enter and Space click it",
      props: {},
      children: "Save",
      handlers: ["onClick"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: save } },
        { key: "Enter", expect: { calls: { onClick: 1 } } },
        { key: "Space", expect: { calls: { onClick: 2 } } },
      ],
    },
    {
      name: "a disabled button is skipped by Tab",
      props: { disabled: true },
      children: "Save",
      handlers: ["onClick"],
      steps: [{ key: "Tab", from: "start", expect: { focus: "body", calls: { onClick: 0 } } }],
    },
    {
      name: "a loading button keeps focus but ignores Enter",
      props: { loading: true },
      children: "Save",
      handlers: ["onClick"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: save } },
        { key: "Enter", expect: { calls: { onClick: 0 } } },
      ],
    },
  ],
};

export default buttonKeys;
