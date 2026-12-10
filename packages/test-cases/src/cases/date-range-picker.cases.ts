// Shared cases for <DateRangePicker /> (a group of a start field and an end field, and a button
// that opens a Calendar in a popover to pick both)
import type { ComponentCases } from "../types";

export const dateRangePickerCases: ComponentCases = {
  component: "DateRangePicker",
  cases: [
    {
      name: "default: a group of two empty fields and a calendar button",
      props: { "aria-label": "Stay", locale: "en-US" },
      query: { role: "group", name: "Stay" },
      expected: { classes: ["mild-date-range-picker", "mild-date-range-picker--md"] },
      parts: [
        {
          query: { role: "textbox", name: "Start date" },
          classes: ["mild-date-range-picker__field"],
          attributes: { placeholder: "mm/dd/yyyy" },
        },
        { query: { role: "textbox", name: "End date" }, attributes: { placeholder: "mm/dd/yyyy" } },
        {
          query: { role: "button", name: "Choose dates" },
          attributes: { "aria-haspopup": "dialog", "aria-expanded": "false" },
        },
      ],
    },
    {
      name: "the range is written in the locale",
      props: {
        "aria-label": "Stay",
        defaultValue: { start: "2025-03-01", end: "2025-03-08" },
        locale: "de-DE",
      },
      query: { role: "group", name: "Stay" },
      parts: [
        { query: { role: "textbox", name: "Start date" }, value: "1.3.2025" },
        { query: { role: "textbox", name: "End date" }, value: "8.3.2025" },
      ],
    },
    {
      name: "disabled, with the fields' names changed",
      props: {
        "aria-label": "Stay",
        disabled: true,
        startLabel: "Check-in",
        endLabel: "Check-out",
      },
      query: { role: "group", name: "Stay" },
      expected: { attributes: { "data-disabled": "" } },
      parts: [
        { query: { role: "textbox", name: "Check-in" }, attributes: { disabled: "" } },
        { query: { role: "textbox", name: "Check-out" }, attributes: { disabled: "" } },
        { query: { selector: ".mild-date-range-picker__trigger" }, attributes: { disabled: "" } },
      ],
    },
  ],
};

export default dateRangePickerCases;
