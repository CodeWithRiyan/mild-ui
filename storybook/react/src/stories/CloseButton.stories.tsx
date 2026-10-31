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
          'A ghost `IconButton` with an X glyph. `label` is its accessible name (default "Close"); the glyph is hidden from assistive technology. Native button keyboard behaviour: Enter and Space press it. Pattern: [WAI-ARIA APG button](https://www.w3.org/WAI/ARIA/apg/patterns/button/).',
      },
    },
  },
  argTypes: {
    label: { control: "text" },
    size: { control: "radio", options: ["xs", "sm", "md", "lg"] },
    variant: { control: "select", options: ["ghost", "outline", "secondary"] },
    round: { control: "boolean" },
    disabled: { control: "boolean" },
    onClick: { action: "click" },
  },
} satisfies Meta<typeof CloseButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Sizes = {
  render: () => (
    <div className="flex items-center gap-3">
      <CloseButton size="xs" />
      <CloseButton size="sm" />
      <CloseButton size="md" />
      <CloseButton size="lg" />
    </div>
  ),
} satisfies Story;

export const CustomLabel = {
  render: () => <CloseButton size="sm" label="Dismiss notification" />,
} satisfies Story;

export const OutlineRound = {
  render: () => <CloseButton variant="outline" round />,
} satisfies Story;

export const Disabled = {
  args: { disabled: true },
} satisfies Story;
