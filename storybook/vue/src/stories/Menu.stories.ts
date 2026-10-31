import type { Meta, StoryObj } from "@storybook/vue3";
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
} from "@mild-ui/vue";

const meta: Meta<typeof Menu> = {
  title: "Overlay/Menu",
  component: Menu,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A dropdown menu button and menu ([APG menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/), [APG menu](https://www.w3.org/WAI/ARIA/apg/patterns/menu/)). Arrow keys move and wrap, typing jumps to an item, Right Arrow opens a submenu, Escape closes one level, Tab closes the menu. Parts: `MenuItem`, `MenuCheckboxItem`, `MenuRadioGroup` + `MenuRadioItem`, `MenuLabel`, `MenuSeparator`, `MenuSub`. Behaviour from `@mild-ui/primitives/menu`; tests: `packages/vue/src/components/Menu/Menu.test.ts` and `Menu.keyboard.test.ts`.",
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
  },
  args: { label: "File actions" },
};

export default meta;

type Story = StoryObj<typeof Menu>;

const components = {
  Menu,
  Button,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuSub,
  MenuCheckboxItem,
  MenuRadioGroup,
  MenuRadioItem,
};
const trigger = '<template #trigger><Button variant="outline">Actions</Button></template>';

export const Default: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `
      <Menu v-bind="args">
        ${trigger}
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
      </Menu>`,
  }),
};

export const Checkable: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `
      <Menu v-bind="args" label="View options">
        ${trigger}
        <MenuCheckboxItem default-checked keep-open>Show grid</MenuCheckboxItem>
        <MenuCheckboxItem keep-open>Show rulers</MenuCheckboxItem>
        <MenuSeparator />
        <MenuRadioGroup default-value="name" aria-label="Sort by">
          <MenuRadioItem value="name" keep-open>Name</MenuRadioItem>
          <MenuRadioItem value="date" keep-open>Date</MenuRadioItem>
        </MenuRadioGroup>
      </Menu>`,
  }),
};

export const Empty: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `<Menu v-bind="args" default-open>${trigger}<MenuItem disabled>No actions available</MenuItem></Menu>`,
  }),
};

export const Loading: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `<Menu v-bind="args" default-open>${trigger}<MenuItem disabled aria-busy="true">Loading actions</MenuItem></Menu>`,
  }),
};

export const ErrorState: Story = {
  render: (args) => ({
    components,
    setup: () => ({ args }),
    template: `
      <Menu v-bind="args" default-open>
        ${trigger}
        <MenuLabel>Could not load actions</MenuLabel>
        <MenuItem>Try again</MenuItem>
      </Menu>`,
  }),
};
