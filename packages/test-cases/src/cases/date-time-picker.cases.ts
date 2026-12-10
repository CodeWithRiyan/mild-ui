// Shared cases for <DateTimePicker /> (a date field with its calendar, a time field, and the
// time zone the value is read in; the value is an instant, a `Date`)
import type { ComponentCases } from "../types";

// 2025-01-15T02:30:00Z: 09:30 in Jakarta (UTC+7), 21:30 the day before in New York (UTC-5).
const instant = new Date(Date.UTC(2025, 0, 15, 2, 30));

export const dateTimePickerCases: ComponentCases = {
  component: "DateTimePicker",
  cases: [
    {
      name: "default: empty date and time, and the time zone shown",
      props: { timeZone: "Asia/Jakarta", locale: "en-US" },
      query: { role: "group", name: "Date and time" },
      expected: { classes: ["mild-date-time-picker", "mild-date-time-picker--md"] },
      parts: [
        { query: { role: "textbox", name: "Date" }, attributes: { placeholder: "mm/dd/yyyy" } },
        { query: { role: "button", name: "Choose date" } },
        { query: { role: "spinbutton", name: "Hour" }, text: "--" },
        { query: { role: "spinbutton", name: "Minute" }, text: "--" },
        {
          query: { selector: ".mild-date-time-picker__zone" },
          text: "Asia/Jakarta (GMT+7)",
        },
      ],
    },
    {
      name: "an instant is shown on the clock of the time zone: Jakarta",
      props: { defaultValue: instant, timeZone: "Asia/Jakarta", locale: "en-US" },
      query: { role: "group", name: "Date and time" },
      parts: [
        { query: { role: "textbox", name: "Date" }, value: "1/15/2025" },
        { query: { role: "spinbutton", name: "Hour" }, text: "09" },
        { query: { role: "spinbutton", name: "Minute" }, text: "30" },
      ],
    },
    {
      name: "the same instant in New York is the evening before",
      props: {
        defaultValue: instant,
        timeZone: "America/New_York",
        locale: "en-US",
        maxTime: "23:59",
      },
      query: { role: "group", name: "Date and time" },
      parts: [
        { query: { role: "textbox", name: "Date" }, value: "1/14/2025" },
        { query: { role: "spinbutton", name: "Hour" }, text: "21" },
        { query: { role: "spinbutton", name: "Minute" }, text: "30" },
        {
          query: { selector: ".mild-date-time-picker__zone" },
          text: "America/New_York (GMT-5)",
        },
      ],
    },
    {
      name: "Indonesia's central zone (WITA, UTC+8): the same instant is 10:30",
      props: { defaultValue: instant, timeZone: "Asia/Makassar", locale: "en-US" },
      query: { role: "group", name: "Date and time" },
      parts: [
        { query: { role: "spinbutton", name: "Hour" }, text: "10" },
        {
          query: { selector: ".mild-date-time-picker__zone" },
          text: "Asia/Makassar (GMT+8)",
        },
      ],
    },
    {
      name: "disabled",
      props: { disabled: true, timeZone: "UTC", label: "Starts" },
      query: { role: "group", name: "Starts" },
      expected: { attributes: { "data-disabled": "" } },
      parts: [
        { query: { role: "textbox", name: "Date" }, attributes: { disabled: "" } },
        { query: { role: "spinbutton", name: "Hour" }, attributes: { "aria-disabled": "true" } },
      ],
    },
  ],
};

export default dateTimePickerCases;
