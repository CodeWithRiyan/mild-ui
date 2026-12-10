// Keyboard contract of <Nav>: its links are tab stops in order; a disabled link is not.
// Rendered with the links "Home" (current page), "Docs" and a disabled "Blog".
import type { ComponentKeyboard } from "../types";

export const navKeys: ComponentKeyboard = {
  component: "Nav",
  scenarios: [
    {
      name: "Tab walks the links and skips the disabled one",
      props: { "aria-label": "Primary" },
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: {
            focus: { role: "link", name: "Home" },
            state: [{ role: "link", name: "Home", attributes: { "aria-current": "page" } }],
          },
        },
        { key: "Tab", expect: { focus: { role: "link", name: "Docs" } } },
        { key: "Tab", expect: { focus: "body" } },
      ],
    },
  ],
};

export default navKeys;
