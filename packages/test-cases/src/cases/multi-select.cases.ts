// Shared cases for <MultiSelect /> (named "Fruit"; options Apple, Banana, Cherry)
import type { ComponentCases } from "../types";

export const multiSelectCases: ComponentCases = {
  component: "MultiSelect",
  cases: [
    {
      name: "closed: a combobox that announces a listbox popup",
      props: {},
      query: { role: "combobox", name: "Fruit" },
      expected: {
        classes: ["mild-multi-select__input"],
        attributes: { "aria-expanded": "false", "aria-haspopup": "listbox", type: "text" },
        absentAttributes: ["aria-controls", "aria-invalid"],
      },
    },
    {
      name: "open: a multi-selectable listbox of the options",
      props: { defaultOpen: true },
      query: { role: "listbox", name: "Fruit" },
      expected: { attributes: { "aria-multiselectable": "true" }, text: "Apple" },
      parts: [{ query: { role: "option", name: "Banana" }, classes: ["mild-combobox__option"] }],
    },
    {
      name: "defaultValue shows a chip per value and marks the options selected",
      props: { defaultValue: ["apple", "cherry"], defaultOpen: true },
      query: { selector: ".mild-multi-select__chips" },
      expected: { text: "Apple" },
      parts: [
        { query: { role: "button", name: "Remove Cherry" } },
        { query: { role: "option", name: "Apple" }, attributes: { "aria-selected": "true" } },
        { query: { role: "option", name: "Banana" }, attributes: { "aria-selected": "false" } },
      ],
    },
    {
      name: "size and invalid map onto the field",
      props: { size: "sm", invalid: true },
      query: { selector: ".mild-multi-select" },
      expected: { classes: ["mild-multi-select--sm", "mild-multi-select--invalid"] },
      parts: [
        { query: { role: "combobox", name: "Fruit" }, attributes: { "aria-invalid": "true" } },
      ],
    },
    {
      name: "disabled disables the input and the toggle",
      props: { disabled: true },
      query: { role: "combobox", name: "Fruit" },
      expected: { attributes: { disabled: "" } },
      parts: [{ query: { role: "button", name: "Toggle options" }, attributes: { disabled: "" } }],
    },
    {
      name: "an empty option list shows the empty message",
      props: { defaultOpen: true, options: [] },
      query: { selector: ".mild-combobox__status" },
      expected: { text: "No results" },
    },
    {
      name: "loading shows the loading message and marks the list busy",
      props: { defaultOpen: true, options: [], loading: true },
      query: { selector: ".mild-combobox__status" },
      expected: { text: "Loading…" },
      parts: [{ query: { role: "listbox" }, attributes: { "aria-busy": "true" } }],
    },
    {
      name: "error shows the error message",
      props: { defaultOpen: true, options: [], error: true },
      query: { selector: ".mild-combobox__status" },
      expected: { classes: ["mild-combobox__status--error"], text: "Could not load the options" },
    },
  ],
};

export default multiSelectCases;
