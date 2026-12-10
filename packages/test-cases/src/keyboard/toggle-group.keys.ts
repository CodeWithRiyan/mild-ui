// Keyboard contract of <ToggleGroup> (toolbar-like): one tab stop; arrows move focus without
// pressing, skip the disabled item and wrap; Home/End jump; Space and Enter press the focused
// item. Rendered with "left", "center" and a disabled "right".
import type { ComponentKeyboard } from "../types";

const left = { role: "button", name: "left" };
const center = { role: "button", name: "center" };
const pressed = (item: typeof left, value: "true" | "false") => ({
  ...item,
  attributes: { "aria-pressed": value },
});

export const toggleGroupKeys: ComponentKeyboard = {
  component: "ToggleGroup",
  scenarios: [
    {
      name: "arrows move focus, Space presses, the group is one tab stop",
      props: { type: "single" },
      steps: [
        { key: "Tab", from: "start", expect: { focus: left } },
        { key: "ArrowRight", expect: { focus: center, state: [pressed(center, "false")] } },
        { key: "Space", expect: { state: [pressed(center, "true")] } },
        { key: "ArrowRight", expect: { focus: left } },
        { key: "End", expect: { focus: center } },
        { key: "Home", expect: { focus: left } },
        { key: "Enter", expect: { state: [pressed(left, "true"), pressed(center, "false")] } },
        { key: "Tab", expect: { focus: "body" } },
      ],
    },
  ],
};

export default toggleGroupKeys;
