// Shared cases for <DateTimePicker />
import type { ComponentCases } from "../types";

const MARCH_9_AFTERNOON = new Date(2024, 2, 9, 14, 30);
const TODAY = new Date(2024, 2, 13);

export const dateTimePickerCases: ComponentCases = {
  component: "DateTimePicker",
  cases: [
    {
      name: "default is a closed dialog trigger showing the placeholder",
      props: {},
      query: { role: "button", name: "Select date and time" },
      expected: {
        classes: ["mild-date-picker__trigger"],
        attributes: { "aria-haspopup": "dialog", "aria-expanded": "false" },
      },
    },
    {
      name: "defaultValue is shown as a medium date and a short time",
      props: { defaultValue: MARCH_9_AFTERNOON },
      query: { role: "button", name: "Mar 9, 2024, 2:30 PM" },
    },
    {
      name: "hour12 false shows the 24-hour clock",
      props: { defaultValue: MARCH_9_AFTERNOON, hour12: false },
      query: { role: "button", name: "Mar 9, 2024, 14:30" },
    },
    {
      name: "id-ID writes the placeholder and the value in Indonesian",
      props: { locale: "id-ID" },
      query: { role: "button", name: "Pilih tanggal dan waktu" },
    },
    {
      name: "defaultOpen shows the calendar and the time field",
      props: { defaultOpen: true, defaultValue: MARCH_9_AFTERNOON, today: TODAY },
      query: { role: "dialog", name: "Choose date" },
      parts: [
        { query: { role: "grid", name: "March 2024" } },
        { query: { role: "group", name: "Time" } },
        { query: { role: "spinbutton", name: "Hour" }, attributes: { "aria-valuenow": "2" } },
        { query: { role: "spinbutton", name: "Minute" }, attributes: { "aria-valuenow": "30" } },
        { query: { role: "button", name: "Done" }, classes: ["mild-date-picker__done"] },
      ],
    },
    {
      name: "id-ID popup uses a 24-hour field and Indonesian labels",
      props: { defaultOpen: true, locale: "id-ID", defaultValue: MARCH_9_AFTERNOON, today: TODAY },
      query: { role: "spinbutton", name: "Jam" },
      expected: { attributes: { "aria-valuenow": "14" } },
      parts: [{ query: { role: "button", name: "Selesai" } }],
    },
    {
      name: "name submits local ISO text through a hidden input",
      props: { defaultValue: MARCH_9_AFTERNOON, name: "starts" },
      query: { selector: 'input[type="hidden"][name="starts"]' },
      expected: { attributes: { value: "2024-03-09T14:30" } },
    },
    {
      name: "disabled disables the trigger",
      props: { disabled: true },
      query: { role: "button" },
      expected: { attributes: { disabled: "" } },
    },
    {
      name: "invalid flags the trigger",
      props: { invalid: true },
      query: { role: "button" },
      expected: { attributes: { "data-invalid": "" } },
    },
  ],
};

export default dateTimePickerCases;
