import type { Meta, StoryObj } from "@storybook/vue3";
import { CloseButton } from "@mild-ui/vue";

const meta: Meta<typeof CloseButton> = {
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
};

export default meta;

type Story = StoryObj<typeof CloseButton>;

export const Default: Story = {
  render: (args) => ({
    components: { CloseButton },
    setup: () => ({ args }),
    template: '<CloseButton v-bind="args" />',
  }),
};

export const Variants: Story = {
  render: () => ({
    components: { CloseButton },
    template: `
      <div class="flex items-center gap-3">
        <CloseButton />
        <CloseButton size="sm" label="Dismiss notification" />
        <CloseButton variant="outline" round />
        <CloseButton disabled />
      </div>
    `,
  }),
};
