import type { Meta, StoryObj } from "@storybook/vue3";
import { DatePicker } from "@mild-ui/vue";
import { ref } from "vue";

const MARCH_9 = new Date(2024, 2, 9);
const TODAY = new Date(2024, 2, 13);

const meta: Meta<typeof DatePicker> = {
  title: "Components/DatePicker",
  component: DatePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A button that opens a calendar in a dialog to pick one day. The popup is anchored by `@mild-ui/primitives/positioner`, flips at the viewport edge and joins the overlay stack, so Escape closes the topmost layer only. `min`, `max` and `isDateDisabled` disable days; the week starts on Monday for `id-ID`; the day is a local date and never shifts with the time zone. Pattern: [WAI-ARIA APG date picker dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/); keyboard tests: `packages/vue/src/components/DatePicker/DatePicker.keyboard.test.ts`.",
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
  args: { ariaLabel: "Birthday", defaultMonth: MARCH_9, today: TODAY },
};

export default meta;

type Story = StoryObj<typeof DatePicker>;

const render: Story["render"] = (args) => ({
  components: { DatePicker },
  setup: () => ({ args }),
  template: '<div style="width: 18rem; min-height: 24rem"><DatePicker v-bind="args" /></div>',
});

export const Default: Story = { render };

export const WithValue: Story = { args: { defaultValue: MARCH_9, clearable: true }, render };

export const Indonesian: Story = {
  args: { locale: "id-ID", ariaLabel: "Tanggal lahir", defaultValue: MARCH_9 },
  render,
};

export const MinAndMax: Story = {
  args: { min: new Date(2024, 2, 5), max: new Date(2024, 2, 20) },
  render,
};

export const Sizes: Story = {
  render: () => ({
    components: { DatePicker },
    setup: () => ({ month: MARCH_9, today: TODAY }),
    template: `
      <div class="flex flex-col gap-3" style="width: 18rem">
        <DatePicker size="sm" aria-label="Small" :default-month="month" :today="today" />
        <DatePicker size="md" aria-label="Medium" :default-month="month" :today="today" />
        <DatePicker size="lg" aria-label="Large" :default-month="month" :today="today" />
      </div>
    `,
  }),
};

export const Disabled: Story = { args: { disabled: true, defaultValue: MARCH_9 }, render };

export const OpenOnLoad: Story = { args: { defaultOpen: true }, render };

export const Controlled: Story = {
  render: () => ({
    components: { DatePicker },
    setup() {
      const value = ref<Date | null>(null);
      return { value, month: MARCH_9, today: TODAY };
    },
    template: `
      <div class="flex flex-col gap-2" style="width: 18rem">
        <DatePicker v-model="value" aria-label="Delivery" :default-month="month" :today="today" clearable />
        <output class="text-sm">{{ value ? value.toDateString() : "No day chosen" }}</output>
      </div>
    `,
  }),
};

/** Nothing is picked: the trigger shows the placeholder. */
export const Empty: Story = { args: { placeholder: "Pick a birthday" }, render };

/** Availability is loading: the trigger is disabled and marked busy. */
export const Loading: Story = {
  args: { disabled: true },
  render: (args) => ({
    components: { DatePicker },
    setup: () => ({ args }),
    template: '<div style="width: 18rem"><DatePicker v-bind="args" aria-busy="true" /></div>',
  }),
};

/** A date is required: the trigger is flagged invalid and the message is linked. */
export const Error: Story = {
  render: (args) => ({
    components: { DatePicker },
    setup: () => ({ args }),
    template: `
      <div class="flex flex-col gap-2" style="width: 18rem">
        <DatePicker v-bind="args" invalid aria-describedby="birthday-error" />
        <p id="birthday-error" class="text-sm" role="alert">Please choose your birthday.</p>
      </div>
    `,
  }),
};
