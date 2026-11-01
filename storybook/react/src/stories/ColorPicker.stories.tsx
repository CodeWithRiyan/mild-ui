import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { ColorPicker } from "@mild-ui/react";

const SWATCHES = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#8b5cf6", "#111827"];

const meta = {
  title: "Forms/ColorPicker",
  component: ColorPicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Pick a colour with hue, saturation and brightness sliders (native range inputs), a hex field and preset swatches. The value is always `#rrggbb`. Colour maths from `@mild-ui/primitives/color`, placement from `/positioner`. Tests: `packages/react/src/components/ColorPicker/ColorPicker.test.tsx`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    invalid: { control: "boolean" },
    disabled: { control: "boolean" },
    onValueChange: { action: "valueChange" },
  },
  args: { "aria-label": "Brand colour", defaultValue: "#3b82f6" },
  decorators: [
    (Story) => (
      <div style={{ minHeight: 360 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ColorPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithSwatches = { args: { swatches: SWATCHES, defaultOpen: true } } satisfies Story;

export const Controlled = {
  render: (args) => {
    const [color, setColor] = React.useState("#22c55e");
    return (
      <div className="flex flex-col gap-2">
        <ColorPicker {...args} value={color} onValueChange={setColor} />
        <p className="text-sm">Value: {color}</p>
      </div>
    );
  },
} satisfies Story;

/** No colour chosen yet: black is the starting point. */
export const Empty = { args: { defaultValue: undefined } } satisfies Story;

/** The colour is being saved: the picker is disabled and marked busy. */
export const Loading = { args: { disabled: true, "aria-busy": true } } satisfies Story;

/** The colour is not allowed: the trigger is flagged invalid and the message is linked. */
export const ErrorState = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      <ColorPicker {...args} invalid aria-describedby="color-error" />
      <p id="color-error" className="text-sm" role="alert">
        Pick a darker colour for enough contrast.
      </p>
    </div>
  ),
} satisfies Story;
