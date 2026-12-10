// Keyboard contract of a closable <Tag>: the remove button is a tab stop; Enter removes.
import type { ComponentKeyboard } from "../types";

const remove = { role: "button", name: "Remove Design" };

export const tagKeys: ComponentKeyboard = {
  component: "Tag",
  scenarios: [
    {
      name: "Tab reaches the remove button; Enter and Space remove",
      props: { closable: true },
      children: "Design",
      handlers: ["onClose"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: remove } },
        { key: "Enter", expect: { calls: { onClose: 1 } } },
        { key: "Space", expect: { calls: { onClose: 2 } } },
      ],
    },
  ],
};

export default tagKeys;
