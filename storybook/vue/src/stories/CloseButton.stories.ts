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

export const Sizes: Story = {
  render: () => ({
    components: { CloseButton },
    template: `
      <div class="flex items-center gap-3">
        <CloseButton size="xs" />
        <CloseButton size="sm" />
        <CloseButton size="md" />
        <CloseButton size="lg" />
      </div>
    `,
  }),
};

export const CustomLabel: Story = {
  render: () => ({
    components: { CloseButton },
    template: '<CloseButton size="sm" label="Dismiss notification" />',
  }),
};

export const OutlineRound: Story = {
  render: () => ({
    components: { CloseButton },
    template: '<CloseButton variant="outline" round />',
  }),
};

export const Disabled: Story = {
  render: () => ({
    components: { CloseButton },
    template: "<CloseButton disabled />",
  }),
};
