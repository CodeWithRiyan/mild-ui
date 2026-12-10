import type { Meta, StoryObj } from "@storybook/vue3";
import { RangeSlider, Text } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof RangeSlider> = {
  title: "Components/RangeSlider",
  component: RangeSlider,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Two thumbs on one slider (`v-model` of `[low, high]`), per the [WAI-ARIA APG multi-thumb slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/): each thumb is a `role="slider"` named by `thumbLabels` and moves like a slider\'s, but only up to the other one, so they never cross (`minStepsBetween` keeps them apart). Behaviour from `@mild-ui/primitives/slider`; keyboard contract: `packages/test-cases/src/keyboard/range-slider.keys.ts`.',
      },
    },
  },
  argTypes: {
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
    minStepsBetween: { control: "number" },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
  },
  args: { defaultValue: [20, 80] },
};

export default meta;

type Story = StoryObj<typeof RangeSlider>;

export const Default: Story = {
  render: (args) => ({
    components: { RangeSlider },
    setup: () => ({ args }),
    template: '<div class="w-72"><RangeSlider v-bind="args" aria-label="Price" /></div>',
  }),
};

/** Prices in steps of 10, at least 50 apart. */
export const Price: Story = {
  render: () => ({
    components: { RangeSlider, Text },
    setup: () => ({ range: ref<[number, number]>([150, 600]), money: (v: number) => `$${v}` }),
    template: `
      <div class="flex flex-col gap-3 w-80">
        <RangeSlider
          v-model="range"
          aria-label="Price"
          :min="0"
          :max="1000"
          :step="10"
          :min-steps-between="5"
          :thumb-labels="['Minimum price', 'Maximum price']"
          :get-value-text="money"
        />
        <Text as="p" font-size="sm">{{ money(range[0]) }} to {{ money(range[1]) }}</Text>
      </div>
    `,
  }),
};
