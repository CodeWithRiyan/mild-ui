import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { TimePicker } from "@mild-ui/react";

const meta = {
  title: "Components/TimePicker",
  component: TimePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A time field of hour, minute and (on a 12-hour clock) AM/PM segments, each a spinbutton: ArrowUp/ArrowDown step, PageUp/PageDown step ten, Home/End jump to the ends, digits type, Left/Right move between segments, Backspace clears. The value is `HH:mm` in the 24-hour clock whatever the display. `locale` picks the clock (`en-US` is 12-hour, `id-ID` 24-hour). Pattern: [WAI-ARIA APG spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/); keyboard tests: `packages/react/src/components/TimePicker/TimePicker.keyboard.test.tsx`.",
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    locale: { control: "radio", options: ["en-US", "id-ID"] },
    hour12: { control: "boolean" },
    minuteStep: { control: "number" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    invalid: { control: "boolean" },
    onValueChange: { action: "valueChange" },
  },
  args: { "aria-label": "Start time", defaultValue: "14:30" },
} satisfies Meta<typeof TimePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const TwentyFourHour = { args: { hour12: false } } satisfies Story;

export const Indonesian = {
  args: { locale: "id-ID", "aria-label": "Waktu mulai" },
} satisfies Story;

export const FifteenMinuteSteps = {
  args: { minuteStep: 15, defaultValue: "09:00" },
} satisfies Story;

export const BusinessHours = {
  args: { min: "09:00", max: "17:00", locale: "id-ID", defaultValue: "16:30" },
} satisfies Story;

export const Sizes = {
  render: (args) => (
    <div className="flex flex-col gap-3">
      <TimePicker {...args} size="sm" aria-label="Small" />
      <TimePicker {...args} size="md" aria-label="Medium" />
      <TimePicker {...args} size="lg" aria-label="Large" />
    </div>
  ),
} satisfies Story;

export const ReadOnly = { args: { readOnly: true } } satisfies Story;

export const Disabled = { args: { disabled: true } } satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState<string | null>("08:15");
  return (
    <div className="flex flex-col gap-2">
      <TimePicker aria-label="Alarm" value={value} onValueChange={setValue} />
      <output className="text-sm">{value ?? "No time set"}</output>
    </div>
  );
}

export const Controlled = { render: () => <ControlledDemo /> } satisfies Story;

/** No time yet: the segments show dashes and the first arrow press starts at midnight. */
export const Empty = { args: { defaultValue: null } } satisfies Story;

/** The time is being fetched: the field is read-only and marked busy. */
export const Loading = { args: { readOnly: true, "aria-busy": true } } satisfies Story;

/** A time is required: the group is flagged invalid and the message is linked. */
export const Error = {
  render: (args) => (
    <div className="flex flex-col gap-2">
      <TimePicker {...args} invalid defaultValue={null} aria-describedby="time-error" />
      <p id="time-error" className="text-sm" role="alert">
        Set a start time before saving.
      </p>
    </div>
  ),
} satisfies Story;
