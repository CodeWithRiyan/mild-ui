import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { TagsInput, Text } from "@mild-ui/react";

const meta = {
  title: "Components/TagsInput",
  component: TagsInput,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'Tags typed into a field: Enter or a comma adds one, Backspace in the empty input removes the last, a paste of "a, b, c" adds three. A duplicate, a tag past `max` or one `validate` refuses is not added, and a polite status says why. Behaviour from `@mild-ui/primitives/tags-input`; keyboard contract: `packages/test-cases/src/keyboard/tags-input.keys.ts`.',
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    max: { control: "number" },
    allowDuplicates: { control: "boolean" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    onValueChange: { action: "valueChange" },
  },
  args: { "aria-label": "Topics", defaultValue: ["design", "tokens"], placeholder: "Add a topic" },
} satisfies Meta<typeof TagsInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <div className="w-80">
      <TagsInput {...args} />
    </div>
  ),
} satisfies Story;

const emailCheck = (tag: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tag) ? null : `"${tag}" is not an email address.`;

/** At most three, each an email address: paste "a@x.io, b@y.io, nope". */
export const Rules = {
  args: {
    "aria-label": "Invite",
    defaultValue: ["ada@example.com"],
    max: 3,
    validate: emailCheck,
    placeholder: "Email, then Enter",
  },
  render: (args) => (
    <div className="w-96">
      <TagsInput {...args} />
    </div>
  ),
} satisfies Story;

export const States = {
  render: () => (
    <div className="flex flex-col gap-3 w-80">
      <TagsInput aria-label="Small" size="sm" defaultValue={["one"]} />
      <TagsInput aria-label="Invalid" invalid placeholder="At least one" />
      <TagsInput aria-label="Disabled" disabled defaultValue={["locked"]} />
    </div>
  ),
} satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState<string[]>(["react"]);
  return (
    <div className="flex flex-col gap-2 w-80">
      <TagsInput aria-label="Skills" value={value} onValueChange={setValue} />
      <Text as="p" fontSize="sm" color="muted">
        Value: {JSON.stringify(value)}
      </Text>
    </div>
  );
}

export const Controlled = {
  render: () => <ControlledDemo />,
} satisfies Story;
