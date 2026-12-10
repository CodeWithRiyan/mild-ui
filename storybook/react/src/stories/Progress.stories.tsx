import type { Meta, StoryObj } from "@storybook/react";
import { Progress } from "@mild-ui/react";

const meta = {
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
} satisfies Meta<typeof Progress>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <div className="w-80">
      <Progress {...args} />
    </div>
  ),
} satisfies Story;

export const Variants = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <Progress value={30} label="Small" size="sm" />
      <Progress value={60} label="Success" colorScheme="success" showValue />
      <Progress value={80} label="Striped" striped animated colorScheme="warning" size="lg" />
      <Progress indeterminate label="Working" />
    </div>
  ),
} satisfies Story;
