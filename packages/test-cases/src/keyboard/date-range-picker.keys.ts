// Keyboard contract of <DateRangePicker>: the start field, the end field, the calendar button;
// in the calendar the first Enter picks the start, the next (on a later day) the end, which
// closes it and returns focus to the button.
import type { ComponentKeyboard } from "../types";

const start = { role: "textbox", name: "Start date" };
const end = { role: "textbox", name: "End date" };
const button = { role: "button", name: "Choose dates" };
const cell = (name: string) => ({ role: "gridcell", name });

export const dateRangePickerKeys: ComponentKeyboard = {
  component: "DateRangePicker",
  scenarios: [
    {
      name: "with a start, Enter on a later day picks the end and closes",
      props: {
        "aria-label": "Stay",
        defaultValue: { start: "2025-03-03", end: null },
        locale: "en-US",
      },
      handlers: ["onValueChange"],
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: { focus: start, state: [{ ...start, value: "3/3/2025" }] },
        },
        { key: "Tab", expect: { focus: end, state: [{ ...end, value: "" }] } },
        { key: "Tab", expect: { focus: button } },
        { key: "Enter", expect: { focus: cell("Monday, March 3, 2025") } },
        { key: "ArrowRight", expect: { focus: cell("Tuesday, March 4, 2025") } },
        {
          key: "Enter",
          expect: {
            focus: button,
            state: [{ ...end, value: "3/4/2025" }],
            lastCall: { onValueChange: { start: "2025-03-03", end: "2025-03-04" } },
          },
        },
      ],
    },
    {
      name: "with a whole range, Enter starts a new one and stays open until its end",
      props: {
        "aria-label": "Stay",
        defaultValue: { start: "2025-03-03", end: "2025-03-05" },
        locale: "en-US",
      },
      handlers: ["onValueChange"],
      steps: [
        { key: "Enter", from: button, expect: { focus: cell("Monday, March 3, 2025") } },
        { key: "ArrowRight", expect: { focus: cell("Tuesday, March 4, 2025") } },
        {
          key: "Enter",
          expect: {
            focus: cell("Tuesday, March 4, 2025"),
            state: [{ ...end, value: "" }],
            lastCall: { onValueChange: { start: "2025-03-04", end: null } },
          },
        },
        { key: "ArrowRight", expect: { focus: cell("Wednesday, March 5, 2025") } },
        { key: "ArrowRight", expect: { focus: cell("Thursday, March 6, 2025") } },
        {
          key: "Enter",
          expect: {
            focus: button,
            state: [
              { ...start, value: "3/4/2025" },
              { ...end, value: "3/6/2025" },
            ],
            lastCall: { onValueChange: { start: "2025-03-04", end: "2025-03-06" } },
          },
        },
      ],
    },
  ],
};

export default dateRangePickerKeys;
