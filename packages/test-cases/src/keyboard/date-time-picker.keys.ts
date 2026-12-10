// Keyboard contract of <DateTimePicker>: the date field, the calendar button (a DatePicker), then
// the hour and minute (a TimePicker). The value is the instant the picked date and time are in
// `timeZone`: here Jakarta, UTC+7, so 09:30 there is 02:30 UTC.
import type { ComponentKeyboard } from "../types";

const date = { role: "textbox", name: "Date" };
const button = { role: "button", name: "Choose date" };
const hour = { role: "spinbutton", name: "Hour" };
const cell = (name: string) => ({ role: "gridcell", name });

export const dateTimePickerKeys: ComponentKeyboard = {
  component: "DateTimePicker",
  scenarios: [
    {
      name: "a day from the calendar, then the hour: the value is the instant in the time zone",
      props: {
        defaultValue: new Date(Date.UTC(2025, 0, 15, 2, 30)),
        timeZone: "Asia/Jakarta",
        locale: "en-US",
      },
      handlers: ["onValueChange"],
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: { focus: date, state: [{ ...date, value: "1/15/2025" }] },
        },
        { key: "Tab", expect: { focus: button } },
        { key: "Enter", expect: { focus: cell("Wednesday, January 15, 2025") } },
        { key: "ArrowRight", expect: { focus: cell("Thursday, January 16, 2025") } },
        {
          key: "Enter",
          expect: {
            focus: button,
            state: [{ ...date, value: "1/16/2025" }],
            lastCall: { onValueChange: new Date(Date.UTC(2025, 0, 16, 2, 30)) },
          },
        },
        { key: "Tab", expect: { focus: hour, state: [{ ...hour, text: "09" }] } },
        {
          key: "ArrowUp",
          expect: {
            state: [{ ...hour, text: "10" }],
            lastCall: { onValueChange: new Date(Date.UTC(2025, 0, 16, 3, 30)) },
          },
        },
      ],
    },
  ],
};

export default dateTimePickerKeys;
