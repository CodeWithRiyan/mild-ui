import type { Meta, StoryObj } from "@storybook/vue3";
import { Progress } from "@mild-ui/vue";

const meta: Meta<typeof Progress> = {
  title: "Feedback/Progress",
  component: Progress,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Linear progress indicator with `role="progressbar"`. Without a `value`, or with `indeterminate`, it animates and announces itself as busy. For a ring, see `CircularProgress` (Feedback/CircularProgress).',
      },
    },
  },
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100 } },
    indeterminate: { control: "boolean" },
    size: { control: "select", options: ["xs", "sm", "md", "lg"] },
    colorScheme: {
      control: "select",
      options: ["primary", "success", "warning", "danger", "info"],
    },
    striped: { control: "boolean" },
    animated: { control: "boolean" },
    showValue: { control: "boolean" },
    label: { control: "text" },
  },
  args: { value: 40, label: "Upload" },
};

export default meta;

type Story = StoryObj<typeof Progress>;

export const Default: Story = {
  render: (args) => ({
    components: { Progress },
    setup: () => ({ args }),
    template: '<div class="w-80"><Progress v-bind="args" /></div>',
  }),
};

export const Variants: Story = {
  render: () => ({
    components: { Progress },
    template: `
      <div class="flex flex-col gap-4 w-80">
        <Progress :value="30" label="Small" size="sm" />
        <Progress :value="60" label="Success" color-scheme="success" show-value />
        <Progress :value="80" label="Striped" striped animated color-scheme="warning" size="lg" />
        <Progress indeterminate label="Working" />
      </div>
    `,
  }),
};
