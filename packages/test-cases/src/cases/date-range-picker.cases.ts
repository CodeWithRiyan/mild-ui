// Shared cases for <DateRangePicker />
import type { ComponentCases } from "../types";

const MARCH_9 = new Date(2024, 2, 9);
const MARCH_15 = new Date(2024, 2, 15);
const TODAY = new Date(2024, 2, 13);

export const dateRangePickerCases: ComponentCases = {
  component: "DateRangePicker",
  cases: [
    {
      name: "default is a closed dialog trigger showing the range placeholder",
      props: {},
      query: { role: "button", name: "Select a date range" },
      expected: {
        classes: ["mild-date-picker__trigger"],
        attributes: { "aria-haspopup": "dialog", "aria-expanded": "false" },
        text: "Select a date range",
      },
    },
    {
      name: "defaultValue is shown as start to end",
      props: { "aria-label": "Stay", defaultValue: { start: MARCH_9, end: MARCH_15 } },
      query: { role: "button", name: "Stay, March 9, 2024 – March 15, 2024" },
    },
    {
      name: "id-ID writes the range in Indonesian",
      props: { locale: "id-ID", defaultValue: { start: MARCH_9, end: MARCH_15 } },
      query: { role: "button", name: "9 Maret 2024 – 15 Maret 2024" },
    },
    {
      name: "a half-picked defaultValue still shows the placeholder",
      props: { defaultValue: { start: MARCH_9, end: null } },
      query: { role: "button", name: "Select a date range" },
    },
    {
      name: "defaultOpen marks the range ends and the days between",
      props: {
        defaultOpen: true,
        defaultMonth: MARCH_9,
        today: TODAY,
        defaultValue: { start: MARCH_9, end: MARCH_15 },
      },
      query: { role: "button", name: "Saturday, March 9, 2024" },
      expected: { attributes: { "data-range-start": "", "data-selected": "" } },
      parts: [
        {
          query: { role: "button", name: "Sunday, March 10, 2024" },
          attributes: { "data-in-range": "" },
        },
        {
          query: { role: "button", name: "Friday, March 15, 2024" },
          attributes: { "data-range-end": "" },
        },
        {
          query: { role: "button", name: "Saturday, March 16, 2024" },
          absentAttributes: ["data-in-range"],
        },
      ],
    },
    {
      name: "name submits the range as an ISO interval",
      props: { defaultValue: { start: MARCH_9, end: MARCH_15 }, name: "stay" },
      query: { selector: 'input[type="hidden"][name="stay"]' },
      expected: { attributes: { value: "2024-03-09/2024-03-15" } },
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

export default dateRangePickerCases;
