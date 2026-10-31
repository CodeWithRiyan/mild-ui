import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { DateTimePicker } from "@mild-ui/react";

const START = new Date(2024, 2, 9, 14, 30);
const TODAY = new Date(2024, 2, 13);

const meta = {
  title: "Components/DateTimePicker",
  component: DateTimePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A button that opens a calendar and a time field in one dialog. The day and the time are local, so the result does not shift with the time zone. The popup stays open while you adjust both; Done, Escape or a press outside closes it. A value is reported as soon as a day is chosen (at 00:00 until a time is set). Pattern: [WAI-ARIA APG date picker dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/); keyboard tests: `packages/react/src/components/DateTimePicker/DateTimePicker.keyboard.test.tsx`.",
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    locale: { control: "radio", options: ["en-US", "id-ID"] },
    hour12: { control: "boolean" },
    minuteStep: { control: "number" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    clearable: { control: "boolean" },
    onValueChange: { action: "valueChange" },
  },
  args: { "aria-label": "Starts", defaultMonth: START, today: TODAY },
  decorators: [
    (Story) => (
      <div style={{ width: "20rem", minHeight: "30rem" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DateTimePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithValue = { args: { defaultValue: START, clearable: true } } satisfies Story;

export const Indonesian = {
  args: { locale: "id-ID", "aria-label": "Mulai", defaultValue: START },
} satisfies Story;

export const TwentyFourHour = { args: { hour12: false, defaultValue: START } } satisfies Story;

export const QuarterHours = { args: { minuteStep: 15, defaultValue: START } } satisfies Story;

export const OpenOnLoad = { args: { defaultOpen: true, defaultValue: START } } satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState<Date | null>(null);
  return (
    <div className="flex flex-col gap-2">
      <DateTimePicker
        aria-label="Meeting"
        defaultMonth={START}
        today={TODAY}
        value={value}
        onValueChange={setValue}
        clearable
      />
      <output className="text-sm">{value ? value.toString() : "Nothing scheduled"}</output>
    </div>
  );
}

export const Controlled = { render: () => <ControlledDemo /> } satisfies Story;

/** Nothing is picked: the trigger shows the placeholder. */
export const Empty = { args: { placeholder: "When does it start?" } } satisfies Story;

/** Slots are loading: the trigger is disabled and marked busy. */
export const Loading = { args: { disabled: true, "aria-busy": true } } satisfies Story;

/** A date and time are required: the trigger is flagged invalid and the message is linked. */
export const Error = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      <DateTimePicker {...args} invalid aria-describedby="meeting-error" />
      <p id="meeting-error" className="text-sm" role="alert">
        Choose when the meeting starts.
      </p>
    </div>
  ),
} satisfies Story;
