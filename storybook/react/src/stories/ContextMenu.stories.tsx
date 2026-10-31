import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { ContextMenu, MenuItem, MenuLabel, MenuSeparator, MenuSub } from "@mild-ui/react";

const region = (
  <div
    className="flex h-40 w-80 items-center justify-center rounded-md border border-dashed"
    role="group"
    aria-label="Canvas"
  >
    Right-click here, or focus and press Shift+F10
  </div>
);

const meta = {
  title: "Overlay/ContextMenu",
  component: ContextMenu,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A menu at the pointer. Right-click opens it where you clicked; the keyboard opens it at the region with Shift+F10 or the Menu key. It behaves like `Menu` (same parts, arrows, type-ahead, submenus) and returns focus to the region on close. Tests: `packages/react/src/components/ContextMenu/ContextMenu.test.tsx`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    trigger: { control: false },
    children: { control: false },
  },
  args: { label: "Canvas actions", trigger: region, children: null },
} satisfies Meta<typeof ContextMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <ContextMenu {...args}>
      <MenuItem>Cut</MenuItem>
      <MenuItem>Copy</MenuItem>
      <MenuItem>Paste</MenuItem>
      <MenuSeparator />
      <MenuSub label="Arrange">
        <MenuItem>Bring to front</MenuItem>
        <MenuItem>Send to back</MenuItem>
      </MenuSub>
    </ContextMenu>
  ),
} satisfies Story;

export const Empty = {
  render: (args) => (
    <ContextMenu {...args} defaultOpen>
      <MenuItem disabled>No actions available</MenuItem>
    </ContextMenu>
  ),
} satisfies Story;

export const Loading = {
  render: (args) => (
    <ContextMenu {...args} defaultOpen>
      <MenuItem disabled aria-busy="true">
        Loading actions
      </MenuItem>
    </ContextMenu>
  ),
} satisfies Story;

export const ErrorState = {
  render: (args) => (
    <ContextMenu {...args} defaultOpen>
      <MenuLabel>Could not load actions</MenuLabel>
      <MenuItem>Try again</MenuItem>
    </ContextMenu>
  ),
} satisfies Story;
