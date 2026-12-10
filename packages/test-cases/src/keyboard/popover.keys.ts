// Keyboard contract of <Popover> (a non-modal dialog): the trigger toggles it, focus moves into
// it, Escape closes it and focus returns to the trigger. Rendered like the shared cases: a
// "Filters" button, a panel with a "Search" field and an "Apply" button.
import type { ComponentKeyboard } from "../types";

const trigger = { role: "button", name: "Filters" };
const search = { role: "textbox", name: "Search" };
const apply = { role: "button", name: "Apply" };
const expanded = (value: "true" | "false") => ({
  ...trigger,
  attributes: { "aria-expanded": value },
});

export const popoverKeys: ComponentKeyboard = {
  component: "Popover",
  scenarios: [
    {
      name: "Enter opens it with focus inside, Tab stays inside with trapFocus, Escape closes",
      props: { trapFocus: true },
      handlers: ["onOpenChange"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: trigger, state: [expanded("false")] } },
        {
          key: "Enter",
          expect: { focus: search, state: [expanded("true")], lastCall: { onOpenChange: true } },
        },
        { key: "Tab", expect: { focus: apply } },
        { key: "Tab", expect: { focus: search } },
        { key: "Shift+Tab", expect: { focus: apply } },
        {
          key: "Escape",
          expect: { focus: trigger, state: [expanded("false")], lastCall: { onOpenChange: false } },
        },
      ],
    },
    {
      name: "Space toggles it too",
      props: {},
      steps: [
        { key: "Space", from: trigger, expect: { focus: search, state: [expanded("true")] } },
        { key: "Escape", expect: { focus: trigger, state: [expanded("false")] } },
      ],
    },
  ],
};

export default popoverKeys;
