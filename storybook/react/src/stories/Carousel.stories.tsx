import type { Meta, StoryObj } from "@storybook/react";
import { Carousel } from "@mild-ui/react";

const items = ["Mountains", "Rivers", "Forests", "Deserts"];

const meta = {
  title: "Data Display/Carousel",
  component: Carousel<string>,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'A slideshow that follows the WAI-ARIA carousel pattern: labelled region, slides that say "N of M", previous and next buttons and tab-style indicators. With `autoplay` a pause button comes first, and rotation stops on hover, on focus, and under reduced motion. Model lives in `@mild-ui/primitives/carousel`.',
      },
    },
  },
  argTypes: { size: { control: "radio", options: ["sm", "md", "lg"] } },
  args: { items, label: "Landscapes" },
} satisfies Meta<typeof Carousel<string>>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Autoplay = { args: { autoplay: true, interval: 4000 } } satisfies Story;

export const NoLoop = { args: { loop: false } } satisfies Story;

export const PlainControls = { args: { showIndicators: false } } satisfies Story;

export const Empty = { args: { items: [], emptyMessage: "No slides" } } satisfies Story;

export const Loading = { args: { loading: true } } satisfies Story;

export const Error = { args: { error: true, onRetry: () => undefined } } satisfies Story;
