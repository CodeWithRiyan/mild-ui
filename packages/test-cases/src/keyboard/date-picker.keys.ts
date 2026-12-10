// Keyboard contract of <DatePicker>: the field, then the calendar button; Enter opens the
// calendar with focus on the selected day (a dialog: Tab stays inside), the grid's keys move,
// Enter picks the day, closes it and returns focus to the button; Escape closes it.
import type { ComponentKeyboard } from "../types";

const field = { role: "textbox", name: "Due date" };
const button = { role: "button", name: "Choose date" };
const cell = (name: string) => ({ role: "gridcell", name });
const expanded = (value: "true" | "false") => ({
  ...button,
  attributes: { "aria-expanded": value },
});

export const datePickerKeys: ComponentKeyboard = {
  component: "DatePicker",
  scenarios: [
    {
      name: "Enter on the button opens the calendar on the value; Enter picks and closes",
      props: { "aria-label": "Due date", defaultValue: "2025-01-15", locale: "en-US" },
      handlers: ["onValueChange"],
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: { focus: field, state: [{ ...field, value: "1/15/2025" }] },
        },
        { key: "Tab", expect: { focus: button, state: [expanded("false")] } },
        {
          key: "Enter",
          expect: { focus: cell("Wednesday, January 15, 2025"), state: [expanded("true")] },
        },
        { key: "ArrowRight", expect: { focus: cell("Thursday, January 16, 2025") } },
        { key: "PageDown", expect: { focus: cell("Sunday, February 16, 2025") } },
        {
          key: "Enter",
          expect: {
            focus: button,
            state: [expanded("false"), { ...field, value: "2/16/2025" }],
            lastCall: { onValueChange: "2025-02-16" },
          },
        },
      ],
    },
    {
      name: "Tab stays in the open calendar and Escape closes it, back on the button",
      props: { "aria-label": "Due date", defaultValue: "2025-01-15", locale: "en-US" },
      handlers: ["onValueChange"],
      steps: [
        {
          key: "Space",
          from: button,
          expect: { focus: cell("Wednesday, January 15, 2025"), state: [expanded("true")] },
        },
        { key: "Tab", expect: { focus: { role: "button", name: "Previous month" } } },
        { key: "Tab", expect: { focus: { role: "button", name: "Next month" } } },
        { key: "Tab", expect: { focus: cell("Wednesday, January 15, 2025") } },
        {
          key: "Escape",
          expect: { focus: button, state: [expanded("false")], calls: { onValueChange: 0 } },
        },
      ],
    },
  ],
};

export default datePickerKeys;
