import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { RangeSlider } from "@mild-ui/react";

const meta = {
  title: "Components/RangeSlider",
  component: RangeSlider,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Two thumbs on one rail, driven by `@mild-ui/primitives/slider`. The thumbs never pass each other: each one's `aria-valuemin`/`aria-valuemax` is its neighbour. Pattern: [WAI-ARIA APG multi-thumb slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/); keyboard tests: `packages/react/src/components/RangeSlider/RangeSlider.keyboard.test.tsx`.",
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    orientation: { control: "radio", options: ["horizontal", "vertical"] },
    dir: { control: "radio", options: ["ltr", "rtl"] },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    onValueChange: { action: "valueChange" },
    onValueCommit: { action: "valueCommit" },
  },
  args: { "aria-label": "Price range", defaultValue: [20, 70] },
  decorators: [
    (Story) => (
      <div style={{ width: "20rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RangeSlider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Sizes = {
  render: () => (
    <div className="flex flex-col gap-6">
      <RangeSlider aria-label="Small" size="sm" defaultValue={[10, 40]} />
      <RangeSlider aria-label="Medium" size="md" defaultValue={[30, 60]} />
      <RangeSlider aria-label="Large" size="lg" defaultValue={[50, 90]} />
    </div>
  ),
} satisfies Story;

export const Vertical = {
  args: { orientation: "vertical", defaultValue: [25, 75] },
} satisfies Story;

export const Disabled = { args: { disabled: true } } satisfies Story;

function ControlledDemo() {
  const [range, setRange] = useState<[number, number]>([200, 800]);
  return (
    <div className="flex flex-col gap-3">
      <RangeSlider
        aria-label="Price"
        min={0}
        max={1000}
        step={10}
        value={range}
        onValueChange={setRange}
        thumbLabels={["Lowest price", "Highest price"]}
      />
      <output className="text-sm">
        ${range[0]} to ${range[1]}
      </output>
    </div>
  );
}

export const Controlled = { render: () => <ControlledDemo /> } satisfies Story;

/** No range chosen yet: the thumbs span the whole rail. */
export const Empty = { args: { defaultValue: [0, 100] } } satisfies Story;

/** The range is on its way: the slider is disabled and marked busy. */
export const Loading = {
  args: { disabled: true, "aria-busy": true, defaultValue: [0, 100] },
} satisfies Story;

/** The range is not acceptable: the thumbs are flagged invalid and the message is linked. */
export const Error = {
  render: () => (
    <div className="flex flex-col gap-2">
      <RangeSlider
        aria-label="Price range"
        invalid
        defaultValue={[90, 95]}
        aria-describedby="range-error"
      />
      <p id="range-error" className="text-sm" role="alert">
        Choose a range at least 20 points wide.
      </p>
    </div>
  ),
} satisfies Story;
