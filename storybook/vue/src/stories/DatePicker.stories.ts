import type { Meta, StoryObj } from "@storybook/vue3";
import { DatePicker, Label, Text } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof DatePicker> = {
  title: "Components/DatePicker",
  component: DatePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A text field for a date, typed in the locale\'s order ("1/31/2025" in en-US, "31/1/2025" in id-ID, any separators, or ISO), and a button that opens a Calendar in a dialog, per the [WAI-ARIA APG date picker dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/): focus moves to the selected day, Tab stays inside, Escape closes, and picking a day closes it and returns focus to the button. The value is an ISO date or `null`. Behaviour from `@mild-ui/primitives/calendar` and `@mild-ui/primitives/popover`; keyboard contract: `packages/test-cases/src/keyboard/date-picker.keys.ts`.',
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
  args: { defaultValue: "2025-01-15", locale: "en-US" },
};

export default meta;

type Story = StoryObj<typeof DatePicker>;

export const Default: Story = {
  render: (args) => ({
    components: { DatePicker },
    setup: () => ({ args }),
    template: '<div class="w-56"><DatePicker v-bind="args" aria-label="Due date" /></div>',
  }),
};

/** The calendar open on the value's month, focus on its day. */
export const Open: Story = {
  args: { defaultOpen: true, min: "2025-01-06" },
  render: (args) => ({
    components: { DatePicker },
    setup: () => ({ args }),
    template: '<div class="w-56 h-96"><DatePicker v-bind="args" aria-label="Due date" /></div>',
  }),
};

/** The placeholder and the typed order follow the locale. */
export const Locales: Story = {
  render: () => ({
    components: { DatePicker },
    template: `
      <div class="flex flex-col gap-3 w-56">
        <DatePicker aria-label="Tanggal (id-ID)" locale="id-ID" />
        <DatePicker aria-label="Datum (de-DE)" locale="de-DE" default-value="2025-01-31" />
        <DatePicker aria-label="Date (en-GB)" locale="en-GB" default-value="2025-01-31" />
      </div>
    `,
  }),
};

export const States: Story = {
  render: () => ({
    components: { DatePicker },
    template: `
      <div class="flex flex-col gap-3 w-56">
        <DatePicker aria-label="Small" size="sm" locale="en-US" default-value="2025-01-15" />
        <DatePicker aria-label="Large" size="lg" locale="en-US" default-value="2025-01-15" />
        <DatePicker aria-label="Invalid" invalid locale="en-US" default-value="2025-01-15" />
        <DatePicker aria-label="Disabled" disabled locale="en-US" default-value="2025-01-15" />
        <DatePicker aria-label="Read-only" read-only locale="en-US" default-value="2025-01-15" />
      </div>
    `,
  }),
};

export const Controlled: Story = {
  render: () => ({
    components: { DatePicker, Label, Text },
    setup: () => ({ value: ref<string | null>("2025-03-10") }),
    template: `
      <div class="flex flex-col gap-2 w-56">
        <Label for="departure">Departure</Label>
        <DatePicker id="departure" v-model="value" locale="en-US" />
        <Text as="p" font-size="sm" color="muted">Value: {{ value ?? "null" }}</Text>
      </div>
    `,
  }),
};
