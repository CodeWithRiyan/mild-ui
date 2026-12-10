import type { Meta, StoryObj } from "@storybook/vue3";
import { DateRangePicker, Text, type DateRange } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof DateRangePicker> = {
  title: "Components/DateRangePicker",
  component: DateRangePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A start and an end date field, typed like a DatePicker's, and a button that opens one Calendar to pick both: the first pick is the start, the next (the same day or later) the end, which closes it. The value is `{ start, end }`, ISO dates or `null`. Behaviour from `@mild-ui/primitives/calendar` and `@mild-ui/primitives/popover`; keyboard contract: `packages/test-cases/src/keyboard/date-range-picker.keys.ts`.",
      },
    },
  },
  argTypes: {
    locale: { control: "select", options: ["en-US", "en-GB", "id-ID", "de-DE", "ja-JP"] },
    size: { control: "radio", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    invalid: { control: "boolean" },
    "onUpdate:modelValue": { action: "update:modelValue" },
  },
  args: { defaultValue: { start: "2025-03-03", end: "2025-03-08" }, locale: "en-US" },
};

export default meta;

type Story = StoryObj<typeof DateRangePicker>;

export const Default: Story = {
  render: (args) => ({
    components: { DateRangePicker },
    setup: () => ({ args }),
    template: '<DateRangePicker v-bind="args" aria-label="Stay" />',
  }),
};

/** The calendar open on the range. */
export const Open: Story = {
  args: { defaultOpen: true },
  render: (args) => ({
    components: { DateRangePicker },
    setup: () => ({ args }),
    template: '<div class="h-96"><DateRangePicker v-bind="args" aria-label="Stay" /></div>',
  }),
};

export const States: Story = {
  render: () => ({
    components: { DateRangePicker },
    setup: () => ({ half: { start: "2025-03-03", end: null } }),
    template: `
      <div class="flex flex-col gap-3">
        <DateRangePicker aria-label="Small" size="sm" locale="en-US" />
        <DateRangePicker
          aria-label="Check-in and check-out"
          start-label="Check-in"
          end-label="Check-out"
          locale="en-GB"
          :default-value="half"
        />
        <DateRangePicker aria-label="Invalid" invalid locale="en-US" />
        <DateRangePicker aria-label="Disabled" disabled locale="en-US" />
      </div>
    `,
  }),
};

export const Controlled: Story = {
  render: () => ({
    components: { DateRangePicker, Text },
    setup: () => ({ value: ref<DateRange>({ start: "2025-05-01", end: null }) }),
    template: `
      <div class="flex flex-col gap-2">
        <DateRangePicker aria-label="Trip" v-model="value" locale="en-US" />
        <Text as="p" font-size="sm" color="muted">From {{ value.start ?? "…" }} to {{ value.end ?? "…" }}</Text>
      </div>
    `,
  }),
};
