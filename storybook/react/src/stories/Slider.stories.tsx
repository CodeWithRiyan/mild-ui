import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Slider } from "@mild-ui/react";

const meta = {
  title: "Components/Slider",
  component: Slider,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A single-value slider driven by `@mild-ui/primitives/slider`. Arrow keys move by `step`, PageUp/PageDown by `largeStep`, Home/End jump to the bounds, and the thumb can be dragged or the rail pressed. Pattern: [WAI-ARIA APG slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/); keyboard tests: `packages/react/src/components/Slider/Slider.keyboard.test.tsx`.",
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    orientation: { control: "radio", options: ["horizontal", "vertical"] },
    dir: { control: "radio", options: ["ltr", "rtl"] },
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    onValueChange: { action: "valueChange" },
    onValueCommit: { action: "valueCommit" },
  },
  args: { "aria-label": "Volume", defaultValue: 40 },
  decorators: [
    (Story) => (
      <div style={{ width: "20rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Slider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Sizes = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Slider aria-label="Small" size="sm" defaultValue={30} />
      <Slider aria-label="Medium" size="md" defaultValue={50} />
      <Slider aria-label="Large" size="lg" defaultValue={70} />
    </div>
  ),
} satisfies Story;

export const Steps = {
  args: { "aria-label": "Rating", min: 0, max: 10, step: 2, defaultValue: 4 },
} satisfies Story;

export const Vertical = {
  args: { "aria-label": "Volume", orientation: "vertical", defaultValue: 60 },
} satisfies Story;

export const RightToLeft = {
  args: { "aria-label": "Volume", dir: "rtl", defaultValue: 25 },
} satisfies Story;

export const Disabled = { args: { disabled: true } } satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState(35);
  return (
    <div className="flex flex-col gap-3">
      <Slider
        aria-label="Brightness"
        value={value}
        onValueChange={setValue}
        getValueText={(current) => `${current} percent`}
      />
      <output className="text-sm">Brightness: {value}%</output>
    </div>
  );
}

export const Controlled = { render: () => <ControlledDemo /> } satisfies Story;

/** No value chosen yet: the thumb sits at the minimum. */
export const Empty = { args: { "aria-label": "Volume", defaultValue: 0 } } satisfies Story;

/** The value is on its way: the slider is disabled and marked busy. */
export const Loading = {
  args: { "aria-label": "Volume", disabled: true, "aria-busy": true, defaultValue: 0 },
} satisfies Story;

/** The value is not acceptable: the thumb is flagged invalid and the message is linked. */
export const Error = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Slider aria-label="Volume" invalid defaultValue={95} aria-describedby="volume-error" />
      <p id="volume-error" className="text-sm" role="alert">
        Keep the volume below 90 percent.
      </p>
    </div>
  ),
} satisfies Story;
