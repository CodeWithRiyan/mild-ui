// Keyboard contract of <Select> (APG select-only combobox): the trigger is a tab stop; Arrow
// Down opens the listbox and moves focus into it; arrows move the active option; Enter picks it,
// closes and returns focus to the trigger; Escape closes without changing the value.
import type { ComponentKeyboard } from "../types";

const options = [
  { value: "us", label: "United States" },
  { value: "ca", label: "Canada" },
  { value: "mx", label: "Mexico" },
];
const trigger = { role: "combobox", name: "Country" };
const listbox = { role: "listbox" };

export const selectKeys: ComponentKeyboard = {
  component: "Select",
  scenarios: [
    {
      name: "ArrowDown opens, arrows move, Enter picks and closes",
      props: { options, "aria-label": "Country", placeholder: "Pick a country" },
      steps: [
        {
          key: "Tab",
          from: "start",
          expect: {
            focus: trigger,
            state: [{ ...trigger, attributes: { "aria-expanded": "false" } }],
          },
        },
        {
          key: "ArrowDown",
          expect: {
            focus: listbox,
            state: [{ ...trigger, attributes: { "aria-expanded": "true" } }],
          },
        },
        {
          key: "ArrowDown",
          expect: {
            activeDescendant: { owner: listbox, target: { role: "option", name: "United States" } },
          },
        },
        {
          key: "ArrowDown",
          expect: {
            activeDescendant: { owner: listbox, target: { role: "option", name: "Canada" } },
          },
        },
        {
          key: "Enter",
          expect: {
            focus: trigger,
            state: [{ ...trigger, attributes: { "aria-expanded": "false" }, text: "Canada" }],
          },
        },
      ],
    },
    {
      name: "Escape closes and keeps the value",
      props: { options, "aria-label": "Country", defaultValue: "mx" },
      steps: [
        { key: "Enter", from: trigger, expect: { focus: listbox } },
        {
          key: "ArrowUp",
          expect: {
            activeDescendant: { owner: listbox, target: { role: "option", name: "Canada" } },
          },
        },
        {
          key: "Escape",
          expect: {
            focus: trigger,
            state: [{ ...trigger, attributes: { "aria-expanded": "false" }, text: "Mexico" }],
          },
        },
      ],
    },
  ],
};

export default selectKeys;
