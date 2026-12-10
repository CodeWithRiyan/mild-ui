// Keyboard contract of <ScrollArea>: the scroll container is a tab stop, so keyboard users can
// scroll it with the arrow keys.
import type { ComponentKeyboard } from "../types";

export const scrollAreaKeys: ComponentKeyboard = {
  component: "ScrollArea",
  scenarios: [
    {
      name: "Tab focuses the scroll container",
      props: {},
      children: "Long content",
      steps: [{ key: "Tab", from: "start", expect: { focus: { selector: ".mild-scroll-area" } } }],
    },
  ],
};

export default scrollAreaKeys;
