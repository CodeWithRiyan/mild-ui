// Keyboard contract of <Drawer> (a modal dialog): Tab and Shift+Tab stay inside it, Escape
// closes it (through onOpenChange).
import type { ComponentKeyboard } from "../types";

const save = { role: "button", name: "Save" };
const close = { role: "button", name: "Close" };

export const drawerKeys: ComponentKeyboard = {
  component: "Drawer",
  scenarios: [
    {
      name: "Tab stays inside, Escape asks to close",
      props: { open: true, side: "left" },
      handlers: ["onOpenChange"],
      steps: [
        { key: "Tab", from: save, expect: { focus: close } },
        { key: "Shift+Tab", expect: { focus: save } },
        { key: "Shift+Tab", expect: { focus: close } },
        {
          key: "Escape",
          expect: { lastCall: { onOpenChange: false }, calls: { onOpenChange: 1 } },
        },
      ],
    },
  ],
};

export default drawerKeys;
