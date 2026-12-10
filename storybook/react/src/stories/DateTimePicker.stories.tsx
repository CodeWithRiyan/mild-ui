import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { DateTimePicker, Text } from "@mild-ui/react";

const meta = {
  title: "Components/DateTimePicker",
  component: DateTimePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A date and a time on the clock of a time zone, shown next to them ("Asia/Jakarta (GMT+7)"). The value is an instant (`Date`): the same value shows 09:30 in Jakarta and 21:30 the day before in New York. Daylight-saving gaps move a time forward (02:30 on the night New York springs ahead is 03:30). The time runs from `minTime` to `maxTime`, by default 00:00 to 12:00 like the TimePicker (`maxTime="23:59"` for the whole day). Conversions from `@mild-ui/primitives/calendar`; keyboard contract: `packages/test-cases/src/keyboard/date-time-picker.keys.ts`.',
      },
    },
  },
  argTypes: {
    timeZone: {
      control: "select",
      options: [
        "UTC",
        "Asia/Jakarta",
        "Asia/Makassar",
        "Asia/Jayapura",
        "America/New_York",
        "Pacific/Kiritimati",
        "Pacific/Pago_Pago",
        "America/St_Johns",
        "Asia/Kathmandu",
      ],
    },
    locale: { control: "select", options: ["en-US", "en-GB", "id-ID", "de-DE", "ja-JP"] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    invalid: { control: "boolean" },
    onValueChange: { action: "valueChange" },
  },
  args: {
    defaultValue: new Date("2025-01-15T02:30:00.000Z"),
    timeZone: "Asia/Jakarta",
    locale: "en-US",
  },
} satisfies Meta<typeof DateTimePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

const INSTANT = new Date("2025-01-15T02:30:00.000Z");

/** One instant, 2025-01-15 02:30 UTC, on eight clocks: Indonesia's WIB, WITA and WIT, then others. */
export const TimeZones = {
  render: () => (
    <div className="flex flex-col items-start gap-3">
      {[
        "Asia/Jakarta",
        "Asia/Makassar",
        "Asia/Jayapura",
        "America/New_York",
        "Pacific/Kiritimati",
        "America/St_Johns",
        "Asia/Kathmandu",
      ].map((zone) => (
        <DateTimePicker
          key={zone}
          label={`Date and time in ${zone}`}
          defaultValue={INSTANT}
          timeZone={zone}
          locale="en-US"
          maxTime="23:59"
        />
      ))}
    </div>
  ),
} satisfies Story;

export const States = {
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <DateTimePicker label="Empty" timeZone="Asia/Jakarta" locale="en-US" />
      <DateTimePicker
        label="Small"
        size="sm"
        defaultValue={INSTANT}
        timeZone="UTC"
        locale="en-GB"
      />
      <DateTimePicker label="Invalid" invalid timeZone="Asia/Jakarta" locale="en-US" />
      <DateTimePicker
        label="Disabled"
        disabled
        defaultValue={INSTANT}
        timeZone="Asia/Jakarta"
        locale="en-US"
      />
    </div>
  ),
} satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState<Date | null>(new Date("2025-03-09T06:30:00.000Z"));
  return (
    <div className="flex flex-col items-start gap-2">
      <DateTimePicker
        label="Flight departs"
        value={value}
        onValueChange={setValue}
        timeZone="America/New_York"
        locale="en-US"
      />
      <Text as="p" fontSize="sm" color="muted">
        Instant: {value ? value.toISOString() : "null"}
      </Text>
    </div>
  );
}

/** 01:30 in New York on the night clocks spring ahead: ArrowUp on the hour gives 03:30. */
export const Controlled = {
  render: () => <ControlledDemo />,
} satisfies Story;
