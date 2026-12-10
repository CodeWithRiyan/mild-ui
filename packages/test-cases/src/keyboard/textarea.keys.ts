// Keyboard contract of <Textarea>: a tab stop that takes typing, Enter included.
import type { ComponentKeyboard } from "../types";

const message = { role: "textbox", name: "Message" };

export const textareaKeys: ComponentKeyboard = {
  component: "Textarea",
  scenarios: [
    {
      name: "Tab focuses it; typing and Enter go into the value",
      props: { "aria-label": "Message" },
      steps: [
        { key: "Tab", from: "start", expect: { focus: message } },
        { key: "a", expect: { state: [{ ...message, value: "a" }] } },
        { key: "Enter", expect: { state: [{ ...message, value: "a\n" }] } },
      ],
    },
  ],
};

export default textareaKeys;
