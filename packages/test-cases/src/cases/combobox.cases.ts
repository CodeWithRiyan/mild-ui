// Shared cases for <Combobox /> (named "Fruit"; options Apple, Banana, Cherry)
import type { ComponentCases } from "../types";

export const comboboxCases: ComponentCases = {
  component: "Combobox",
  cases: [
    {
      name: "closed: a combobox that announces a listbox popup",
      props: {},
      query: { role: "combobox", name: "Fruit" },
      expected: {
        classes: ["mild-combobox__input"],
        attributes: {
          "aria-expanded": "false",
          "aria-haspopup": "listbox",
          "aria-autocomplete": "list",
          type: "text",
        },
        absentAttributes: ["aria-controls", "aria-invalid"],
      },
    },
    {
      name: "open: renders the options in a named listbox the input controls",
      props: { defaultOpen: true },
      query: { role: "listbox", name: "Fruit" },
      expected: { text: "Apple" },
      parts: [
        { query: { role: "combobox", name: "Fruit" }, attributes: { "aria-expanded": "true" } },
        { query: { role: "option", name: "Apple" }, classes: ["mild-combobox__option"] },
      ],
    },
    {
      name: "defaultValue fills the input with the option label and marks it selected",
      props: { defaultValue: "cherry", defaultOpen: true },
      query: { role: "combobox", name: "Fruit" },
      parts: [
        { query: { role: "option", name: "Cherry" }, attributes: { "aria-selected": "true" } },
      ],
    },
    {
      name: "size and invalid map onto the field",
      props: { size: "sm", invalid: true },
      query: { selector: ".mild-combobox" },
      expected: { classes: ["mild-combobox--sm", "mild-combobox--invalid"] },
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

export default comboboxCases;
