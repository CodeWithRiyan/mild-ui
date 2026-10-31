// Shared cases for <PinInput />
import type { ComponentCases } from "../types";

export const pinInputCases: ComponentCases = {
  component: "PinInput",
  cases: [
    {
      name: "default is a group of six numeric one-time-code cells",
      props: { "aria-label": "Verification code" },
      query: { role: "group", name: "Verification code" },
      parts: [
        {
          query: { role: "textbox", name: "Digit 1 of 6" },
          attributes: { autocomplete: "one-time-code", inputmode: "numeric", pattern: "[0-9]*" },
        },
        { query: { role: "textbox", name: "Digit 6 of 6" }, attributes: { type: "text" } },
      ],
    },
    {
      name: "length sets the number of cells",
      props: { "aria-label": "Code", length: 4 },
      query: { role: "textbox", name: "Digit 4 of 4" },
      expected: { attributes: { autocomplete: "one-time-code" } },
    },
    {
      name: "defaultValue fills the cells in order",
      props: { "aria-label": "Code", length: 4, defaultValue: "12" },
      query: { role: "textbox", name: "Digit 1 of 4" },
      expected: { attributes: { value: "1" } },
      parts: [
        { query: { role: "textbox", name: "Digit 2 of 4" }, attributes: { value: "2" } },
        { query: { role: "textbox", name: "Digit 3 of 4" }, attributes: { value: "" } },
      ],
    },
    {
      name: "alphanumeric codes use a text keypad",
      props: { "aria-label": "Code", type: "alphanumeric" },
      query: { role: "textbox", name: "Digit 1 of 6" },
      expected: { attributes: { inputmode: "text" }, absentAttributes: ["pattern"] },
    },
    {
      name: "mask hides the characters",
      props: { "aria-label": "Code", mask: true },
      query: { selector: 'input[type="password"]' },
      expected: { attributes: { autocomplete: "one-time-code" } },
    },
    {
      name: "disabled cells",
      props: { "aria-label": "Code", disabled: true },
      query: { role: "textbox", name: "Digit 1 of 6" },
      expected: { attributes: { disabled: "" } },
      parts: [{ query: { role: "group" }, attributes: { "data-disabled": "" } }],
    },
    {
      name: "invalid flags every cell",
      props: { "aria-label": "Code", invalid: true },
      query: { role: "textbox", name: "Digit 1 of 6" },
      expected: { attributes: { "aria-invalid": "true" }, classes: ["mild-input--error"] },
    },
    {
      name: "size sm adds the size class",
      props: { "aria-label": "Code", size: "sm" },
      query: { role: "group" },
      expected: { classes: ["mild-pin-input", "mild-pin-input--sm"] },
    },
    {
      name: "name submits the code through a hidden input",
      props: { "aria-label": "Code", defaultValue: "123", name: "otp" },
      query: { selector: 'input[type="hidden"][name="otp"]' },
      expected: { attributes: { value: "123" } },
    },
  ],
};

export default pinInputCases;
