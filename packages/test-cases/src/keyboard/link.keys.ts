// Keyboard contract of <Link>: a tab stop that Enter follows (the click event fires).
import type { ComponentKeyboard } from "../types";

const docs = { role: "link", name: "Docs" };

export const linkKeys: ComponentKeyboard = {
  component: "Link",
  scenarios: [
    {
      name: "Tab focuses it; Enter activates it",
      props: { href: "#docs" },
      children: "Docs",
      handlers: ["onClick"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: docs } },
        { key: "Enter", expect: { calls: { onClick: 1 } } },
      ],
    },
  ],
};

export default linkKeys;
