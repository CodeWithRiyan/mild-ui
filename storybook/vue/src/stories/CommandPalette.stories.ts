import type { Meta, StoryObj } from "@storybook/vue3";
import { Button, CommandPalette, Kbd, Text } from "@mild-ui/vue";
import { ref } from "vue";

const COMMANDS = [
  { value: "dashboard", label: "Go to dashboard", group: "Navigation" },
  { value: "settings", label: "Go to settings", group: "Navigation", keywords: ["preferences"] },
  { value: "profile", label: "Go to profile", group: "Navigation" },
  { value: "new-file", label: "New file", group: "Actions", shortcut: "N" },
  { value: "share", label: "Share", group: "Actions", shortcut: "S" },
  { value: "delete", label: "Delete file", group: "Actions", disabled: true },
];

const meta: Meta<typeof CommandPalette> = {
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
};

export default meta;

type Story = StoryObj<typeof CommandPalette>;

const demo = (defaultOpen: boolean) => () => ({
  components: { Button, CommandPalette, Kbd, Text },
  setup: () => ({ commands: COMMANDS, open: ref(defaultOpen), ran: ref<string | null>(null) }),
  template: `
    <div class="flex flex-col items-start gap-3 p-6">
      <Button variant="outline" @click="open = true">Open the command palette</Button>
      <Text as="p" font-size="sm" color="muted">
        Or press <Kbd>Ctrl</Kbd> <Kbd>K</Kbd> (<Kbd>⌘</Kbd> <Kbd>K</Kbd> on a Mac). Last run: {{ ran ?? "none" }}
      </Text>
      <CommandPalette v-model:open="open" :items="commands" @select="ran = $event" />
    </div>
  `,
});

export const Default: Story = { render: demo(false) };

/** Open, the first command active. */
export const Open: Story = { render: demo(true) };
