// Shared cases for <MultiSelect /> (a combobox of several values, shown as removable tags;
// `aria-label` goes to the input)
import type { ComponentCases } from "../types";
import { FRUITS } from "./combobox.cases";

export const multiSelectCases: ComponentCases = {
  component: "MultiSelect",
  cases: [
    {
      name: "default: a combobox whose listbox is multi-selectable",
      props: { "aria-label": "Fruits", options: FRUITS },
      query: { role: "combobox", name: "Fruits" },
      expected: {
        classes: ["mild-multi-select__input"],
        attributes: { "aria-autocomplete": "list", "aria-expanded": "false" },
      },
      parts: [
        { query: { selector: ".mild-multi-select" }, classes: ["mild-multi-select--md"] },
        {
          query: { selector: '[role="listbox"]' },
          attributes: { "aria-multiselectable": "true", "aria-label": "Fruits" },
        },
      ],
    },
    {
      name: "the values are removable tags, and selected options",
      props: { "aria-label": "Fruits", options: FRUITS, defaultValue: ["apple", "cherry"] },
      query: { role: "combobox", name: "Fruits" },
      parts: [
        { query: { role: "list", name: "Selected" }, classes: ["mild-multi-select__tags"] },
        { query: { role: "button", name: "Remove Apple" } },
        { query: { role: "button", name: "Remove Cherry" } },
        {
          query: { selector: '[role="option"][data-value="cherry"]' },
          attributes: { "aria-selected": "true" },
        },
        {
          query: { selector: '[role="option"][data-value="banana"]' },
          attributes: { "aria-selected": "false" },
        },
      ],
    },
    {
      name: "disabled: no way to remove a value either",
      props: { "aria-label": "Fruits", options: FRUITS, defaultValue: ["apple"], disabled: true },
      query: { role: "combobox", name: "Fruits" },
      expected: { attributes: { disabled: "" } },
      parts: [
        { query: { selector: ".mild-multi-select" }, attributes: { "data-disabled": "" } },
        { query: { selector: ".mild-tag__close" }, attributes: { disabled: "" } },
      ],
    },
  ],
};

export default multiSelectCases;
