import type { Meta, StoryObj } from "@storybook/vue3";
import { Slider } from "@mild-ui/vue";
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
          "A single-value slider driven by `@mild-ui/primitives/slider`. Arrow keys move by `step`, PageUp/PageDown by `largeStep`, Home/End jump to the bounds, and the thumb can be dragged or the rail pressed. Pattern: [WAI-ARIA APG slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/); keyboard tests: `packages/vue/src/components/Slider/Slider.keyboard.test.ts`.",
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
    "onUpdate:modelValue": { action: "update:modelValue" },
    onChange: { action: "change" },
    onCommit: { action: "commit" },
  },
  args: { ariaLabel: "Volume", defaultValue: 40 },
};

export default meta;

type Story = StoryObj<typeof Slider>;

const render: Story["render"] = (args) => ({
  components: { Slider },
  setup: () => ({ args }),
  template: '<div style="width: 20rem"><Slider v-bind="args" /></div>',
});

export const Default: Story = { render };

export const Sizes: Story = {
  render: () => ({
    components: { Slider },
    template: `
      <div class="flex flex-col gap-6" style="width: 20rem">
        <Slider aria-label="Small" size="sm" :default-value="30" />
        <Slider aria-label="Medium" size="md" :default-value="50" />
        <Slider aria-label="Large" size="lg" :default-value="70" />
      </div>
    `,
  }),
};

export const Steps: Story = {
  args: { ariaLabel: "Rating", min: 0, max: 10, step: 2, defaultValue: 4 },
  render,
};

export const Vertical: Story = {
  args: { ariaLabel: "Volume", orientation: "vertical", defaultValue: 60 },
  render,
};

export const RightToLeft: Story = {
  args: { ariaLabel: "Volume", dir: "rtl", defaultValue: 25 },
  render,
};

export const Disabled: Story = { args: { disabled: true }, render };

export const Controlled: Story = {
  render: () => ({
    components: { Slider },
    setup() {
      const value = ref(35);
      return { value, text: (current: number) => `${current} percent` };
    },
    template: `
      <div class="flex flex-col gap-3" style="width: 20rem">
        <Slider v-model="value" aria-label="Brightness" :get-value-text="text" />
        <output class="text-sm">Brightness: {{ value }}%</output>
      </div>
    `,
  }),
};

/** No value chosen yet: the thumb sits at the minimum. */
export const Empty: Story = { args: { ariaLabel: "Volume", defaultValue: 0 }, render };

/** The value is on its way: the slider is disabled and marked busy. */
export const Loading: Story = {
  args: { ariaLabel: "Volume", disabled: true, defaultValue: 0 },
  render: (args) => ({
    components: { Slider },
    setup: () => ({ args }),
    template: '<div style="width: 20rem"><Slider v-bind="args" aria-busy="true" /></div>',
  }),
};

/** The value is not acceptable: the thumb is flagged invalid and the message is linked. */
export const Error: Story = {
  render: () => ({
    components: { Slider },
    template: `
      <div class="flex flex-col gap-2" style="width: 20rem">
        <Slider aria-label="Volume" invalid :default-value="95" aria-describedby="volume-error" />
        <p id="volume-error" class="text-sm" role="alert">Keep the volume below 90 percent.</p>
      </div>
    `,
  }),
};
