import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Button, CommandPalette, Kbd, Text } from "@mild-ui/react";

const COMMANDS = [
  { value: "dashboard", label: "Go to dashboard", group: "Navigation" },
  { value: "settings", label: "Go to settings", group: "Navigation", keywords: ["preferences"] },
  { value: "profile", label: "Go to profile", group: "Navigation" },
  { value: "new-file", label: "New file", group: "Actions", shortcut: "N" },
  { value: "share", label: "Share", group: "Actions", shortcut: "S" },
  { value: "delete", label: "Delete file", group: "Actions", disabled: true },
];

const meta = {
  title: "Components/CommandPalette",
  component: CommandPalette,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "A dialog to find and run a command: Ctrl+K or ⌘K opens it with focus in a search combobox over the grouped commands (the first match is active). The arrows move, typing filters, Enter runs the command and closes; Escape clears the search, then closes; focus returns where it was. Built from `@mild-ui/primitives/dialog`, `./combobox` (inline) and `./hotkey`; keyboard contract: `packages/test-cases/src/keyboard/command-palette.keys.ts`.",
      },
    },
  },
  args: { items: COMMANDS },
} satisfies Meta<typeof CommandPalette>;

export default meta;

type Story = StoryObj<typeof meta>;

function Demo({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [ran, setRan] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-start gap-3 p-6">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open the command palette
      </Button>
      <Text as="p" fontSize="sm" color="muted">
        Or press <Kbd>Ctrl</Kbd> <Kbd>K</Kbd> (<Kbd>⌘</Kbd> <Kbd>K</Kbd> on a Mac). Last run:{" "}
        {ran ?? "none"}
      </Text>
      <CommandPalette items={COMMANDS} open={open} onOpenChange={setOpen} onSelect={setRan} />
    </div>
  );
}

export const Default = {
  render: () => <Demo />,
} satisfies Story;

/** Open, the first command active. */
export const Open = {
  render: () => <Demo defaultOpen />,
} satisfies Story;
