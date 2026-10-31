import type { Meta, StoryObj } from "@storybook/vue3";
import { RangeSlider } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof RangeSlider> = {
  title: "Components/RangeSlider",
  component: RangeSlider,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Two thumbs on one rail, driven by `@mild-ui/primitives/slider`. The thumbs never pass each other: each one's `aria-valuemin`/`aria-valuemax` is its neighbour. Pattern: [WAI-ARIA APG multi-thumb slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/); keyboard tests: `packages/vue/src/components/RangeSlider/RangeSlider.keyboard.test.ts`.",
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    orientation: { control: "radio", options: ["horizontal", "vertical"] },
    dir: { control: "radio", options: ["ltr", "rtl"] },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
    onChange: { action: "change" },
    onCommit: { action: "commit" },
  },
  args: { ariaLabel: "Price range", defaultValue: [20, 70] },
};

export default meta;

type Story = StoryObj<typeof RangeSlider>;

const render: Story["render"] = (args) => ({
  components: { RangeSlider },
  setup: () => ({ args }),
  template: '<div style="width: 20rem"><RangeSlider v-bind="args" /></div>',
});

export const Default: Story = { render };

export const Sizes: Story = {
  render: () => ({
    components: { RangeSlider },
    template: `
      <div class="flex flex-col gap-6" style="width: 20rem">
        <RangeSlider aria-label="Small" size="sm" :default-value="[10, 40]" />
        <RangeSlider aria-label="Medium" size="md" :default-value="[30, 60]" />
        <RangeSlider aria-label="Large" size="lg" :default-value="[50, 90]" />
      </div>
    `,
  }),
};

export const Vertical: Story = {
  args: { orientation: "vertical", defaultValue: [25, 75] },
  render,
};

export const Disabled: Story = { args: { disabled: true }, render };

export const Controlled: Story = {
  render: () => ({
    components: { RangeSlider },
    setup() {
      const range = ref<[number, number]>([200, 800]);
      return { range };
    },
    template: `
      <div class="flex flex-col gap-3" style="width: 20rem">
        <RangeSlider
          v-model="range"
          aria-label="Price"
          :min="0"
          :max="1000"
          :step="10"
          :thumb-labels="['Lowest price', 'Highest price']"
        />
        <output class="text-sm">\${{ range[0] }} to \${{ range[1] }}</output>
      </div>
    `,
  }),
};

/** No range chosen yet: the thumbs span the whole rail. */
export const Empty: Story = { args: { defaultValue: [0, 100] }, render };

/** The range is on its way: the slider is disabled and marked busy. */
export const Loading: Story = {
  args: { disabled: true, defaultValue: [0, 100] },
  render: (args) => ({
    components: { RangeSlider },
    setup: () => ({ args }),
    template: '<div style="width: 20rem"><RangeSlider v-bind="args" aria-busy="true" /></div>',
  }),
};

/** The range is not acceptable: the thumbs are flagged invalid and the message is linked. */
export const Error: Story = {
  render: () => ({
    components: { RangeSlider },
    template: `
      <div class="flex flex-col gap-2" style="width: 20rem">
        <RangeSlider
          aria-label="Price range"
          invalid
          :default-value="[90, 95]"
          aria-describedby="range-error"
        />
        <p id="range-error" class="text-sm" role="alert">Choose a range at least 20 points wide.</p>
      </div>
    `,
  }),
};
