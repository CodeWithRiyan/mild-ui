import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { RangeSlider, Text } from "@mild-ui/react";

const meta = {
  title: "Components/RangeSlider",
  component: RangeSlider,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Two thumbs on one slider, per the [WAI-ARIA APG multi-thumb slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/): each thumb is a `role="slider"` named by `thumbLabels` and moves like a slider\'s, but only up to the other one, so they never cross (`minStepsBetween` keeps them apart). Behaviour from `@mild-ui/primitives/slider`; keyboard contract: `packages/test-cases/src/keyboard/range-slider.keys.ts`.',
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
    onValueChange: { action: "valueChange" },
  },
  args: { "aria-label": "Price", defaultValue: [20, 80] },
} satisfies Meta<typeof RangeSlider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <div className="w-72">
      <RangeSlider {...args} />
    </div>
  ),
} satisfies Story;

function PriceDemo() {
  const [range, setRange] = useState<[number, number]>([150, 600]);
  const money = (value: number) => `$${value}`;
  return (
    <div className="flex flex-col gap-3 w-80">
      <RangeSlider
        aria-label="Price"
        value={range}
        onValueChange={setRange}
        min={0}
        max={1000}
        step={10}
        minStepsBetween={5}
        thumbLabels={["Minimum price", "Maximum price"]}
        getValueText={money}
      />
      <Text as="p" fontSize="sm">
        {money(range[0])} to {money(range[1])}
      </Text>
    </div>
  );
}

/** Prices in steps of 10, at least 50 apart. */
export const Price = {
  render: () => <PriceDemo />,
} satisfies Story;
