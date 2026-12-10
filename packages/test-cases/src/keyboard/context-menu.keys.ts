// Keyboard contract of <ContextMenu>: the menu key on an element of the area opens the menu
// there, on its first item; it is a Menu from then on (arrows, Escape), and Escape gives focus
// back to the element it was opened from. Rendered like the shared cases.
import type { ComponentKeyboard } from "../types";

const file = { role: "button", name: "Project.txt" };
const item = (name: string) => ({ role: "menuitem", name });

export const contextMenuKeys: ComponentKeyboard = {
  component: "ContextMenu",
  scenarios: [
    {
      name: "the menu key opens it on the first item; Escape closes it and focus goes back",
      props: {},
      handlers: ["onOpenChange"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: file } },
        {
          key: "ContextMenu",
          expect: { focus: item("Rename"), lastCall: { onOpenChange: true } },
        },
        { key: "ArrowDown", expect: { focus: item("Duplicate") } },
        { key: "End", expect: { focus: item("Delete") } },
        { key: "Escape", expect: { focus: file, lastCall: { onOpenChange: false } } },
      ],
    },
  ],
};

export default contextMenuKeys;
