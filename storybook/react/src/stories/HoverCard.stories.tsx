import type { Meta, StoryObj } from "@storybook/react";
import { Alert, HoverCard, Link, Spinner } from "@mild-ui/react";

const meta = {
  title: "Overlay/HoverCard",
  component: HoverCard,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A preview that opens after a pause of the pointer on a trigger, or at once on keyboard focus, and stays while the pointer is on the trigger or the card. Escape and a press outside close it. Timing from `createHoverIntent` in `@mild-ui/primitives/popover`; tests: `packages/react/src/components/HoverCard/HoverCard.test.tsx`.",
      },
    },
  },
  argTypes: {
    placement: { control: "select", options: ["top", "bottom", "left", "right"] },
    size: { control: "select", options: ["sm", "md", "lg"] },
    openDelay: { control: "number" },
    closeDelay: { control: "number" },
    disabled: { control: "boolean" },
    trigger: { control: false },
    children: { control: false },
  },
  args: {
    label: "Profile",
    trigger: <Link href="#mild">@mild</Link>,
    children: <p>The mild-ui design system. Accessible components for React and Vue.</p>,
  },
} satisfies Meta<typeof HoverCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Empty = {
  args: { defaultOpen: true, children: <p>No preview available.</p> },
} satisfies Story;

export const Loading = {
  args: {
    defaultOpen: true,
    children: (
      <div aria-busy="true" className="flex items-center gap-2">
        <Spinner size="sm" /> Loading preview
      </div>
    ),
  },
} satisfies Story;

export const ErrorState = {
  args: {
    defaultOpen: true,
    children: <Alert status="error" title="Could not load the preview" />,
  },
} satisfies Story;
