// Keyboard contract of <Toast>: the close button is a tab stop; Enter closes the toast.
import type { ComponentKeyboard } from "../types";

const close = { role: "button", name: "Close" };

export const toastKeys: ComponentKeyboard = {
  component: "Toast",
  scenarios: [
    {
      name: "Tab reaches the close button; Enter closes",
      props: { title: "Saved", duration: null },
      handlers: ["onClose"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: close } },
        { key: "Enter", expect: { calls: { onClose: 1 } } },
      ],
    },
  ],
};

export default toastKeys;
