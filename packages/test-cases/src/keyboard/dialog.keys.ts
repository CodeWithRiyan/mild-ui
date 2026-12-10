// Keyboard contract of <Dialog> (APG modal dialog): focus moves into the dialog when it opens,
// Tab and Shift+Tab stay inside it, Escape asks to close. Rendered open with a close button.
import type { ComponentKeyboard } from "../types";

const close = { role: "button", name: "Close" };

export const dialogKeys: ComponentKeyboard = {
  component: "Dialog",
  scenarios: [
    {
      name: "focus is trapped in the open dialog and Escape asks to close",
      props: { open: true },
      handlers: ["onOpenChange"],
      steps: [
        { key: "Tab", from: close, expect: { focus: close } },
        { key: "Shift+Tab", expect: { focus: close } },
        {
          key: "Escape",
          expect: { calls: { onOpenChange: 1 }, lastCall: { onOpenChange: false } },
        },
      ],
    },
  ],
};

export default dialogKeys;
