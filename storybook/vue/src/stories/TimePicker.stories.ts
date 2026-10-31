import type { Meta, StoryObj } from "@storybook/vue3";
import { TimePicker } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof TimePicker> = {
  title: "Components/TimePicker",
  component: TimePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A time field of hour, minute and (on a 12-hour clock) AM/PM segments, each a spinbutton: ArrowUp/ArrowDown step, PageUp/PageDown step ten, Home/End jump to the ends, digits type, Left/Right move between segments, Backspace clears. The value is `HH:mm` in the 24-hour clock whatever the display. `locale` picks the clock (`en-US` is 12-hour, `id-ID` 24-hour). Pattern: [WAI-ARIA APG spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/); keyboard tests: `packages/vue/src/components/TimePicker/TimePicker.keyboard.test.ts`.",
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
    "onUpdate:modelValue": { action: "update:modelValue" },
    onChange: { action: "change" },
  },
  args: { ariaLabel: "Start time", defaultValue: "14:30" },
};

export default meta;

type Story = StoryObj<typeof TimePicker>;

const render: Story["render"] = (args) => ({
  components: { TimePicker },
  setup: () => ({ args }),
  template: '<TimePicker v-bind="args" />',
});

export const Default: Story = { render };

export const TwentyFourHour: Story = { args: { hour12: false }, render };

export const Indonesian: Story = { args: { locale: "id-ID", ariaLabel: "Waktu mulai" }, render };

export const FifteenMinuteSteps: Story = {
  args: { minuteStep: 15, defaultValue: "09:00" },
  render,
};

export const BusinessHours: Story = {
  args: { min: "09:00", max: "17:00", locale: "id-ID", defaultValue: "16:30" },
  render,
};

export const Sizes: Story = {
  render: () => ({
    components: { TimePicker },
    template: `
      <div class="flex flex-col gap-3">
        <TimePicker size="sm" aria-label="Small" default-value="14:30" />
        <TimePicker size="md" aria-label="Medium" default-value="14:30" />
        <TimePicker size="lg" aria-label="Large" default-value="14:30" />
      </div>
    `,
  }),
};

export const ReadOnly: Story = { args: { readOnly: true }, render };

export const Disabled: Story = { args: { disabled: true }, render };

export const Controlled: Story = {
  render: () => ({
    components: { TimePicker },
    setup() {
      const value = ref<string | null>("08:15");
      return { value };
    },
    template: `
      <div class="flex flex-col gap-2">
        <TimePicker v-model="value" aria-label="Alarm" />
        <output class="text-sm">{{ value ?? "No time set" }}</output>
      </div>
    `,
  }),
};

/** No time yet: the segments show dashes and the first arrow press starts at midnight. */
export const Empty: Story = { args: { defaultValue: null }, render };

/** The time is being fetched: the field is read-only and marked busy. */
export const Loading: Story = {
  args: { readOnly: true },
  render: (args) => ({
    components: { TimePicker },
    setup: () => ({ args }),
    template: '<TimePicker v-bind="args" aria-busy="true" />',
  }),
};

/** A time is required: the group is flagged invalid and the message is linked. */
export const Error: Story = {
  render: (args) => ({
    components: { TimePicker },
    setup: () => ({ args }),
    template: `
      <div class="flex flex-col gap-2">
        <TimePicker v-bind="args" invalid :default-value="null" aria-describedby="time-error" />
        <p id="time-error" class="text-sm" role="alert">Set a start time before saving.</p>
      </div>
    `,
  }),
};
