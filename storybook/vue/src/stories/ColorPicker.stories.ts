import { ref } from "vue";
import type { Meta, StoryObj } from "@storybook/vue3";
import { ColorPicker } from "@mild-ui/vue";

const SWATCHES = ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#8b5cf6", "#111827"];

const meta: Meta<typeof ColorPicker> = {
  title: "Forms/ColorPicker",
  component: ColorPicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Pick a colour with hue, saturation and brightness sliders (native range inputs), a hex field and preset swatches. The value is always `#rrggbb`. Colour maths from `@mild-ui/primitives/color`, placement from `/positioner`. Tests: `packages/vue/src/components/ColorPicker/ColorPicker.test.ts`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    invalid: { control: "boolean" },
    disabled: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
  },
  args: { ariaLabel: "Brand colour", defaultValue: "#3b82f6" },
  decorators: [() => ({ template: '<div style="min-height: 360px"><story /></div>' })],
};

export default meta;

type Story = StoryObj<typeof ColorPicker>;

export const Default: Story = {};

export const WithSwatches: Story = { args: { swatches: SWATCHES, defaultOpen: true } };

export const Controlled: Story = {
  render: (args) => ({
    components: { ColorPicker },
    setup() {
      const color = ref("#22c55e");
      return { args, color };
    },
    template: `
      <div class="flex flex-col gap-2">
        <ColorPicker v-bind="args" v-model="color" />
        <p class="text-sm">Value: {{ color }}</p>
      </div>`,
  }),
};

/** No colour chosen yet: black is the starting point. */
export const Empty: Story = { args: { defaultValue: undefined } };

/** The colour is being saved: the picker is disabled and marked busy. */
export const Loading: Story = { args: { disabled: true, "aria-busy": true } as never };

/** The colour is not allowed: the trigger is flagged invalid and the message is linked. */
export const ErrorState: Story = {
  render: (args) => ({
    components: { ColorPicker },
    setup: () => ({ args }),
    template: `
      <div class="flex flex-col gap-2">
        <ColorPicker v-bind="args" invalid aria-describedby="color-error" />
        <p id="color-error" class="text-sm" role="alert">Pick a darker colour for enough contrast.</p>
      </div>`,
  }),
};
