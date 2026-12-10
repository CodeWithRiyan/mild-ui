// Shared cases for <CommandPalette /> (a dialog holding a combobox whose listbox of grouped
// commands is always shown; Ctrl+K / ⌘K opens it)
import type { ComponentCases } from "../types";

export const COMMANDS = [
  { value: "dashboard", label: "Go to dashboard", group: "Navigation" },
  { value: "settings", label: "Go to settings", group: "Navigation", keywords: ["preferences"] },
  { value: "new-file", label: "New file", group: "Actions", shortcut: "N" },
  { value: "delete", label: "Delete file", group: "Actions", disabled: true },
];

export const commandPaletteCases: ComponentCases = {
  component: "CommandPalette",
  cases: [
    {
      name: "open: a modal dialog with a search combobox and grouped results",
      props: { items: COMMANDS, defaultOpen: true },
      query: { role: "dialog", name: "Command palette" },
      expected: { classes: ["mild-command-palette"], attributes: { "aria-modal": "true" } },
      parts: [
        {
          query: { role: "combobox", name: "Search commands" },
          classes: ["mild-command-palette__input"],
          attributes: { "aria-expanded": "true", "aria-autocomplete": "list" },
        },
        {
          query: { role: "listbox", name: "Commands" },
          classes: ["mild-command-palette__listbox"],
        },
        { query: { role: "group", name: "Navigation" }, classes: ["mild-command-palette__group"] },
        { query: { role: "group", name: "Actions" } },
        {
          query: { role: "option", name: "New file" },
          classes: ["mild-command-palette__option"],
        },
        { query: { role: "option", name: "Delete file" }, attributes: { "aria-disabled": "true" } },
        { query: { selector: ".mild-command-palette__shortcut" }, text: "N" },
      ],
    },
    {
      name: "a label and placeholder of your own",
      props: {
        items: COMMANDS,
        defaultOpen: true,
        label: "Quick actions",
        placeholder: "What do you need?",
      },
      query: { role: "dialog", name: "Quick actions" },
      parts: [
        {
          query: { role: "combobox", name: "Search commands" },
          attributes: { placeholder: "What do you need?" },
        },
      ],
    },
  ],
};

export default commandPaletteCases;
