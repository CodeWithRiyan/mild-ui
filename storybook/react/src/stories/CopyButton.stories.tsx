import type { Meta, StoryObj } from "@storybook/react";
import { Code, CopyButton } from "@mild-ui/react";

const meta = {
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
  args: { value: "pnpm add @mild-ui/react" },
} satisfies Meta<typeof CopyButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <div className="flex items-center gap-3">
      <Code>{args.value}</Code>
      <CopyButton {...args} />
    </div>
  ),
} satisfies Story;

export const CustomLabels = {
  args: { value: "https://mild-ui.dev/docs", label: "Copy link", copiedLabel: "Link copied" },
} satisfies Story;

export const Sizes = {
  render: () => (
    <div className="flex items-center gap-3">
      <CopyButton value="sm" size="sm" />
      <CopyButton value="md" />
      <CopyButton value="lg" size="lg" />
      <CopyButton value="disabled" disabled />
    </div>
  ),
} satisfies Story;
