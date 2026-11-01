import type { Meta, StoryObj } from "@storybook/vue3";
import { CommandPalette, type CommandItem } from "@mild-ui/vue";

const COMMANDS: CommandItem[] = [
  { id: "new", label: "New file", group: "File", shortcut: "Ctrl N", keywords: ["create"] },
  { id: "open", label: "Open file", group: "File", shortcut: "Ctrl O" },
  { id: "theme", label: "Toggle dark theme", group: "View", keywords: ["appearance"] },
  { id: "locked", label: "Lock screen", group: "View", disabled: true },
  { id: "reload", label: "Reload window" },
];

const meta: Meta<typeof CommandPalette> = {
  title: "Overlay/CommandPalette",
  component: CommandPalette,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "A searchable command list in a modal dialog, opened with Ctrl/Cmd+K. Dialog from `Dialog`, keyboard model from `@mild-ui/primitives/combobox`, ranking and shortcut from `/command-palette`. Tests: `packages/vue/src/components/CommandPalette/CommandPalette.test.ts`.",
      },
    },
  },
  argTypes: { shortcut: { control: "text" } },
  args: { commands: COMMANDS, defaultOpen: true },
};

export default meta;

type Story = StoryObj<typeof CommandPalette>;

export const Default: Story = {};

export const Empty: Story = { args: { commands: [] } };

export const Loading: Story = { args: { commands: [], loading: true } };

export const ErrorState: Story = { args: { commands: [], error: true } };
