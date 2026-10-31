import type { Meta, StoryObj } from "@storybook/vue3";
import { Rating } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof Rating> = {
  title: "Components/Rating",
  component: Rating,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A star rating. Interactive ratings are a radio group driven by `@mild-ui/primitives/radio-group`: one tab stop, arrow keys move and rate. A `readOnly` rating is a single image with its value spoken. Pattern: [WAI-ARIA APG radio group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/); keyboard tests: `packages/vue/src/components/Rating/Rating.keyboard.test.ts`.",
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    count: { control: "number" },
    readOnly: { control: "boolean" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
    onChange: { action: "change" },
  },
  args: { "aria-label": "Rate this article", defaultValue: 3 } as Record<string, unknown>,
};

export default meta;

type Story = StoryObj<typeof Rating>;

const render: Story["render"] = (args) => ({
  components: { Rating },
  setup: () => ({ args }),
  template: '<Rating v-bind="args" />',
});

export const Default: Story = { render };

export const Sizes: Story = {
  render: () => ({
    components: { Rating },
    template: `
      <div class="flex flex-col gap-3">
        <Rating aria-label="Small" size="sm" :default-value="2" />
        <Rating aria-label="Medium" size="md" :default-value="3" />
        <Rating aria-label="Large" size="lg" :default-value="4" />
      </div>
    `,
  }),
};

export const ReadOnly: Story = { args: { readOnly: true, defaultValue: 4 }, render };

export const TenStars: Story = { args: { count: 10, defaultValue: 7 }, render };

export const Disabled: Story = { args: { disabled: true }, render };

export const Controlled: Story = {
  render: () => ({
    components: { Rating },
    setup() {
      const value = ref(2);
      return { value };
    },
    template: `
      <div class="flex flex-col gap-2">
        <Rating v-model="value" aria-label="Service" />
        <output class="text-sm">{{ value }} of 5</output>
      </div>
    `,
  }),
};

/** Not rated yet: no star is checked and the first one is the tab stop. */
export const Empty: Story = { args: { defaultValue: 0 }, render };

/** The rating is on its way: the stars are disabled and marked busy. */
export const Loading: Story = {
  args: { disabled: true },
  render: (args) => ({
    components: { Rating },
    setup: () => ({ args }),
    template: '<Rating v-bind="args" aria-busy="true" />',
  }),
};

/** A rating is required: the group is flagged invalid and the message is linked. */
export const Error: Story = {
  render: () => ({
    components: { Rating },
    template: `
      <div class="flex flex-col gap-2">
        <Rating aria-label="Rate this article" invalid :default-value="0" aria-describedby="rating-error" />
        <p id="rating-error" class="text-sm" role="alert">Please choose a rating before sending.</p>
      </div>
    `,
  }),
};
