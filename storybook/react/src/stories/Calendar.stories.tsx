import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Calendar, Text } from "@mild-ui/react";

const meta = {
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
    onValueChange: { action: "valueChange" },
    onMonthChange: { action: "monthChange" },
  },
  args: { defaultValue: "2025-01-15", locale: "en-US" },
} satisfies Meta<typeof Calendar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

const weekend = (iso: string) => [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());

/** Only weekdays between the 6th and the 24th can be picked. */
export const Constraints = {
  args: { min: "2025-01-06", max: "2025-01-24", isDateDisabled: weekend },
} satisfies Story;

/** Month and day names, and the week, come from the locale. */
export const Locales = {
  render: () => (
    <div className="flex flex-wrap gap-8">
      <Calendar defaultValue="2025-01-15" locale="id-ID" />
      <Calendar defaultValue="2025-01-15" locale="de-DE" />
    </div>
  ),
} satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState<string | null>("2025-03-10");
  return (
    <div className="flex flex-col gap-3">
      <Calendar value={value} onValueChange={setValue} locale="en-US" />
      <Text as="p" fontSize="sm" color="muted">
        Picked: {value ?? "nothing"}
      </Text>
    </div>
  );
}

export const Controlled = {
  render: () => <ControlledDemo />,
} satisfies Story;
