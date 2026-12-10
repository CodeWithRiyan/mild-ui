import type { Meta, StoryObj } from "@storybook/vue3";
import { Calendar, Text } from "@mild-ui/vue";
import { ref } from "vue";

const meta: Meta<typeof Calendar> = {
  title: "Components/Calendar",
  component: Calendar,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          'A month to pick a day from: a `role="grid"` named by the month, weeks from Monday, per the [WAI-ARIA APG date picker grid](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/). One day is the tab stop; arrows move by a day or a week, PageUp / PageDown by a month (Shift: a year), Home / End to the week\'s ends, Enter or Space picks. The value is an ISO date ("2025-01-15"), the same day in every time zone; `timeZone` only decides which day is today. Behaviour from `@mild-ui/primitives/calendar`; keyboard contract: `packages/test-cases/src/keyboard/calendar.keys.ts`.',
      },
    },
  },
  argTypes: {
    locale: { control: "select", options: ["en-US", "en-GB", "id-ID", "de-DE", "ja-JP"] },
    min: { control: "text" },
    max: { control: "text" },
    "onUpdate:modelValue": { action: "update:modelValue" },
    onMonthChange: { action: "monthChange" },
  },
  args: { defaultValue: "2025-01-15", locale: "en-US" },
};

export default meta;

type Story = StoryObj<typeof Calendar>;

export const Default: Story = {
  render: (args) => ({
    components: { Calendar },
    setup: () => ({ args }),
    template: '<Calendar v-bind="args" />',
  }),
};

const weekend = (iso: string) => [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());

/** Only weekdays between the 6th and the 24th can be picked. */
export const Constraints: Story = {
  ...Default,
  args: { min: "2025-01-06", max: "2025-01-24", isDateDisabled: weekend },
};

/** Month and day names, and the week, come from the locale. */
export const Locales: Story = {
  render: () => ({
    components: { Calendar },
    template: `
      <div class="flex flex-wrap gap-8">
        <Calendar default-value="2025-01-15" locale="id-ID" />
        <Calendar default-value="2025-01-15" locale="de-DE" />
      </div>
    `,
  }),
};

export const Controlled: Story = {
  render: () => ({
    components: { Calendar, Text },
    setup: () => ({ value: ref<string | null>("2025-03-10") }),
    template: `
      <div class="flex flex-col gap-3">
        <Calendar v-model="value" locale="en-US" />
        <Text as="p" font-size="sm" color="muted">Picked: {{ value ?? "nothing" }}</Text>
      </div>
    `,
  }),
};
