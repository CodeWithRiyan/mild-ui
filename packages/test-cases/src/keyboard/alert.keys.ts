// Keyboard contract of a dismissible <Alert>: the dismiss button is the only tab stop and
// Enter or Space dismisses the alert.
import type { ComponentKeyboard } from "../types";

const hide = { role: "button", name: "Hide" };

export const alertKeys: ComponentKeyboard = {
  component: "Alert",
  scenarios: [
    {
      name: "Tab reaches the dismiss button; Enter dismisses",
      props: { status: "success", dismissible: true, dismissLabel: "Hide" },
      children: "Saved.",
      handlers: ["onDismiss"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: hide } },
        { key: "Enter", expect: { calls: { onDismiss: 1 } } },
      ],
    },
  ],
};

export default alertKeys;
