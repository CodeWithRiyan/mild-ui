import * as React from "react";
import { commandPaletteCases } from "@mild-ui/test-cases/command-palette";
import { runComponentCases } from "../../test-utils/run-cases";
import type { CommandItem } from "../../types";
import { CommandPalette, type CommandPaletteProps } from "./CommandPalette";

const COMMANDS: CommandItem[] = [
  { id: "new", label: "New file", group: "File", shortcut: "⌘N" },
  { id: "open", label: "Open file", group: "File", disabled: true },
  { id: "theme", label: "Toggle theme", group: "View" },
];

runComponentCases(commandPaletteCases, (c) => (
  <CommandPalette commands={COMMANDS} {...(c.props as Partial<CommandPaletteProps>)} />
));
