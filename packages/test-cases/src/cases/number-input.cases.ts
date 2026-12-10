// Shared cases for <NumberInput /> (`aria-label` goes to the input)
import type { ComponentCases } from "../types";

export const numberInputCases: ComponentCases = {
  component: "NumberInput",
  cases: [
    {
      name: "default: an empty spinbutton with increase and decrease buttons",
      props: { "aria-label": "Quantity" },
      query: { role: "spinbutton", name: "Quantity" },
      expected: {
        classes: ["mild-number-input__field"],
        attributes: { inputmode: "decimal", autocomplete: "off" },
        absentAttributes: ["aria-valuenow"],
      },
      parts: [
        { query: { selector: ".mild-number-input" }, classes: ["mild-number-input--md"] },
        { query: { role: "button", name: "Increase" }, attributes: { tabindex: "-1" } },
        { query: { role: "button", name: "Decrease" }, attributes: { tabindex: "-1" } },
      ],
    },
    {
      name: "the value is written in the locale: 1500 is 1.500 in id-ID",
      props: { "aria-label": "Amount", defaultValue: 1500, locale: "id-ID" },
      query: { role: "spinbutton", name: "Amount" },
      expected: { attributes: { "aria-valuenow": "1500", "aria-valuetext": "1.500" } },
    },
    {
      name: "min and max",
      props: { "aria-label": "Quantity", defaultValue: 5, min: 0, max: 10 },
      query: { role: "spinbutton", name: "Quantity" },
      expected: { attributes: { "aria-valuemin": "0", "aria-valuemax": "10" } },
    },
    {
      name: "disabled",
      props: { "aria-label": "Quantity", disabled: true },
      query: { role: "spinbutton", name: "Quantity" },
      expected: { attributes: { disabled: "" } },
      parts: [{ query: { selector: ".mild-number-input" }, attributes: { "data-disabled": "" } }],
    },
  ],
};

export default numberInputCases;
