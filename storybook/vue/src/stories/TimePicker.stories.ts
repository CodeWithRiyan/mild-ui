import type { Meta, StoryObj } from "@storybook/vue3";
import { Text, TimePicker } from "@mild-ui/vue";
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
          'A time: an hour and a minute, each a [WAI-ARIA APG spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/), and a button that opens the hours and the minutes as two [listboxes](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) (an hour, then a minute; Enter or a click picks). By default the time runs from 00:00 to 12:00 (`min`, `max`): at 12 the minute is 00 and cannot change, so 12:59 cannot be picked; `max="23:59"` allows the whole day. ArrowUp / ArrowDown change the focused segment, ArrowLeft / ArrowRight move between them, typing "9" or "1" "1" sets the hour and moves on, Backspace empties it. The value is "HH:mm" once both are set, else `null`. Behaviour from `@mild-ui/primitives/time-field` and `@mild-ui/primitives/listbox`; keyboard contract: `packages/test-cases/src/keyboard/time-picker.keys.ts`.',
      },
    },
  },
  argTypes: {
    minuteStep: { control: "select", options: [1, 5, 15, 30] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    invalid: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
  },
  args: { label: "Alarm", defaultValue: "07:30" },
};

export default meta;

type Story = StoryObj<typeof TimePicker>;

export const Default: Story = {
  render: (args) => ({
    components: { TimePicker },
    setup: () => ({ args }),
    template: '<TimePicker v-bind="args" />',
  }),
};

/** The list of hours and minutes, open on the value. */
export const Open: Story = {
  args: { label: "Alarm", defaultValue: "07:30", defaultOpen: true },
  render: (args) => ({
    components: { TimePicker },
    setup: () => ({ args }),
    template: '<div class="h-80"><TimePicker v-bind="args" /></div>',
  }),
};

/** `max="23:59"`: the hours go to 23. */
export const WholeDay: Story = {
  ...Default,
  args: { label: "Departure", defaultValue: "18:30", max: "23:59" },
};

/** ArrowUp / ArrowDown move the minutes by a quarter of an hour. */
export const Steps: Story = {
  ...Default,
  args: { label: "Meeting", defaultValue: "10:00", minuteStep: 15 },
};

export const States: Story = {
  render: () => ({
    components: { TimePicker },
    template: `
      <div class="flex flex-col items-start gap-3">
        <TimePicker label="Empty" />
        <TimePicker label="Small" size="sm" default-value="09:05" />
        <TimePicker label="Large" size="lg" default-value="11:45" />
        <TimePicker label="Past 12:00" default-value="18:30" />
        <TimePicker label="Disabled" disabled default-value="12:00" />
      </div>
    `,
  }),
};

export const Controlled: Story = {
  render: () => ({
    components: { Text, TimePicker },
    setup: () => ({ value: ref<string | null>("08:15") }),
    template: `
      <div class="flex flex-col gap-2">
        <TimePicker label="Opens at" v-model="value" />
        <Text as="p" font-size="sm" color="muted">Value: {{ value ?? "null" }}</Text>
      </div>
    `,
  }),
};
