// Keyboard contract of <CloseButton>: a tab stop that Enter and Space activate.
import type { ComponentKeyboard } from "../types";

const close = { role: "button", name: "Close" };

export const closeButtonKeys: ComponentKeyboard = {
  component: "CloseButton",
  scenarios: [
    {
      name: "Tab focuses it; Enter and Space click it",
      props: {},
      handlers: ["onClick"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: close } },
        { key: "Enter", expect: { calls: { onClick: 1 } } },
        { key: "Space", expect: { calls: { onClick: 2 } } },
      ],
    },
  ],
};

export default closeButtonKeys;
