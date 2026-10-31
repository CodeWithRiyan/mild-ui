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
} satisfies Meta<typeof CircularProgress>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const ShowValue = {
  args: { value: 65, label: "Done", showValue: true, colorScheme: "success", size: "lg" },
} satisfies Story;

export const Indeterminate = {
  args: { indeterminate: true, label: "Working", size: "xl", colorScheme: "warning" },
} satisfies Story;

export const CustomContent = {
  render: () => (
    <CircularProgress value={100} label="Complete" thickness={0.2}>
      ✓
    </CircularProgress>
  ),
} satisfies Story;
