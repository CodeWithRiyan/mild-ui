import type { Meta, StoryObj } from "@storybook/react";
import { CloseButton } from "@mild-ui/react";

const meta = {
  title: "Components/CloseButton",
  component: CloseButton,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A ghost `IconButton` with an X glyph, for dismissing dialogs, alerts and toasts. Its accessible name defaults to "Close"; pass `label` to say what it closes.',
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    variant: {
      control: "select",
      options: ["primary", "secondary", "outline", "ghost", "link", "destructive"],
    },
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl"] },
    round: { control: "boolean" },
    disabled: { control: "boolean" },
    onClick: { action: "click" },
  },
  args: {},
} satisfies Meta<typeof CloseButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Variants = {
  render: () => (
    <div className="flex items-center gap-3">
      <CloseButton />
      <CloseButton size="sm" label="Dismiss notification" />
      <CloseButton variant="outline" round />
      <CloseButton disabled />
    </div>
  ),
} satisfies Story;
