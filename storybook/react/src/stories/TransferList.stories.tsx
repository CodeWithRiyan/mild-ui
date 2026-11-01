import type { Meta, StoryObj } from "@storybook/react";
import { TransferList } from "@mild-ui/react";

const items = [
  { id: "a", label: "Alpha" },
  { id: "b", label: "Bravo", disabled: true },
  { id: "c", label: "Charlie" },
  { id: "d", label: "Delta" },
  { id: "e", label: "Echo" },
];

const meta = {
  title: "Forms/TransferList",
  component: TransferList,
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
  args: { items, defaultValue: ["c"] },
} satisfies Meta<typeof TransferList>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Searchable = { args: { searchable: true } } satisfies Story;

export const Disabled = { args: { disabled: true } } satisfies Story;

export const Empty = { args: { items: [], emptyMessage: "Nothing to transfer" } } satisfies Story;

export const Loading = { args: { loading: true } } satisfies Story;

export const Error = { args: { error: true, onRetry: () => undefined } } satisfies Story;
