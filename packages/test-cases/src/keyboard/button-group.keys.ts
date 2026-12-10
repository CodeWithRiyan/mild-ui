// Keyboard contract of <ButtonGroup>: it adds no keyboard handling of its own; each button is a
// tab stop, in order. Rendered with buttons "One" and "Two".
import type { ComponentKeyboard } from "../types";

export const buttonGroupKeys: ComponentKeyboard = {
  component: "ButtonGroup",
  scenarios: [
    {
      name: "Tab and Shift+Tab walk the buttons in order",
      props: { attached: true },
      steps: [
        { key: "Tab", from: "start", expect: { focus: { role: "button", name: "One" } } },
        { key: "Tab", expect: { focus: { role: "button", name: "Two" } } },
        { key: "Shift+Tab", expect: { focus: { role: "button", name: "One" } } },
      ],
    },
  ],
};

export default buttonGroupKeys;
