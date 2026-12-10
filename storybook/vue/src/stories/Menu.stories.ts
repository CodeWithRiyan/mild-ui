import type { Meta, StoryObj } from "@storybook/vue3";
import {
  Button,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  Text,
} from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof Menu> = {
  title: "Overlay/Menu",
  component: Menu,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A menu button and its menu (`role="menu"`), per the [WAI-ARIA APG menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/) and [menu](https://www.w3.org/WAI/ARIA/apg/patterns/menu/) patterns: Enter, Space and ArrowDown open it on the first item (ArrowUp on the last), ArrowDown / ArrowUp move and wrap, Home / End jump, typing moves to the next item starting with the typed text, Enter activates and closes, Space toggles checkbox and radio items in place, ArrowRight opens a submenu and ArrowLeft closes it, Escape closes the innermost menu, Tab closes and moves on. Items emit `select`; checkbox items take `v-model:checked`, radio groups `v-model`. Behaviour from `@mild-ui/primitives/menu`; keyboard contract: `packages/test-cases/src/keyboard/menu.keys.ts`, run on React and Vue.',
      },
    },
  },
  argTypes: {
    placement: {
      control: "select",
      options: ["bottom-start", "bottom", "bottom-end", "top-start", "right-start"],
    },
    loop: { control: "boolean" },
    "onUpdate:open": { action: "update:open" },
  },
  args: { placement: "bottom-start", loop: true },
};

export default meta;

type Story = StoryObj<typeof Menu>;

const components = {
  Button,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
  Text,
};

const editor = (extra: string) => `
  <div class="flex flex-col items-start gap-3">
    <Menu v-bind="args" ${extra}>
      <MenuTrigger><Button variant="outline">Actions</Button></MenuTrigger>
      <MenuContent>
        <MenuLabel>File</MenuLabel>
        <MenuItem shortcut="⌘R" @select="last = 'rename'">Rename</MenuItem>
        <MenuItem shortcut="⌘D" @select="last = 'duplicate'">Duplicate</MenuItem>
        <MenuSub>
          <MenuSubTrigger>Share</MenuSubTrigger>
          <MenuSubContent>
            <MenuItem @select="last = 'email'">Email</MenuItem>
            <MenuItem @select="last = 'copy link'">Copy link</MenuItem>
          </MenuSubContent>
        </MenuSub>
        <MenuSeparator />
        <MenuCheckboxItem v-model:checked="grid">Show grid</MenuCheckboxItem>
        <MenuRadioGroup v-model="size" label="Size">
          <MenuRadioItem value="small">Small</MenuRadioItem>
          <MenuRadioItem value="medium">Medium</MenuRadioItem>
          <MenuRadioItem value="large">Large</MenuRadioItem>
        </MenuRadioGroup>
        <MenuSeparator />
        <MenuItem destructive @select="last = 'delete'">Delete</MenuItem>
      </MenuContent>
    </Menu>
    <Text as="p" font-size="sm" color="muted">
      Last action: {{ last }}. Grid {{ grid ? "on" : "off" }}, size {{ size }}.
    </Text>
  </div>`;

const state = () => ({ grid: ref(true), size: ref("medium"), last: ref("nothing yet") });

export const Default: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args, ...state() }),
    template: editor(""),
  }),
};

/** Open: items, a submenu, a checkbox item, a radio group, a destructive item. */
export const Open: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args, ...state() }),
    template: `<div class="h-96">${editor("default-open")}</div>`,
  }),
};
