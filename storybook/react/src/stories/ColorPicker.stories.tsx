import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { ColorPicker, Text } from "@mild-ui/react";

const meta = {
  title: "Components/ColorPicker",
  component: ColorPicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A colour picked three ways: a 2D slider for saturation (across) and brightness (up) — ArrowLeft / ArrowRight, ArrowUp / ArrowDown, Shift for steps of 10, or press and drag —, a hue slider and a hex field (Enter or leaving reads it; "#36c" works). Every control works by keyboard. Behaviour from `@mild-ui/primitives/color-picker` and `./slider`; keyboard contract: `packages/test-cases/src/keyboard/color-picker.keys.ts`.',
      },
    },
  },
  argTypes: { disabled: { control: "boolean" }, onValueChange: { action: "valueChange" } },
  args: { defaultValue: "#3366cc" },
} satisfies Meta<typeof ColorPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState("#e11d48");
  return (
    <div className="flex flex-col gap-3">
      <ColorPicker label="Brand color" value={value} onValueChange={setValue} />
      <Text as="p" fontSize="sm" color="muted">
        Value: {value}
      </Text>
    </div>
  );
}

export const Controlled = {
  render: () => <ControlledDemo />,
} satisfies Story;

export const Disabled = {
  args: { defaultValue: "#10b981", disabled: true },
} satisfies Story;
