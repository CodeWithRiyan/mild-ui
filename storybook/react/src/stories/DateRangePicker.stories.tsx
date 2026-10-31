import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { DateRangePicker, type DateRange } from "@mild-ui/react";

const MARCH_9 = new Date(2024, 2, 9);
const MARCH_15 = new Date(2024, 2, 15);
const TODAY = new Date(2024, 2, 13);

const meta = {
  title: "Components/DateRangePicker",
  component: DateRangePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "**Beta.** A button that opens a calendar to pick a range of days: the first click sets the start, the second the end (an earlier second click swaps them) and the days in between are painted while you hover. The popup closes once the range is complete. The props may still change in a minor release. Pattern: [WAI-ARIA APG date picker dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/); keyboard tests: `packages/react/src/components/DateRangePicker/DateRangePicker.keyboard.test.tsx`.",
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
  args: { "aria-label": "Stay", defaultMonth: MARCH_9, today: TODAY },
  decorators: [
    (Story) => (
      <div style={{ width: "22rem", minHeight: "24rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DateRangePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithValue = {
  args: { defaultValue: { start: MARCH_9, end: MARCH_15 }, clearable: true },
} satisfies Story;

export const Indonesian = {
  args: {
    locale: "id-ID",
    "aria-label": "Menginap",
    defaultValue: { start: MARCH_9, end: MARCH_15 },
  },
} satisfies Story;

export const MinAndMax = {
  args: { min: new Date(2024, 2, 5), max: new Date(2024, 2, 25) },
} satisfies Story;

export const OpenOnLoad = {
  args: { defaultOpen: true, defaultValue: { start: MARCH_9, end: MARCH_15 } },
} satisfies Story;

function ControlledDemo() {
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  return (
    <div className="flex flex-col gap-2">
      <DateRangePicker
        aria-label="Trip"
        defaultMonth={MARCH_9}
        today={TODAY}
        value={range}
        onValueChange={setRange}
        clearable
      />
      <output className="text-sm">
        {range.start && range.end
          ? `${range.start.toDateString()} to ${range.end.toDateString()}`
          : "No range chosen"}
      </output>
    </div>
  );
}

export const Controlled = { render: () => <ControlledDemo /> } satisfies Story;

/** Nothing is picked: the trigger shows the range placeholder. */
export const Empty = { args: { placeholder: "Check-in to check-out" } } satisfies Story;

/** Availability is loading: the trigger is disabled and marked busy. */
export const Loading = { args: { disabled: true, "aria-busy": true } } satisfies Story;

/** A range is required: the trigger is flagged invalid and the message is linked. */
export const Error = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      <DateRangePicker {...args} invalid aria-describedby="stay-error" />
      <p id="stay-error" className="text-sm" role="alert">
        Choose your check-in and check-out days.
      </p>
    </div>
  ),
} satisfies Story;
