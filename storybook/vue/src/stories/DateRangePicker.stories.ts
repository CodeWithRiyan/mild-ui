import type { Meta, StoryObj } from "@storybook/vue3";
import { DateRangePicker, type DateRange } from "@mild-ui/vue";
import { ref } from "vue";

const MARCH_9 = new Date(2024, 2, 9);
const MARCH_15 = new Date(2024, 2, 15);
const TODAY = new Date(2024, 2, 13);

const meta: Meta<typeof DateRangePicker> = {
  title: "Components/DateRangePicker",
  component: DateRangePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "**Beta.** A button that opens a calendar to pick a range of days: the first click sets the start, the second the end (an earlier second click swaps them) and the days in between are painted while you hover. The popup closes once the range is complete. The props may still change in a minor release. Pattern: [WAI-ARIA APG date picker dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/); keyboard tests: `packages/vue/src/components/DateRangePicker/DateRangePicker.test.ts`.",
      },
    },
  },
  argTypes: {
    size: { control: "radio", options: ["sm", "md", "lg"] },
    locale: { control: "radio", options: ["en-US", "id-ID"] },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
    clearable: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
    onChange: { action: "change" },
  },
  args: { ariaLabel: "Stay", defaultMonth: MARCH_9, today: TODAY },
};

export default meta;

type Story = StoryObj<typeof DateRangePicker>;

const render: Story["render"] = (args) => ({
  components: { DateRangePicker },
  setup: () => ({ args }),
  template: '<div style="width: 22rem; min-height: 24rem"><DateRangePicker v-bind="args" /></div>',
});

export const Default: Story = { render };

export const WithValue: Story = {
  args: { defaultValue: { start: MARCH_9, end: MARCH_15 }, clearable: true },
  render,
};

export const Indonesian: Story = {
  args: { locale: "id-ID", ariaLabel: "Menginap", defaultValue: { start: MARCH_9, end: MARCH_15 } },
  render,
};

export const MinAndMax: Story = {
  args: { min: new Date(2024, 2, 5), max: new Date(2024, 2, 25) },
  render,
};

export const OpenOnLoad: Story = {
  args: { defaultOpen: true, defaultValue: { start: MARCH_9, end: MARCH_15 } },
  render,
};

export const Controlled: Story = {
  render: () => ({
    components: { DateRangePicker },
    setup() {
      const range = ref<DateRange>({ start: null, end: null });
      return { range, month: MARCH_9, today: TODAY };
    },
    template: `
      <div class="flex flex-col gap-2" style="width: 22rem">
        <DateRangePicker v-model="range" aria-label="Trip" :default-month="month" :today="today" clearable />
        <output class="text-sm">
          {{ range.start && range.end ? range.start.toDateString() + " to " + range.end.toDateString() : "No range chosen" }}
        </output>
      </div>
    `,
  }),
};

/** Nothing is picked: the trigger shows the range placeholder. */
export const Empty: Story = { args: { placeholder: "Check-in to check-out" }, render };

/** Availability is loading: the trigger is disabled and marked busy. */
export const Loading: Story = {
  args: { disabled: true },
  render: (args) => ({
    components: { DateRangePicker },
    setup: () => ({ args }),
    template: '<div style="width: 22rem"><DateRangePicker v-bind="args" aria-busy="true" /></div>',
  }),
};

/** A range is required: the trigger is flagged invalid and the message is linked. */
export const Error: Story = {
  render: (args) => ({
    components: { DateRangePicker },
    setup: () => ({ args }),
    template: `
      <div class="flex flex-col gap-2" style="width: 22rem">
        <DateRangePicker v-bind="args" invalid aria-describedby="stay-error" />
        <p id="stay-error" class="text-sm" role="alert">Choose your check-in and check-out days.</p>
      </div>
    `,
  }),
};
