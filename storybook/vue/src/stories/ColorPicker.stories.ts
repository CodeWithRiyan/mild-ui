import type { Meta, StoryObj } from "@storybook/vue3";
import { ColorPicker, Text } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof ColorPicker> = {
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
  argTypes: {
    disabled: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
  },
  args: { defaultValue: "#3366cc" },
};

export default meta;

type Story = StoryObj<typeof ColorPicker>;

export const Default: Story = {
  render: (args) => ({
    components: { ColorPicker },
    setup: () => ({ args }),
    template: '<ColorPicker v-bind="args" />',
  }),
};

export const Controlled: Story = {
  render: () => ({
    components: { ColorPicker, Text },
    setup: () => ({ value: ref("#e11d48") }),
    template: `
      <div class="flex flex-col gap-3">
        <ColorPicker v-model="value" label="Brand color" />
        <Text as="p" font-size="sm" color="muted">Value: {{ value }}</Text>
      </div>
    `,
  }),
};

export const Disabled: Story = {
  ...Default,
  args: { defaultValue: "#10b981", disabled: true },
};
