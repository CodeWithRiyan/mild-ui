import type { Meta, StoryObj } from "@storybook/vue3";
import { Rating, Text } from "@mild-ui/vue";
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
          'A rating out of `max` stars (`v-model`): a radio group (one tab stop, arrow keys that move and check, Space), per the [WAI-ARIA APG radio group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/); behaviour from `@mild-ui/primitives/radio-group`. `readOnly` shows a value as an image of stars (`role="img"`, "Rated 4 out of 5"), not a control.',
      },
    },
  },
  argTypes: {
    max: { control: "number" },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    readOnly: { control: "boolean" },
    disabled: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
  },
  args: { defaultValue: 3 },
};

export default meta;

type Story = StoryObj<typeof Rating>;

export const Default: Story = {
  render: (args) => ({
    components: { Rating },
    setup: () => ({ args }),
    template: '<Rating v-bind="args" />',
  }),
};

export const Controlled: Story = {
  render: () => ({
    components: { Rating, Text },
    setup: () => ({ value: ref(0) }),
    template: `
      <div class="flex flex-col gap-2 items-start">
        <Rating v-model="value" label="Your rating" size="lg" />
        <Text as="p" font-size="sm" color="muted">{{ value === 0 ? "Not rated yet" : "You gave " + value + " out of 5" }}</Text>
      </div>
    `,
  }),
};

/** Read-only: an image of the value, for a product page. */
export const ReadOnly: Story = {
  name: "Read-only",
  render: () => ({
    components: { Rating },
    template: `
      <div class="flex flex-col gap-2">
        <Rating :model-value="4" read-only size="sm" />
        <Rating :model-value="2" :max="10" read-only />
      </div>
    `,
  }),
};
