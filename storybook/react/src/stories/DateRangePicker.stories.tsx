import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { DateRangePicker, Text, type DateRange } from "@mild-ui/react";

const meta = {
  title: "Components/DateRangePicker",
  component: DateRangePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A start and an end date field, typed like a DatePicker's, and a button that opens one Calendar to pick both: the first pick is the start, the next (the same day or later) the end, which closes it. The value is `{ start, end }`, ISO dates or `null`. Behaviour from `@mild-ui/primitives/calendar` and `@mild-ui/primitives/popover`; keyboard contract: `packages/test-cases/src/keyboard/date-range-picker.keys.ts`.",
      },
    },
  },
  argTypes: {
    locale: { control: "select", options: ["en-US", "en-GB", "id-ID", "de-DE", "ja-JP"] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    invalid: { control: "boolean" },
    onValueChange: { action: "valueChange" },
  },
  args: {
    "aria-label": "Stay",
    defaultValue: { start: "2025-03-03", end: "2025-03-08" },
    locale: "en-US",
  },
} satisfies Meta<typeof DateRangePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

/** The calendar open on the range. */
export const Open = {
  args: { defaultOpen: true },
  render: (args) => (
    <div className="h-96">
      <DateRangePicker {...args} />
    </div>
  ),
} satisfies Story;

export const States = {
  render: () => (
    <div className="flex flex-col gap-3">
      <DateRangePicker aria-label="Small" size="sm" locale="en-US" />
      <DateRangePicker
        aria-label="Check-in and check-out"
        startLabel="Check-in"
        endLabel="Check-out"
        locale="en-GB"
        defaultValue={{ start: "2025-03-03", end: null }}
      />
      <DateRangePicker aria-label="Invalid" invalid locale="en-US" />
      <DateRangePicker aria-label="Disabled" disabled locale="en-US" />
    </div>
  ),
} satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState<DateRange>({ start: "2025-05-01", end: null });
  return (
    <div className="flex flex-col gap-2">
      <DateRangePicker aria-label="Trip" value={value} onValueChange={setValue} locale="en-US" />
      <Text as="p" fontSize="sm" color="muted">
        From {value.start ?? "…"} to {value.end ?? "…"}
      </Text>
    </div>
  );
}

export const Controlled = {
  render: () => <ControlledDemo />,
} satisfies Story;
