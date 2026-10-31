import type { Meta, StoryObj } from "@storybook/vue3";
import { DateTimePicker } from "@mild-ui/vue";
import { ref } from "vue";

const START = new Date(2024, 2, 9, 14, 30);
const TODAY = new Date(2024, 2, 13);

const meta: Meta<typeof DateTimePicker> = {
  title: "Components/DateTimePicker",
  component: DateTimePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A button that opens a calendar and a time field in one dialog. The day and the time are local, so the result does not shift with the time zone. The popup stays open while you adjust both; Done, Escape or a press outside closes it. A value is reported as soon as a day is chosen (at 00:00 until a time is set). Pattern: [WAI-ARIA APG date picker dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/); keyboard tests: `packages/vue/src/components/DateTimePicker/DateTimePicker.test.ts`.",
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
    "onUpdate:modelValue": { action: "update:modelValue" },
    onChange: { action: "change" },
  },
  args: { ariaLabel: "Starts", defaultMonth: START, today: TODAY },
};

export default meta;

type Story = StoryObj<typeof DateTimePicker>;

const render: Story["render"] = (args) => ({
  components: { DateTimePicker },
  setup: () => ({ args }),
  template: '<div style="width: 20rem; min-height: 30rem"><DateTimePicker v-bind="args" /></div>',
});

export const Default: Story = { render };

export const WithValue: Story = { args: { defaultValue: START, clearable: true }, render };

export const Indonesian: Story = {
  args: { locale: "id-ID", ariaLabel: "Mulai", defaultValue: START },
  render,
};

export const TwentyFourHour: Story = { args: { hour12: false, defaultValue: START }, render };

export const QuarterHours: Story = { args: { minuteStep: 15, defaultValue: START }, render };

export const OpenOnLoad: Story = { args: { defaultOpen: true, defaultValue: START }, render };

export const Controlled: Story = {
  render: () => ({
    components: { DateTimePicker },
    setup() {
      const value = ref<Date | null>(null);
      return { value, month: START, today: TODAY };
    },
    template: `
      <div class="flex flex-col gap-2" style="width: 20rem">
        <DateTimePicker v-model="value" aria-label="Meeting" :default-month="month" :today="today" clearable />
        <output class="text-sm">{{ value ? value.toString() : "Nothing scheduled" }}</output>
      </div>
    `,
  }),
};

/** Nothing is picked: the trigger shows the placeholder. */
export const Empty: Story = { args: { placeholder: "When does it start?" }, render };

/** Slots are loading: the trigger is disabled and marked busy. */
export const Loading: Story = {
  args: { disabled: true },
  render: (args) => ({
    components: { DateTimePicker },
    setup: () => ({ args }),
    template: '<div style="width: 20rem"><DateTimePicker v-bind="args" aria-busy="true" /></div>',
  }),
};

/** A date and time are required: the trigger is flagged invalid and the message is linked. */
export const Error: Story = {
  render: (args) => ({
    components: { DateTimePicker },
    setup: () => ({ args }),
    template: `
      <div class="flex flex-col gap-2" style="width: 20rem">
        <DateTimePicker v-bind="args" invalid aria-describedby="meeting-error" />
        <p id="meeting-error" class="text-sm" role="alert">Choose when the meeting starts.</p>
      </div>
    `,
  }),
};
