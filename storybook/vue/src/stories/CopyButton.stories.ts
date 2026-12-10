import type { Meta, StoryObj } from "@storybook/vue3";
import { Code, CopyButton } from "@mild-ui/vue";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Copies `value` with `navigator.clipboard.writeText`. A polite live region (`role="status"`) says "Copied"; if the clipboard is missing (an http page) or blocked (a permission, an iframe), it says so and how to copy by hand. Behaviour from `@mild-ui/primitives/clipboard`; keyboard contract: `packages/test-cases/src/keyboard/copy-button.keys.ts`.',
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    onCopy: { action: "copy" },
    onError: { action: "error" },
  },
  args: { value: "pnpm add @mild-ui/vue" },
};

export default meta;

type Story = StoryObj<typeof CopyButton>;

export const Default: Story = {
  render: (args) => ({
    components: { Code, CopyButton },
    setup: () => ({ args }),
    template:
      '<div class="flex items-center gap-3"><Code>{{ args.value }}</Code><CopyButton v-bind="args" /></div>',
  }),
};

export const CustomLabels: Story = {
  args: { value: "https://mild-ui.dev/docs", label: "Copy link", copiedLabel: "Link copied" },
  render: (args) => ({
    components: { CopyButton },
    setup: () => ({ args }),
    template: '<CopyButton v-bind="args" />',
  }),
};

export const Sizes: Story = {
  render: () => ({
    components: { CopyButton },
    template: `
      <div class="flex items-center gap-3">
        <CopyButton value="sm" size="sm" />
        <CopyButton value="md" />
        <CopyButton value="lg" size="lg" />
        <CopyButton value="disabled" disabled />
      </div>
    `,
  }),
};
