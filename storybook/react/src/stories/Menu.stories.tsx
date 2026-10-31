import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  Button,
  Menu,
  MenuCheckboxItem,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
} from "@mild-ui/react";

const meta = {
  title: "Overlay/Menu",
  component: Menu,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A dropdown menu button and menu ([APG menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/), [APG menu](https://www.w3.org/WAI/ARIA/apg/patterns/menu/)). Arrow keys move and wrap, typing jumps to an item, Right Arrow opens a submenu, Escape closes one level, Tab closes the menu. Parts: `MenuItem`, `MenuCheckboxItem`, `MenuRadioGroup` + `MenuRadioItem`, `MenuLabel`, `MenuSeparator`, `MenuSub`. Behaviour from `@mild-ui/primitives/menu`; tests: `packages/react/src/components/Menu/Menu.test.tsx` and `Menu.keyboard.test.tsx`.",
      },
    },
  },
  argTypes: {
    placement: {
      control: "select",
      options: ["bottom-start", "bottom-end", "top-start", "right-start"],
    },
    size: { control: "select", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    trigger: { control: false },
    children: { control: false },
  },
  args: {
    label: "File actions",
    trigger: <Button variant="outline">Actions</Button>,
    children: null,
  },
} satisfies Meta<typeof Menu>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <Menu {...args}>
      <MenuLabel>Edit</MenuLabel>
      <MenuItem shortcut="Ctrl+X">Cut</MenuItem>
      <MenuItem shortcut="Ctrl+C">Copy</MenuItem>
      <MenuItem disabled>Paste</MenuItem>
      <MenuSeparator />
      <MenuSub label="Share">
        <MenuItem>Email</MenuItem>
        <MenuItem>Copy link</MenuItem>
      </MenuSub>
      <MenuSeparator />
      <MenuItem variant="danger">Delete</MenuItem>
    </Menu>
  ),
} satisfies Story;

export const Checkable = {
  render: (args) => (
    <Menu {...args} label="View options">
      <MenuCheckboxItem defaultChecked keepOpen>
        Show grid
      </MenuCheckboxItem>
      <MenuCheckboxItem keepOpen>Show rulers</MenuCheckboxItem>
      <MenuSeparator />
      <MenuRadioGroup defaultValue="name" aria-label="Sort by">
        <MenuRadioItem value="name" keepOpen>
          Name
        </MenuRadioItem>
        <MenuRadioItem value="date" keepOpen>
          Date
        </MenuRadioItem>
      </MenuRadioGroup>
    </Menu>
  ),
} satisfies Story;

export const Empty = {
  render: (args) => (
    <Menu {...args} defaultOpen>
      <MenuItem disabled>No actions available</MenuItem>
    </Menu>
  ),
} satisfies Story;

export const Loading = {
  render: (args) => (
    <Menu {...args} defaultOpen>
      <MenuItem disabled aria-busy="true">
        Loading actions
      </MenuItem>
    </Menu>
  ),
} satisfies Story;

export const ErrorState = {
  render: (args) => (
    <Menu {...args} defaultOpen>
      <MenuLabel>Could not load actions</MenuLabel>
      <MenuItem>Try again</MenuItem>
    </Menu>
  ),
} satisfies Story;
