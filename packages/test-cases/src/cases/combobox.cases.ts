// Shared cases for <Combobox /> (a text input with role="combobox" and a popup listbox of
// suggestions, filtered as you type; `aria-label` goes to the input)
import type { ComponentCases } from "../types";

export const FRUITS = [
  { value: "apple", label: "Apple" },
  { value: "apricot", label: "Apricot" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "durian", label: "Durian", disabled: true },
];

export const GROCERIES = [
  { value: "apple", label: "Apple", group: "Fruit" },
  { value: "banana", label: "Banana", group: "Fruit" },
  { value: "carrot", label: "Carrot", group: "Vegetables" },
];

export const comboboxCases: ComponentCases = {
  component: "Combobox",
  cases: [
    {
      name: "default: a collapsed combobox with list autocomplete, controlling a hidden listbox",
      props: { "aria-label": "Fruit", options: FRUITS },
      query: { role: "combobox", name: "Fruit" },
      expected: {
        classes: ["mild-combobox__input"],
        attributes: { "aria-autocomplete": "list", "aria-expanded": "false", autocomplete: "off" },
        absentAttributes: ["aria-activedescendant", "aria-invalid"],
      },
      parts: [
        { query: { selector: ".mild-combobox" }, classes: ["mild-combobox--md"] },
        { query: { selector: ".mild-combobox__content" }, attributes: { hidden: "" } },
        {
          query: { selector: ".mild-combobox__trigger" },
          attributes: {
            tabindex: "-1",
            "aria-label": "Show suggestions",
            "aria-expanded": "false",
          },
        },
        {
          query: { selector: '[role="listbox"]' },
          classes: ["mild-combobox__listbox"],
          attributes: { "aria-label": "Fruit" },
        },
      ],
    },
    {
      name: "a value shows its label and is the selected option",
      props: { "aria-label": "Fruit", options: FRUITS, defaultValue: "banana" },
      query: { role: "combobox", name: "Fruit" },
      expected: { value: "Banana" },
      parts: [
        {
          query: { selector: '[role="option"][data-value="banana"]' },
          classes: ["mild-combobox__option"],
          attributes: { "aria-selected": "true" },
        },
        {
          query: { selector: '[role="option"][data-value="durian"]' },
          attributes: { "aria-disabled": "true", "aria-selected": "false" },
        },
      ],
    },
    {
      name: "open: the listbox and its groups are shown",
      props: { "aria-label": "Groceries", options: GROCERIES, defaultOpen: true },
      query: { role: "combobox", name: "Groceries" },
      expected: { attributes: { "aria-expanded": "true" } },
      parts: [
        { query: { role: "listbox", name: "Groceries" } },
        { query: { role: "group", name: "Vegetables" }, classes: ["mild-combobox__group"] },
        { query: { role: "option", name: "Carrot" }, attributes: { "aria-selected": "false" } },
      ],
    },
    {
      name: "disabled, invalid and a size",
      props: { "aria-label": "Fruit", options: FRUITS, disabled: true, invalid: true, size: "lg" },
      query: { role: "combobox", name: "Fruit" },
      expected: { attributes: { disabled: "", "aria-invalid": "true" } },
      parts: [
        {
          query: { selector: ".mild-combobox" },
          classes: ["mild-combobox--lg"],
          attributes: { "data-disabled": "", "data-invalid": "" },
        },
      ],
    },
  ],
};

export default comboboxCases;
