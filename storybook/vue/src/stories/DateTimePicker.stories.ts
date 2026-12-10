import type { Meta, StoryObj } from "@storybook/vue3";
import { DateTimePicker, Text } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof DateTimePicker> = {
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
    "onUpdate:modelValue": { action: "update:modelValue" },
  },
  args: {
    defaultValue: new Date("2025-01-15T02:30:00.000Z"),
    timeZone: "Asia/Jakarta",
    locale: "en-US",
  },
};

export default meta;

type Story = StoryObj<typeof DateTimePicker>;

export const Default: Story = {
  render: (args) => ({
    components: { DateTimePicker },
    setup: () => ({ args }),
    template: '<DateTimePicker v-bind="args" />',
  }),
};

const INSTANT = new Date("2025-01-15T02:30:00.000Z");

/** One instant, 2025-01-15 02:30 UTC, on eight clocks: Indonesia's WIB, WITA and WIT, then others. */
export const TimeZones: Story = {
  render: () => ({
    components: { DateTimePicker },
    setup: () => ({
      instant: INSTANT,
      zones: [
        "Asia/Jakarta",
        "Asia/Makassar",
        "Asia/Jayapura",
        "America/New_York",
        "Pacific/Kiritimati",
        "America/St_Johns",
        "Asia/Kathmandu",
      ],
    }),
    template: `
      <div class="flex flex-col items-start gap-3">
        <DateTimePicker
          v-for="zone in zones"
          :key="zone"
          :label="'Date and time in ' + zone"
          :default-value="instant"
          :time-zone="zone"
          locale="en-US"
          max-time="23:59"
        />
      </div>
    `,
  }),
};

export const States: Story = {
  render: () => ({
    components: { DateTimePicker },
    setup: () => ({ instant: INSTANT }),
    template: `
      <div class="flex flex-col items-start gap-3">
        <DateTimePicker label="Empty" time-zone="Asia/Jakarta" locale="en-US" />
        <DateTimePicker label="Small" size="sm" :default-value="instant" time-zone="UTC" locale="en-GB" />
        <DateTimePicker label="Invalid" invalid time-zone="Asia/Jakarta" locale="en-US" />
        <DateTimePicker label="Disabled" disabled :default-value="instant" time-zone="Asia/Jakarta" locale="en-US" />
      </div>
    `,
  }),
};

/** 01:30 in New York on the night clocks spring ahead: ArrowUp on the hour gives 03:30. */
export const Controlled: Story = {
  render: () => ({
    components: { DateTimePicker, Text },
    setup: () => ({ value: ref<Date | null>(new Date("2025-03-09T06:30:00.000Z")) }),
    template: `
      <div class="flex flex-col items-start gap-2">
        <DateTimePicker label="Flight departs" v-model="value" time-zone="America/New_York" locale="en-US" />
        <Text as="p" font-size="sm" color="muted">Instant: {{ value ? value.toISOString() : "null" }}</Text>
      </div>
    `,
  }),
};
