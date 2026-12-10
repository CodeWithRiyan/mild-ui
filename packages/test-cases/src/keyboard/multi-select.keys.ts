// Keyboard contract of <MultiSelect>: the combobox keys (focus stays in the input, the arrows
// move the active option), Enter toggles the active option and leaves the listbox open, Escape
// closes it, Backspace in the empty input removes the last value. The values' tags come first in
// the tab order, each with its "Remove" button.
import type { ComponentKeyboard } from "../types";
import { FRUITS } from "../cases/combobox.cases";

const input = { role: "combobox", name: "Fruits" };
const option = (name: string) => ({ role: "option", name });
const active = (name: string) => ({ activeDescendant: { owner: input, target: option(name) } });

export const multiSelectKeys: ComponentKeyboard = {
  component: "MultiSelect",
  scenarios: [
    {
      name: "Enter toggles and keeps it open; Backspace in the empty input removes the last",
      props: { "aria-label": "Fruits", options: FRUITS, defaultValue: ["apple"] },
      handlers: ["onValueChange"],
      steps: [
        { key: "Tab", from: "start", expect: { focus: { role: "button", name: "Remove Apple" } } },
        { key: "Tab", expect: { focus: input } },
        { key: "ArrowDown", expect: { focus: input, ...active("Apple") } },
        { key: "ArrowDown", expect: active("Apricot") },
        {
          key: "Enter",
          expect: {
            focus: input,
            state: [
              { ...input, attributes: { "aria-expanded": "true" } },
              { ...option("Apricot"), attributes: { "aria-selected": "true" } },
              { role: "button", name: "Remove Apricot" },
            ],
            lastCall: { onValueChange: ["apple", "apricot"] },
            ...active("Apricot"),
          },
        },
        {
          key: "Enter",
          expect: {
            state: [{ ...option("Apricot"), attributes: { "aria-selected": "false" } }],
            lastCall: { onValueChange: ["apple"] },
          },
        },
        {
          key: "Escape",
          expect: { state: [{ ...input, attributes: { "aria-expanded": "false" } }] },
        },
        { key: "Backspace", expect: { focus: input, lastCall: { onValueChange: [] } } },
      ],
    },
  ],
};

export default multiSelectKeys;
