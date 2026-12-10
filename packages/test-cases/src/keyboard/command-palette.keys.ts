// Keyboard contract of <CommandPalette>: Ctrl+K (or ⌘K) opens it with focus in the search
// combobox and the first command active; the arrows move, typing filters (the first match is
// active), Enter runs the active command and closes; Escape clears the search, then closes.
import type { ComponentKeyboard } from "../types";
import { COMMANDS } from "../cases/command-palette.cases";

const input = { role: "combobox", name: "Search commands" };
const option = (name: string) => ({ role: "option", name });
const active = (name: string) => ({ activeDescendant: { owner: input, target: option(name) } });

export const commandPaletteKeys: ComponentKeyboard = {
  component: "CommandPalette",
  scenarios: [
    {
      name: "Ctrl+K opens it, the arrows move, typing filters, Enter runs and closes",
      props: { items: COMMANDS },
      handlers: ["onSelect", "onOpenChange"],
      steps: [
        {
          key: "Control+k",
          from: "start",
          expect: { focus: input, ...active("Go to dashboard"), lastCall: { onOpenChange: true } },
        },
        { key: "ArrowDown", expect: { focus: input, ...active("Go to settings") } },
        { key: "ArrowDown", expect: active("New file") },
        // The disabled command is skipped.
        { key: "ArrowDown", expect: active("New file") },
        { key: "p", expect: { state: [{ ...input, value: "p" }], ...active("Go to settings") } },
        {
          key: "Enter",
          expect: {
            focus: "body",
            lastCall: { onSelect: "settings", onOpenChange: false },
            calls: { onSelect: 1 },
          },
        },
      ],
    },
    {
      name: "⌘K opens it too; Escape clears the search, then closes",
      props: { items: COMMANDS },
      handlers: ["onOpenChange", "onSelect"],
      steps: [
        {
          key: "Meta+k",
          from: "start",
          expect: { focus: input, lastCall: { onOpenChange: true } },
        },
        { key: "n", expect: { state: [{ ...input, value: "n" }], ...active("Go to settings") } },
        { key: "Escape", expect: { focus: input, state: [{ ...input, value: "" }] } },
        {
          key: "Escape",
          expect: { focus: "body", lastCall: { onOpenChange: false }, calls: { onSelect: 0 } },
        },
      ],
    },
  ],
};

export default commandPaletteKeys;
