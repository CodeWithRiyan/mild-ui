import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { DatePicker } from "@mild-ui/react";

const MARCH_9 = new Date(2024, 2, 9);
const TODAY = new Date(2024, 2, 13);

const meta = {
  title: "Components/DatePicker",
  component: DatePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A button that opens a calendar in a dialog to pick one day. The popup is anchored by `@mild-ui/primitives/positioner`, flips at the viewport edge and joins the overlay stack, so Escape closes the topmost layer only. `min`, `max` and `isDateDisabled` disable days; the week starts on Monday for `id-ID`; the day is a local date and never shifts with the time zone. Pattern: [WAI-ARIA APG date picker dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/); keyboard tests: `packages/react/src/components/DatePicker/DatePicker.keyboard.test.tsx`.",
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    locale: { control: "radio", options: ["en-US", "id-ID"] },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    clearable: { control: "boolean" },
    onValueChange: { action: "valueChange" },
  },
  args: { "aria-label": "Birthday", defaultMonth: MARCH_9, today: TODAY },
  decorators: [
    (Story) => (
      <div style={{ width: "18rem", minHeight: "24rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DatePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithValue = { args: { defaultValue: MARCH_9, clearable: true } } satisfies Story;

export const Indonesian = {
  args: { locale: "id-ID", "aria-label": "Tanggal lahir", defaultValue: MARCH_9 },
} satisfies Story;

export const MinAndMax = {
  args: { min: new Date(2024, 2, 5), max: new Date(2024, 2, 20) },
} satisfies Story;

export const Sizes = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      <DatePicker {...args} size="sm" aria-label="Small" />
      <DatePicker {...args} size="md" aria-label="Medium" />
      <DatePicker {...args} size="lg" aria-label="Large" />
    </div>
  ),
} satisfies Story;

export const Disabled = { args: { disabled: true, defaultValue: MARCH_9 } } satisfies Story;

export const OpenOnLoad = { args: { defaultOpen: true } } satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState<Date | null>(null);
  return (
    <div className="flex flex-col gap-2">
      <DatePicker
        aria-label="Delivery"
        defaultMonth={MARCH_9}
        today={TODAY}
        value={value}
        onValueChange={setValue}
        clearable
      />
      <output className="text-sm">{value ? value.toDateString() : "No day chosen"}</output>
    </div>
  );
}

export const Controlled = { render: () => <ControlledDemo /> } satisfies Story;

/** Nothing is picked: the trigger shows the placeholder. */
export const Empty = { args: { placeholder: "Pick a birthday" } } satisfies Story;

/** Availability is loading: the trigger is disabled and marked busy. */
export const Loading = { args: { disabled: true, "aria-busy": true } } satisfies Story;

/** A date is required: the trigger is flagged invalid and the message is linked. */
export const Error = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      <DatePicker {...args} invalid aria-describedby="birthday-error" />
      <p id="birthday-error" className="text-sm" role="alert">
        Please choose your birthday.
      </p>
    </div>
  ),
} satisfies Story;
