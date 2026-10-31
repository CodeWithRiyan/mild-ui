import type { Meta, StoryObj } from "@storybook/react";
import { Alert, Button, Popover, Spinner } from "@mild-ui/react";

const meta = {
  title: "Overlay/Popover",
  component: Popover,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A non-modal dialog anchored to a trigger ([APG dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)). Click toggles it; focus moves in, and Escape, a press outside or tabbing out closes it and returns focus to the trigger. It flips to the opposite side and shifts along the edge to stay in view. Behaviour from `@mild-ui/primitives/popover`, placement from `/positioner`, layering from `/portal`; tests: `packages/react/src/components/Popover/Popover.test.tsx`.",
      },
    },
  },
  argTypes: {
    placement: {
      control: "select",
      options: ["top", "bottom", "left", "right", "bottom-start", "bottom-end"],
    },
    size: { control: "select", options: ["sm", "md", "lg"] },
    offset: { control: "number" },
    closeOnEscape: { control: "boolean" },
    closeOnOutsidePress: { control: "boolean" },
    disabled: { control: "boolean" },
    trigger: { control: false },
    children: { control: false },
  },
  args: {
    label: "Details",
    trigger: <Button variant="outline">Open popover</Button>,
    children: <p>Anything goes in here: text, forms, links.</p>,
  },
} satisfies Meta<typeof Popover>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Placements = {
  render: (args) => (
    <div className="flex items-center gap-6 p-24">
      {(["top", "bottom", "left", "right"] as const).map((placement) => (
        <Popover
          key={placement}
          {...args}
          placement={placement}
          trigger={<Button>{placement}</Button>}
        />
      ))}
    </div>
  ),
} satisfies Story;

export const Empty = {
  args: { defaultOpen: true, children: <p>Nothing to show yet.</p> },
} satisfies Story;

export const Loading = {
  args: {
    defaultOpen: true,
    children: (
      <div aria-busy="true" className="flex items-center gap-2">
        <Spinner size="sm" /> Loading details
      </div>
    ),
  },
} satisfies Story;

export const ErrorState = {
  args: {
    defaultOpen: true,
    children: <Alert status="error" title="Could not load the details" />,
  },
} satisfies Story;
