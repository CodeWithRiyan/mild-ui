import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Label, Slider, Text } from "@mild-ui/react";

const meta = {
  title: "Components/Slider",
  component: Slider,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A value between `min` and `max`, in `step`s: `role="slider"` with `aria-valuenow` and `aria-valuetext`. Arrow keys move one step, PageUp / PageDown ten, Home / End go to the ends; the track can be pressed and dragged. Per the [WAI-ARIA APG slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/); behaviour from `@mild-ui/primitives/slider`; keyboard contract: `packages/test-cases/src/keyboard/slider.keys.ts`.',
      },
    },
  },
  argTypes: {
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
    orientation: { control: "radio", options: ["horizontal", "vertical"] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    showValue: { control: "boolean" },
    onValueChange: { action: "valueChange" },
  },
  args: { "aria-label": "Volume", defaultValue: 40, min: 0, max: 100, step: 1 },
} satisfies Meta<typeof Slider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <div className="w-72">
      <Slider {...args} />
    </div>
  ),
} satisfies Story;

function TemperatureDemo() {
  const [value, setValue] = useState(21);
  return (
    <div className="flex flex-col gap-2 w-72">
      <Label id="temperature-label">Temperature</Label>
      <Slider
        aria-labelledby="temperature-label"
        value={value}
        onValueChange={setValue}
        min={10}
        max={30}
        step={0.5}
        getValueText={(next) => `${next} °C`}
        showValue
      />
      <Text as="p" fontSize="sm" color="muted">
        Screen readers hear "{value} °C".
      </Text>
    </div>
  );
}

/** A value text for screen readers, shown next to the track. */
export const ValueText = {
  name: "Value text",
  render: () => <TemperatureDemo />,
} satisfies Story;

export const Sizes = {
  render: () => (
    <div className="flex flex-col gap-6 w-72">
      <Slider aria-label="Small" size="sm" defaultValue={20} />
      <Slider aria-label="Medium" size="md" defaultValue={50} />
      <Slider aria-label="Large" size="lg" defaultValue={80} />
      <Slider aria-label="Disabled" disabled defaultValue={60} />
    </div>
  ),
} satisfies Story;

export const Vertical = {
  render: () => <Slider aria-label="Level" orientation="vertical" defaultValue={70} />,
} satisfies Story;
