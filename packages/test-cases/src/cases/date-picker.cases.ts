// Shared cases for <DatePicker />
import type { ComponentCases } from "../types";

const MARCH_9 = new Date(2024, 2, 9);
const TODAY = new Date(2024, 2, 13);

export const datePickerCases: ComponentCases = {
  component: "DatePicker",
  cases: [
    {
      name: "default is a closed dialog trigger showing the placeholder",
      props: {},
      query: { role: "button", name: "Select a date" },
      expected: {
        classes: ["mild-date-picker__trigger", "mild-date-picker__trigger--md"],
        attributes: { "aria-haspopup": "dialog", "aria-expanded": "false" },
        absentAttributes: ["aria-controls", "data-invalid"],
        text: "Select a date",
      },
    },
    {
      name: "defaultValue is shown formatted, after the aria-label",
      props: { "aria-label": "Birthday", defaultValue: MARCH_9 },
      query: { role: "button", name: "Birthday, March 9, 2024" },
      expected: { text: "March 9, 2024" },
    },
    {
      name: "id-ID writes the placeholder and the date in Indonesian",
      props: { locale: "id-ID" },
      query: { role: "button", name: "Pilih tanggal" },
    },
    {
      name: "id-ID formats the day in Indonesian",
      props: { locale: "id-ID", defaultValue: MARCH_9 },
      query: { role: "button", name: "9 Maret 2024" },
    },
    {
      name: "formatOptions change the text on the trigger",
      props: { defaultValue: MARCH_9, formatOptions: { dateStyle: "short" } },
      query: { role: "button", name: "3/9/24" },
    },
    {
      name: "defaultOpen shows the calendar in a dialog",
      props: { defaultOpen: true, defaultMonth: MARCH_9, today: TODAY },
      query: { role: "dialog", name: "Choose date" },
      expected: { classes: ["mild-date-picker__panel"] },
      parts: [
        { query: { role: "grid", name: "March 2024" } },
        {
          query: { role: "button", name: "Select a date" },
          attributes: { "aria-expanded": "true" },
        },
      ],
    },
    {
      name: "min and max disable days inside the popup",
      props: {
        defaultOpen: true,
        defaultMonth: MARCH_9,
        today: TODAY,
        min: new Date(2024, 2, 5),
        max: new Date(2024, 2, 20),
      },
      query: { role: "button", name: "Monday, March 4, 2024" },
      expected: { attributes: { "aria-disabled": "true" } },
    },
    {
      name: "id-ID starts the popup's week on Monday",
      props: { defaultOpen: true, locale: "id-ID", defaultMonth: MARCH_9, today: TODAY },
      query: { selector: "thead th:first-child" },
      expected: { text: "Sen" },
    },
    {
      name: "disabled disables the trigger",
      props: { disabled: true },
      query: { role: "button" },
      expected: { attributes: { disabled: "" }, classes: ["mild-date-picker__trigger--disabled"] },
    },
    {
      name: "invalid flags the trigger",
      props: { invalid: true },
      query: { role: "button" },
      expected: {
        attributes: { "data-invalid": "" },
        classes: ["mild-date-picker__trigger--error"],
      },
    },
    {
      name: "size lg adds the size class",
      props: { size: "lg" },
      query: { role: "button" },
      expected: { classes: ["mild-date-picker__trigger--lg"] },
    },
    {
      name: "name submits the day as YYYY-MM-DD through a hidden input",
      props: { defaultValue: MARCH_9, name: "birthday" },
      query: { selector: 'input[type="hidden"][name="birthday"]' },
      expected: { attributes: { value: "2024-03-09" } },
    },
    {
      name: "clearable adds a Clear button once a day is picked",
      props: { defaultValue: MARCH_9, clearable: true },
      query: { role: "button", name: "Clear" },
      expected: { classes: ["mild-date-picker__clear"] },
    },
  ],
};

export default datePickerCases;
