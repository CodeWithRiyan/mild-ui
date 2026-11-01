// Shared cases for <CommandPalette /> (open; commands "New file" and "Open file" in File, "Toggle theme" in View)
import type { ComponentCases } from "../types";

export const commandPaletteCases: ComponentCases = {
  component: "CommandPalette",
  cases: [
    {
      name: "open: a modal dialog with a search combobox over a listbox",
      props: { open: true },
      query: { role: "dialog", name: "Command palette" },
      expected: {
        classes: ["mild-modal-content", "mild-command-palette"],
        attributes: { "aria-modal": "true" },
      },
      parts: [
        {
          query: { role: "combobox", name: "Command palette" },
          attributes: { "aria-expanded": "true", "aria-autocomplete": "list" },
        },
        { query: { role: "listbox", name: "Command palette" } },
      ],
    },
    {
      name: "commands are grouped under named headings and the first is highlighted",
      props: { open: true },
      query: { role: "group", name: "File" },
      expected: { text: "FileNew file" },
      parts: [
        { query: { role: "group", name: "View" }, text: "ViewToggle theme" },
        { query: { selector: '[data-active="true"]' }, text: "New file" },
      ],
    },
    {
      name: "a shortcut hint is shown at the end of the row",
      props: { open: true },
      query: { selector: ".mild-command-palette__shortcut" },
      expected: { text: "⌘N" },
    },
    {
      name: "a disabled command is marked aria-disabled",
      props: { open: true },
      query: { role: "option", name: "Open file" },
      expected: { attributes: { "aria-disabled": "true" } },
    },
    {
      name: "no commands shows the empty message",
      props: { open: true, commands: [] },
      query: { selector: ".mild-command-palette__status" },
      expected: { text: "No results" },
    },
    {
      name: "loading shows the loading message and marks the list busy",
      props: { open: true, commands: [], loading: true },
      query: { selector: ".mild-command-palette__status" },
      expected: { text: "Loading…" },
      parts: [{ query: { role: "listbox" }, attributes: { "aria-busy": "true" } }],
    },
    {
      name: "error shows the error message",
      props: { open: true, commands: [], error: true },
      query: { selector: ".mild-command-palette__status" },
      expected: {
        classes: ["mild-command-palette__status--error"],
        text: "Could not load the commands",
      },
    },
  ],
};

export default commandPaletteCases;
