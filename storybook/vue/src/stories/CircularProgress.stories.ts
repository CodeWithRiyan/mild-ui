import type { Meta, StoryObj } from "@storybook/vue3";
import { CircularProgress } from "@mild-ui/vue";

const meta: Meta<typeof CircularProgress> = {
  title: "Feedback/CircularProgress",
  component: CircularProgress,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Ring-shaped progress indicator with `role="progressbar"`. Shows the percentage (`showValue`) or its default slot in the middle; without a `value`, or with `indeterminate`, the arc spins and the indicator announces itself as busy.',
      },
    },
  },
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100 } },
    indeterminate: { control: "boolean" },
    size: { control: "select", options: ["sm", "md", "lg", "xl"] },
    colorScheme: {
      control: "select",
      options: ["primary", "success", "warning", "danger", "info"],
    },
    thickness: { control: { type: "range", min: 0.05, max: 0.4, step: 0.05 } },
    showValue: { control: "boolean" },
    label: { control: "text" },
  },
  args: { value: 40, label: "Upload" },
};

export default meta;

type Story = StoryObj<typeof CircularProgress>;

export const Default: Story = {
  render: (args) => ({
    components: { CircularProgress },
    setup: () => ({ args }),
    template: '<CircularProgress v-bind="args" />',
  }),
};

export const Variants: Story = {
  render: () => ({
    components: { CircularProgress },
    template: `
      <div class="flex items-center gap-6">
        <CircularProgress :value="25" label="Storage" />
        <CircularProgress :value="65" label="Done" show-value color-scheme="success" size="lg" />
        <CircularProgress indeterminate label="Working" size="xl" color-scheme="warning" />
        <CircularProgress :value="100" label="Complete" :thickness="0.2">✓</CircularProgress>
      </div>
    `,
  }),
};
