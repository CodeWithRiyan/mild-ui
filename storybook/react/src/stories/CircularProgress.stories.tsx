import type { Meta, StoryObj } from "@storybook/react";
import { CircularProgress } from "@mild-ui/react";

const meta = {
  title: "Feedback/CircularProgress",
  component: CircularProgress,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Ring-shaped progress indicator with `role="progressbar"`. Shows the percentage (`showValue`) or its `children` in the middle; without a `value`, or with `indeterminate`, the arc spins and the indicator announces itself as busy.',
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
} satisfies Meta<typeof CircularProgress>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Variants = {
  render: () => (
    <div className="flex items-center gap-6">
      <CircularProgress value={25} label="Storage" />
      <CircularProgress value={65} label="Done" showValue colorScheme="success" size="lg" />
      <CircularProgress indeterminate label="Working" size="xl" colorScheme="warning" />
      <CircularProgress value={100} label="Complete" thickness={0.2}>
        ✓
      </CircularProgress>
    </div>
  ),
} satisfies Story;
