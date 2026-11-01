import type { Meta, StoryObj } from "@storybook/vue3";
import { Carousel } from "@mild-ui/vue";

const items = ["Mountains", "Rivers", "Forests", "Deserts"];

const meta: Meta = {
  title: "Data Display/Carousel",
  component: Carousel as unknown as Meta["component"],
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
  args: { items, label: "Landscapes" } as Record<string, unknown>,
};

export default meta;

type Story = StoryObj;

const render: Story["render"] = (args) => ({
  components: { Carousel },
  setup: () => ({ args }),
  template: '<Carousel v-bind="args" />',
});

export const Default: Story = { render };

export const Autoplay: Story = { render, args: { autoplay: true, interval: 4000 } };

export const NoLoop: Story = { render, args: { loop: false } };

export const PlainControls: Story = { render, args: { showIndicators: false } };

export const Empty: Story = { render, args: { items: [], emptyMessage: "No slides" } };

export const Loading: Story = { render, args: { loading: true } };

export const Error: Story = { render, args: { error: true, onRetry: () => undefined } };
