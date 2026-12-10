import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Rating, Text } from "@mild-ui/react";

const meta = {
  title: "Components/Rating",
  component: Rating,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A rating out of `max` stars: a radio group (one tab stop, arrow keys that move and check, Space), per the [WAI-ARIA APG radio group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/); behaviour from `@mild-ui/primitives/radio-group`. `readOnly` shows a value as an image of stars (`role="img"`, "Rated 4 out of 5"), not a control.',
      },
    },
  },
  argTypes: {
    max: { control: "number" },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    readOnly: { control: "boolean" },
    disabled: { control: "boolean" },
    onValueChange: { action: "valueChange" },
  },
  args: { defaultValue: 3 },
} satisfies Meta<typeof Rating>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

function ReviewDemo() {
  const [value, setValue] = useState(0);
  return (
    <div className="flex flex-col gap-2 items-start">
      <Rating label="Your rating" value={value} onValueChange={setValue} size="lg" />
      <Text as="p" fontSize="sm" color="muted">
        {value === 0 ? "Not rated yet" : `You gave ${value} out of 5`}
      </Text>
    </div>
  );
}

export const Controlled = {
  render: () => <ReviewDemo />,
} satisfies Story;

/** Read-only: an image of the value, for a product page. */
export const ReadOnly = {
  name: "Read-only",
  render: () => (
    <div className="flex flex-col gap-2">
      <Rating value={4} readOnly size="sm" />
      <Rating value={2} max={10} readOnly />
    </div>
  ),
} satisfies Story;
