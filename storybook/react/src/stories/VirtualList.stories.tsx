import type { Meta, StoryObj } from "@storybook/react";
import { VirtualList } from "@mild-ui/react";

const ITEM_COUNT = 10_000;
const items = Array.from({ length: ITEM_COUNT }, (_, index) => `Item ${index + 1}`);

const meta = {
  title: "Data Display/VirtualList",
  component: VirtualList<string>,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A long list that renders only the items in view (fixed `itemHeight`). The list is a keyboard-reachable scrolling region: Arrow, PageUp/PageDown, Home and End scroll it, and every item reports `aria-posinset` and `aria-setsize`. Windowing lives in `@mild-ui/primitives/virtual-list`. Tests: `VirtualList/VirtualList.test.tsx`.",
      },
    },
  },
  args: {
    items,
    renderItem: (item: string) => item,
    "aria-label": "Items",
    height: 320,
    itemHeight: 40,
  },
} satisfies Meta<typeof VirtualList<string>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 10,000 items, about a dozen in the DOM. */
export const Default = {} satisfies Story;

export const TallRows = { args: { itemHeight: 72, height: 360 } } satisfies Story;

export const Empty = { args: { items: [], emptyMessage: "Nothing to show" } } satisfies Story;

export const Loading = { args: { loading: true } } satisfies Story;

export const Error = { args: { error: true, onRetry: () => undefined } } satisfies Story;
