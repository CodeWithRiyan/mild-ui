// Keyboard contract of <CopyButton>: Enter or Space copies (it is a button); "Copied" is
// announced through the polite status.
import type { ComponentKeyboard } from "../types";

const button = { role: "button", name: "Copy" };
const status = { selector: ".mild-copy-button__status" };

export const copyButtonKeys: ComponentKeyboard = {
  component: "CopyButton",
  scenarios: [
    {
      name: "Enter and Space copy, and the status says Copied",
      props: { value: "pnpm add @mild-ui/react" },
      handlers: ["onCopy"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: button } },
        {
          key: "Enter",
          expect: {
            state: [{ ...status, text: "Copied" }],
            lastCall: { onCopy: "pnpm add @mild-ui/react" },
          },
        },
        { key: "Space", expect: { calls: { onCopy: 2 } } },
      ],
    },
  ],
};

export default copyButtonKeys;
