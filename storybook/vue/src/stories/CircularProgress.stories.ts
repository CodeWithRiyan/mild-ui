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
          'A ring-shaped progress indicator with `role="progressbar"`. `label` is its accessible name. Without a `value`, or with `indeterminate`, it animates and announces itself as busy (`aria-busy`, no `aria-valuenow`). Pattern: [WAI-ARIA progressbar](https://www.w3.org/WAI/ARIA/apg/patterns/meter/). Not focusable, so there are no keyboard interactions.',
      },
    },
  },
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100 } },
    indeterminate: { control: "boolean" },
    label: { control: "text" },
    size: { control: "select", options: ["sm", "md", "lg", "xl"] },
    colorScheme: {
      control: "select",
      options: ["primary", "success", "warning", "danger", "info"],
    },
    showValue: { control: "boolean" },
    thickness: { control: { type: "range", min: 0.05, max: 0.4, step: 0.05 } },
  },
  args: { value: 40, label: "Storage" },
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

export const ShowValue: Story = {
  render: () => ({
    components: { CircularProgress },
    template:
      '<CircularProgress :value="65" label="Done" show-value color-scheme="success" size="lg" />',
  }),
};

export const Indeterminate: Story = {
  render: () => ({
    components: { CircularProgress },
    template: '<CircularProgress indeterminate label="Working" size="xl" color-scheme="warning" />',
  }),
};

export const CustomContent: Story = {
  render: () => ({
    components: { CircularProgress },
    template:
      '<CircularProgress :value="100" label="Complete" :thickness="0.2">✓</CircularProgress>',
  }),
};
