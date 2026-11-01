import type { Meta, StoryObj } from "@storybook/vue3";
import { VirtualList } from "@mild-ui/vue";

const ITEM_COUNT = 10_000;
const items = Array.from({ length: ITEM_COUNT }, (_, index) => `Item ${index + 1}`);

const meta: Meta = {
  title: "Data Display/VirtualList",
  // VirtualList is generic over its item type, which Storybook's component typing cannot express.
  component: VirtualList as unknown as Meta["component"],
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A long list that renders only the items in view (fixed `itemHeight`). The list is a keyboard-reachable scrolling region: Arrow, PageUp/PageDown, Home and End scroll it, and every item reports `aria-posinset` and `aria-setsize`. Windowing lives in `@mild-ui/primitives/virtual-list`. Tests: `VirtualList/VirtualList.test.ts`.",
      },
    },
  },
  args: { items, "aria-label": "Items", height: 320, itemHeight: 40 } as Record<string, unknown>,
};

export default meta;

type Story = StoryObj;

const render: Story["render"] = (args) => ({
  components: { VirtualList },
  setup: () => ({ args }),
  template: '<VirtualList v-bind="args" />',
});

/** 10,000 items, about a dozen in the DOM. */
export const Default: Story = { render };

export const TallRows: Story = { render, args: { itemHeight: 72, height: 360 } };

export const Empty: Story = { render, args: { items: [], emptyMessage: "Nothing to show" } };

export const Loading: Story = { render, args: { loading: true } };

export const Error: Story = { render, args: { error: true, onRetry: () => undefined } };
