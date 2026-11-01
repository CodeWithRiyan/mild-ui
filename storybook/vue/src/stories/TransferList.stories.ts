import type { Meta, StoryObj } from "@storybook/vue3";
import { TransferList } from "@mild-ui/vue";

const items = [
  { id: "a", label: "Alpha" },
  { id: "b", label: "Bravo", disabled: true },
  { id: "c", label: "Charlie" },
  { id: "d", label: "Delta" },
  { id: "e", label: "Echo" },
];

const meta: Meta = {
  title: "Forms/TransferList",
  component: TransferList as unknown as Meta["component"],
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Two multi-select listboxes and four buttons that move the picked or all items between them. Arrow keys, Home and End move focus, Space picks, Ctrl+A picks all, Enter moves one item. Moves are announced in a polite live region. Model lives in `@mild-ui/primitives/transfer-list`.",
      },
    },
  },
  argTypes: { size: { control: "radio", options: ["sm", "md", "lg"] } },
  args: { items, defaultValue: ["c"] } as Record<string, unknown>,
};

export default meta;

type Story = StoryObj;

const render: Story["render"] = (args) => ({
  components: { TransferList },
  setup: () => ({ args }),
  template: '<TransferList v-bind="args" />',
});

export const Default: Story = { render };

export const Searchable: Story = { render, args: { searchable: true } };

export const Disabled: Story = { render, args: { disabled: true } };

export const Empty: Story = { render, args: { items: [], emptyMessage: "Nothing to transfer" } };

export const Loading: Story = { render, args: { loading: true } };

export const Error: Story = { render, args: { error: true, onRetry: () => undefined } };
