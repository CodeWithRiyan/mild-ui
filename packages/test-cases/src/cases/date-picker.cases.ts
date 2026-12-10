// Shared cases for <DatePicker /> (a text field for the date, typed in the locale's order, and
// a button that opens a Calendar in a popover; `aria-label` goes to the field)
import type { ComponentCases } from "../types";

export const datePickerCases: ComponentCases = {
  component: "DatePicker",
  cases: [
    {
      name: "default: an empty field with the locale's placeholder and a calendar button",
      props: { "aria-label": "Due date", locale: "en-US" },
      query: { role: "textbox", name: "Due date" },
      expected: {
        classes: ["mild-date-picker__field"],
        attributes: { placeholder: "mm/dd/yyyy", autocomplete: "off" },
        absentAttributes: ["aria-invalid"],
      },
      parts: [
        { query: { selector: ".mild-date-picker" }, classes: ["mild-date-picker--md"] },
        {
          query: { role: "button", name: "Choose date" },
          classes: ["mild-date-picker__trigger"],
          attributes: { "aria-haspopup": "dialog", "aria-expanded": "false" },
        },
      ],
    },
    {
      name: "the value is written in the locale: 2025-01-31 is 31/1/2025 in id-ID",
      props: { "aria-label": "Due date", defaultValue: "2025-01-31", locale: "id-ID" },
      query: { role: "textbox", name: "Due date" },
      expected: { value: "31/1/2025", attributes: { placeholder: "dd/mm/yyyy" } },
    },
    {
      name: "invalid, disabled and a size",
      props: { "aria-label": "Due date", invalid: true, disabled: true, size: "lg" },
      query: { role: "textbox", name: "Due date" },
      expected: { attributes: { "aria-invalid": "true", disabled: "" } },
      parts: [
        {
          query: { selector: ".mild-date-picker" },
          classes: ["mild-date-picker--lg"],
          attributes: { "data-invalid": "", "data-disabled": "" },
        },
        { query: { selector: ".mild-date-picker__trigger" }, attributes: { disabled: "" } },
      ],
    },
  ],
};

export default datePickerCases;
