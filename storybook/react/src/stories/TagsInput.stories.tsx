import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { TagsInput } from "@mild-ui/react";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const meta = {
  title: "Forms/TagsInput",
  component: TagsInput,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "Free-text tags. Enter or a separator key adds the typed text, Backspace in the empty field removes the last tag, pasted lists are split. Rules from `@mild-ui/primitives/tags`. Tests: `packages/react/src/components/TagsInput/TagsInput.test.tsx`.",
      },
    },
  },
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    invalid: { control: "boolean" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    addOnBlur: { control: "boolean" },
    allowDuplicates: { control: "boolean" },
    max: { control: "number" },
    onValueChange: { action: "valueChange" },
    onTokenRejected: { action: "tokenRejected" },
  },
  args: { "aria-label": "Tags", placeholder: "Add a tag" },
  decorators: [
    (Story) => (
      <div style={{ width: 360 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TagsInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = { args: { defaultValue: ["react", "vue"] } } satisfies Story;

export const Emails = {
  args: {
    "aria-label": "Recipients",
    placeholder: "Add an email",
    separators: [",", ";", " "],
    validate: (token: string) => EMAIL.test(token),
  },
} satisfies Story;

export const MaxThree = { args: { max: 3, defaultValue: ["a", "b"] } } satisfies Story;

export const Controlled = {
  render: (args) => {
    const [tags, setTags] = React.useState<string[]>(["one"]);
    return (
      <div className="flex flex-col gap-2">
        <TagsInput {...args} value={tags} onValueChange={setTags} />
        <p className="text-sm">Value: {JSON.stringify(tags)}</p>
      </div>
    );
  },
} satisfies Story;

/** No tags yet: the placeholder shows. */
export const Empty = { args: { defaultValue: [] } } satisfies Story;

/** Tags are being saved: the field is read-only and busy. */
export const Loading = {
  args: { readOnly: true, defaultValue: ["saving"], "aria-busy": true },
} satisfies Story;

/** A tag was refused: the field is flagged invalid and the message is linked. */
export const ErrorState = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      <TagsInput {...args} invalid aria-describedby="tags-error" defaultValue={[]} />
      <p id="tags-error" className="text-sm" role="alert">
        Add at least one tag.
      </p>
    </div>
  ),
} satisfies Story;
