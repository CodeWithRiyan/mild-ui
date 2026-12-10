import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { DatePicker, Label, Text } from "@mild-ui/react";

const meta = {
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
    onValueChange: { action: "valueChange" },
  },
  args: { "aria-label": "Due date", defaultValue: "2025-01-15", locale: "en-US" },
} satisfies Meta<typeof DatePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {
  render: (args) => (
    <div className="w-56">
      <DatePicker {...args} />
    </div>
  ),
} satisfies Story;

/** The calendar open on the value's month, focus on its day. */
export const Open = {
  args: { defaultOpen: true, min: "2025-01-06" },
  render: (args) => (
    <div className="w-56 h-96">
      <DatePicker {...args} />
    </div>
  ),
} satisfies Story;

/** The placeholder and the typed order follow the locale. */
export const Locales = {
  render: () => (
    <div className="flex flex-col gap-3 w-56">
      <DatePicker aria-label="Tanggal (id-ID)" locale="id-ID" />
      <DatePicker aria-label="Datum (de-DE)" locale="de-DE" defaultValue="2025-01-31" />
      <DatePicker aria-label="Date (en-GB)" locale="en-GB" defaultValue="2025-01-31" />
    </div>
  ),
} satisfies Story;

export const States = {
  render: () => (
    <div className="flex flex-col gap-3 w-56">
      <DatePicker aria-label="Small" size="sm" locale="en-US" defaultValue="2025-01-15" />
      <DatePicker aria-label="Large" size="lg" locale="en-US" defaultValue="2025-01-15" />
      <DatePicker aria-label="Invalid" invalid locale="en-US" defaultValue="2025-01-15" />
      <DatePicker aria-label="Disabled" disabled locale="en-US" defaultValue="2025-01-15" />
      <DatePicker aria-label="Read-only" readOnly locale="en-US" defaultValue="2025-01-15" />
    </div>
  ),
} satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState<string | null>("2025-03-10");
  return (
    <div className="flex flex-col gap-2 w-56">
      <Label htmlFor="departure">Departure</Label>
      <DatePicker id="departure" value={value} onValueChange={setValue} locale="en-US" />
      <Text as="p" fontSize="sm" color="muted">
        Value: {value ?? "null"}
      </Text>
    </div>
  );
}

export const Controlled = {
  render: () => <ControlledDemo />,
} satisfies Story;
