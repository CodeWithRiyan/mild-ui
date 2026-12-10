// Keyboard contract of <IconButton>: a tab stop named by its label, activated by Enter and Space.
import type { ComponentKeyboard } from "../types";

const add = { role: "button", name: "Add item" };

export const iconButtonKeys: ComponentKeyboard = {
  component: "IconButton",
  scenarios: [
    {
      name: "Tab focuses it; Enter and Space click it",
      props: { label: "Add item" },
      handlers: ["onClick"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: add } },
        { key: "Enter", expect: { calls: { onClick: 1 } } },
        { key: "Space", expect: { calls: { onClick: 2 } } },
      ],
    },
  ],
};

export default iconButtonKeys;
