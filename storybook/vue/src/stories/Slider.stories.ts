import type { Meta, StoryObj } from "@storybook/vue3";
import { Label, Slider, Text } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof Slider> = {
  title: "Components/Slider",
  component: Slider,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A value between `min` and `max`, in `step`s (`v-model`): `role="slider"` with `aria-valuenow` and `aria-valuetext`. Arrow keys move one step, PageUp / PageDown ten, Home / End go to the ends; the track can be pressed and dragged. Per the [WAI-ARIA APG slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/); behaviour from `@mild-ui/primitives/slider`; keyboard contract: `packages/test-cases/src/keyboard/slider.keys.ts`.',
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
    "onUpdate:modelValue": { action: "update:modelValue" },
  },
  args: { defaultValue: 40, min: 0, max: 100, step: 1 },
};

export default meta;

type Story = StoryObj<typeof Slider>;

export const Default: Story = {
  render: (args) => ({
    components: { Slider },
    setup: () => ({ args }),
    template: '<div class="w-72"><Slider v-bind="args" aria-label="Volume" /></div>',
  }),
};

/** A value text for screen readers, shown next to the track. */
export const ValueText: Story = {
  name: "Value text",
  render: () => ({
    components: { Label, Slider, Text },
    setup: () => ({ value: ref(21), text: (next: number) => `${next} °C` }),
    template: `
      <div class="flex flex-col gap-2 w-72">
        <Label id="temperature-label">Temperature</Label>
        <Slider v-model="value" aria-labelledby="temperature-label" :min="10" :max="30" :step="0.5" :get-value-text="text" show-value />
        <Text as="p" font-size="sm" color="muted">Screen readers hear "{{ value }} °C".</Text>
      </div>
    `,
  }),
};

export const Sizes: Story = {
  render: () => ({
    components: { Slider },
    template: `
      <div class="flex flex-col gap-6 w-72">
        <Slider aria-label="Small" size="sm" :default-value="20" />
        <Slider aria-label="Medium" size="md" :default-value="50" />
        <Slider aria-label="Large" size="lg" :default-value="80" />
        <Slider aria-label="Disabled" disabled :default-value="60" />
      </div>
    `,
  }),
};

export const Vertical: Story = {
  render: () => ({
    components: { Slider },
    template: '<Slider aria-label="Level" orientation="vertical" :default-value="70" />',
  }),
};
