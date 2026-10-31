import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Rating } from "@mild-ui/react";

const meta = {
  title: "Components/Rating",
  component: Rating,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A star rating. Interactive ratings are a radio group driven by `@mild-ui/primitives/radio-group`: one tab stop, arrow keys move and rate. A `readOnly` rating is a single image with its value spoken. Pattern: [WAI-ARIA APG radio group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/); keyboard tests: `packages/react/src/components/Rating/Rating.keyboard.test.tsx`.",
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    count: { control: "number" },
    readOnly: { control: "boolean" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    onValueChange: { action: "valueChange" },
  },
  args: { "aria-label": "Rate this article", defaultValue: 3 },
} satisfies Meta<typeof Rating>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Sizes = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Rating aria-label="Small" size="sm" defaultValue={2} />
      <Rating aria-label="Medium" size="md" defaultValue={3} />
      <Rating aria-label="Large" size="lg" defaultValue={4} />
    </div>
  ),
} satisfies Story;

export const ReadOnly = { args: { readOnly: true, defaultValue: 4 } } satisfies Story;

export const TenStars = { args: { count: 10, defaultValue: 7 } } satisfies Story;

export const Disabled = { args: { disabled: true } } satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState(2);
  return (
    <div className="flex flex-col gap-2">
      <Rating aria-label="Service" value={value} onValueChange={setValue} />
      <output className="text-sm">{value} of 5</output>
    </div>
  );
}

export const Controlled = { render: () => <ControlledDemo /> } satisfies Story;

/** Not rated yet: no star is checked and the first one is the tab stop. */
export const Empty = { args: { defaultValue: 0 } } satisfies Story;

/** The rating is on its way: the stars are disabled and marked busy. */
export const Loading = { args: { disabled: true, "aria-busy": true } } satisfies Story;

/** A rating is required: the group is flagged invalid and the message is linked. */
export const Error = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Rating
        aria-label="Rate this article"
        invalid
        defaultValue={0}
        aria-describedby="rating-error"
      />
      <p id="rating-error" className="text-sm" role="alert">
        Please choose a rating before sending.
      </p>
    </div>
  ),
} satisfies Story;
