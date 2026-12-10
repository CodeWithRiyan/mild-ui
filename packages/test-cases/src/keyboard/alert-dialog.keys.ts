// Keyboard contract of <AlertDialog> (APG alert dialog): focus moves into the dialog when it
// opens, Tab and Shift+Tab stay inside it, Escape asks to close.
// Rendered open with one "Cancel" button (test-utils/case-renderers).
import type { ComponentKeyboard } from "../types";

const cancel = { role: "button", name: "Cancel" };

export const alertDialogKeys: ComponentKeyboard = {
  component: "AlertDialog",
  scenarios: [
    {
      name: "focus is trapped in the open dialog and Escape asks to close",
      props: { open: true },
      handlers: ["onOpenChange"],
      steps: [
        { key: "Tab", from: cancel, expect: { focus: cancel } },
        { key: "Shift+Tab", expect: { focus: cancel } },
        {
          key: "Escape",
          expect: { calls: { onOpenChange: 1 }, lastCall: { onOpenChange: false } },
        },
      ],
    },
  ],
};

export default alertDialogKeys;
