// Shared cases for <NumberInput />
import type { ComponentCases } from "../types";

export const numberInputCases: ComponentCases = {
  component: "NumberInput",
  cases: [
    {
      name: "default is an empty spinbutton with steppers",
      props: { "aria-label": "Quantity" },
      query: { role: "spinbutton", name: "Quantity" },
      expected: {
        classes: ["mild-input", "mild-number-input__field"],
        attributes: { inputmode: "decimal", autocomplete: "off" },
        absentAttributes: ["aria-valuenow", "aria-invalid"],
      },
      parts: [
        { query: { role: "button", name: "Increase" }, attributes: { tabindex: "-1" } },
        { query: { role: "button", name: "Decrease" }, attributes: { tabindex: "-1" } },
      ],
    },
    {
      name: "defaultValue is formatted for en-US",
      props: { "aria-label": "Amount", defaultValue: 1234567.5, locale: "en-US" },
      query: { role: "spinbutton" },
      expected: { attributes: { "aria-valuenow": "1234567.5", value: "1,234,567.5" } },
    },
    {
      name: "defaultValue is formatted for id-ID",
      props: { "aria-label": "Amount", defaultValue: 1234567.5, locale: "id-ID" },
      query: { role: "spinbutton" },
      expected: { attributes: { "aria-valuenow": "1234567.5", value: "1.234.567,5" } },
    },
    {
      name: "formatOptions are honoured",
      props: {
        "aria-label": "Price",
        defaultValue: 1500,
        locale: "en-US",
        formatOptions: { style: "currency", currency: "USD" },
      },
      query: { role: "spinbutton" },
      expected: { attributes: { value: "$1,500.00" } },
    },
    {
      name: "min and max become the value bounds",
      props: { "aria-label": "Quantity", defaultValue: 5, min: 1, max: 10 },
      query: { role: "spinbutton" },
      expected: { attributes: { "aria-valuemin": "1", "aria-valuemax": "10" } },
    },
    {
      name: "the increase button is disabled at max",
      props: { "aria-label": "Quantity", defaultValue: 10, max: 10 },
      query: { role: "button", name: "Increase" },
      expected: { attributes: { disabled: "" } },
      parts: [{ query: { role: "button", name: "Decrease" }, absentAttributes: ["disabled"] }],
    },
    {
      name: "showControls false hides the steppers",
      props: { "aria-label": "Quantity", showControls: false },
      query: { role: "spinbutton" },
      expected: { classes: ["mild-number-input__field"] },
      parts: [
        {
          query: { selector: ".mild-number-input" },
          classes: ["mild-number-input"],
          absentClasses: ["mild-number-input--controls"],
        },
      ],
    },
    {
      name: "invalid flags the field",
      props: { "aria-label": "Quantity", invalid: true },
      query: { role: "spinbutton" },
      expected: { attributes: { "aria-invalid": "true" }, classes: ["mild-input--error"] },
    },
    {
      name: "disabled",
      props: { "aria-label": "Quantity", disabled: true },
      query: { role: "spinbutton" },
      expected: { attributes: { disabled: "" } },
      parts: [{ query: { role: "button", name: "Increase" }, attributes: { disabled: "" } }],
    },
    {
      name: "name submits the raw number through a hidden input",
      props: { "aria-label": "Amount", defaultValue: 1234.5, locale: "id-ID", name: "amount" },
      query: { selector: 'input[type="hidden"][name="amount"]' },
      expected: { attributes: { value: "1234.5" } },
    },
  ],
};

export default numberInputCases;
