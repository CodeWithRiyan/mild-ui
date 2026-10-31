import type { Meta, StoryObj } from "@storybook/vue3";
import { ContextMenu, MenuItem, MenuLabel, MenuSeparator, MenuSub } from "@mild-ui/vue";

const meta: Meta<typeof ContextMenu> = {
  title: "Overlay/ContextMenu",
  component: ContextMenu,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A menu at the pointer. Right-click opens it where you clicked; the keyboard opens it at the region with Shift+F10 or the Menu key. It behaves like `Menu` (same parts, arrows, type-ahead, submenus) and returns focus to the region on close. Tests: `packages/vue/src/components/ContextMenu/ContextMenu.test.ts`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
  },
  args: { label: "Canvas actions" },
};

export default meta;

type Story = StoryObj<typeof ContextMenu>;

const components = { ContextMenu, MenuItem, MenuLabel, MenuSeparator, MenuSub };
const trigger = `<template #trigger>
  <div class="flex h-40 w-80 items-center justify-center rounded-md border border-dashed" role="group" aria-label="Canvas">
    Right-click here, or focus and press Shift+F10
  </div>
</template>`;

export const Default: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `
      <ContextMenu v-bind="args">
        ${trigger}
        <MenuItem>Cut</MenuItem>
        <MenuItem>Copy</MenuItem>
        <MenuItem>Paste</MenuItem>
        <MenuSeparator />
        <MenuSub label="Arrange">
          <MenuItem>Bring to front</MenuItem>
          <MenuItem>Send to back</MenuItem>
        </MenuSub>
      </ContextMenu>`,
  }),
};

export const Empty: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `<ContextMenu v-bind="args" default-open>${trigger}<MenuItem disabled>No actions available</MenuItem></ContextMenu>`,
  }),
};

export const Loading: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `<ContextMenu v-bind="args" default-open>${trigger}<MenuItem disabled aria-busy="true">Loading actions</MenuItem></ContextMenu>`,
  }),
};

export const ErrorState: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `
      <ContextMenu v-bind="args" default-open>
        ${trigger}
        <MenuLabel>Could not load actions</MenuLabel>
        <MenuItem>Try again</MenuItem>
      </ContextMenu>`,
  }),
};
