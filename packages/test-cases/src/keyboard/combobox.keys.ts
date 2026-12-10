// Keyboard contract of <Combobox> (the APG combobox pattern, list autocomplete): focus stays in
// the input; Down Arrow opens the listbox on the first option and moves, Up Arrow moves back
// (and opens on the last option), the active option is the input's aria-activedescendant, Enter
// picks it and closes, typing filters, Escape closes the listbox and then clears the input.
import type { ComponentKeyboard } from "../types";
import { FRUITS } from "../cases/combobox.cases";

const input = { role: "combobox", name: "Fruit" };
const option = (name: string) => ({ role: "option", name });
const active = (name: string) => ({ activeDescendant: { owner: input, target: option(name) } });
const expanded = (value: "true" | "false") => ({
  ...input,
  attributes: { "aria-expanded": value },
});

export const comboboxKeys: ComponentKeyboard = {
  component: "Combobox",
  scenarios: [
    {
      name: "arrows move the active option with focus in the input; Enter picks; typing filters",
      props: { "aria-label": "Fruit", options: FRUITS },
      handlers: ["onValueChange"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: input, state: [expanded("false")] } },
        {
          key: "ArrowDown",
          expect: { focus: input, state: [expanded("true")], ...active("Apple") },
        },
        { key: "ArrowDown", expect: { focus: input, ...active("Apricot") } },
        { key: "ArrowUp", expect: active("Apple") },
        {
          key: "Enter",
          expect: {
            focus: input,
            state: [{ ...expanded("false"), value: "Apple" }],
            lastCall: { onValueChange: "apple" },
          },
        },
        { key: "Escape", expect: { focus: input, state: [{ ...input, value: "" }] } },
        {
          key: "b",
          expect: {
            state: [
              {
                ...input,
                value: "b",
                attributes: { "aria-expanded": "true", "aria-activedescendant": null },
              },
            ],
          },
        },
        { key: "ArrowDown", expect: active("Banana") },
        {
          key: "Enter",
          expect: {
            state: [{ ...expanded("false"), value: "Banana" }],
            lastCall: { onValueChange: "banana" },
            calls: { onValueChange: 2 },
          },
        },
      ],
    },
    {
      name: "Up Arrow opens on the last enabled option; Escape closes and keeps the text",
      props: { "aria-label": "Fruit", options: FRUITS },
      handlers: ["onValueChange"],
      steps: [
        { key: "ArrowUp", from: input, expect: { state: [expanded("true")], ...active("Cherry") } },
        { key: "Escape", expect: { focus: input, state: [expanded("false")] } },
        { key: "c", expect: { state: [{ ...expanded("true"), value: "c" }] } },
        { key: "ArrowDown", expect: active("Apricot") },
        { key: "ArrowDown", expect: active("Cherry") },
        {
          key: "Escape",
          expect: { state: [{ ...expanded("false"), value: "c" }], calls: { onValueChange: 0 } },
        },
      ],
    },
    {
      name: "allowCustomValue: Enter with no active option keeps the typed text",
      props: { "aria-label": "Fruit", options: FRUITS, allowCustomValue: true },
      handlers: ["onValueChange"],
      steps: [
        { key: "k", from: input, expect: { state: [{ ...input, value: "k" }] } },
        { key: "i", expect: { state: [{ ...input, value: "ki" }] } },
        {
          key: "Enter",
          expect: {
            focus: input,
            state: [{ ...expanded("false"), value: "ki" }],
            lastCall: { onValueChange: "ki" },
          },
        },
      ],
    },
  ],
};

export default comboboxKeys;
