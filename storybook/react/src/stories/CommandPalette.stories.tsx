import type { Meta, StoryObj } from "@storybook/react";
import { CommandPalette, type CommandItem } from "@mild-ui/react";

const COMMANDS: CommandItem[] = [
  { id: "new", label: "New file", group: "File", shortcut: "Ctrl N", keywords: ["create"] },
  { id: "open", label: "Open file", group: "File", shortcut: "Ctrl O" },
  { id: "theme", label: "Toggle dark theme", group: "View", keywords: ["appearance"] },
  { id: "locked", label: "Lock screen", group: "View", disabled: true },
  { id: "reload", label: "Reload window" },
];

const meta = {
  title: "Overlay/CommandPalette",
  component: CommandPalette,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "A searchable command list in a modal dialog, opened with Ctrl/Cmd+K. Dialog from `Dialog`, keyboard model from `@mild-ui/primitives/combobox`, ranking and shortcut from `/command-palette`. Tests: `packages/react/src/components/CommandPalette/CommandPalette.test.tsx`.",
      },
    },
  },
  argTypes: { commands: { control: false }, shortcut: { control: "text" } },
  args: { commands: COMMANDS, defaultOpen: true },
} satisfies Meta<typeof CommandPalette>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Empty = { args: { commands: [] } } satisfies Story;

export const Loading = { args: { commands: [], loading: true } } satisfies Story;

export const ErrorState = { args: { commands: [], error: true } } satisfies Story;
