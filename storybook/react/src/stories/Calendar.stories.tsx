import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Calendar, useCalendar } from "@mild-ui/react";

const MARCH_9 = new Date(2024, 2, 9);
const TODAY = new Date(2024, 2, 13);

const meta = {
  title: "Components/Calendar",
  component: Calendar,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "A month calendar for picking one day. Days are plain calendar days, so a date never shifts with the time zone. Grid keys follow the [WAI-ARIA APG date picker](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/): Arrow, PageUp/PageDown (month, Shift: year), Home/End (week), Enter/Space. The first column follows `locale` (Monday for `id-ID`). The state comes from `useCalendar`; see the Custom view story for a month built on the hook alone. Keyboard tests: `packages/react/src/components/Calendar/Calendar.keyboard.test.tsx`.",
      },
    },
  },
  argTypes: {
    locale: { control: "radio", options: ["en-US", "id-ID"] },
    dir: { control: "radio", options: ["ltr", "rtl"] },
    showOutsideDays: { control: "boolean" },
    onValueChange: { action: "valueChange" },
  },
  args: { defaultMonth: MARCH_9, today: TODAY, "aria-label": "Pick a day" },
} satisfies Meta<typeof Calendar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithSelection = { args: { defaultValue: MARCH_9 } } satisfies Story;

export const Indonesian = { args: { locale: "id-ID", defaultValue: MARCH_9 } } satisfies Story;

export const MinAndMax = {
  args: { min: new Date(2024, 2, 5), max: new Date(2024, 2, 20), defaultValue: MARCH_9 },
} satisfies Story;

export const WeekdaysDisabled = {
  args: { isDateDisabled: (date: Date) => date.getDay() === 0 || date.getDay() === 6 },
} satisfies Story;

export const RightToLeft = { args: { dir: "rtl" } } satisfies Story;

function ControlledDemo() {
  const [value, setValue] = useState<Date | null>(MARCH_9);
  return (
    <div className="flex flex-col gap-2">
      <Calendar defaultMonth={MARCH_9} today={TODAY} value={value} onValueChange={setValue} />
      <output className="text-sm">{value ? value.toDateString() : "Nothing picked"}</output>
    </div>
  );
}

export const Controlled = { render: () => <ControlledDemo /> } satisfies Story;

function CustomViewDemo() {
  const api = useCalendar({ defaultMonth: MARCH_9, today: TODAY, locale: "en-US" });
  return (
    <div className="flex flex-col gap-2" style={{ width: "16rem" }}>
      <div className="flex items-center justify-between">
        <button type="button" disabled={!api.canGoPrevious} onClick={api.goPrevious}>
          {api.labels.previousMonth}
        </button>
        <strong aria-live="polite">{api.title}</strong>
        <button type="button" disabled={!api.canGoNext} onClick={api.goNext}>
          {api.labels.nextMonth}
        </button>
      </div>
      <ul className="grid grid-cols-7 gap-1">
        {api.weeks.flat().map((cell) => (
          <li key={cell.iso}>
            <button
              type="button"
              aria-label={cell.label}
              aria-pressed={cell.state.selected}
              tabIndex={cell.state.focused ? 0 : -1}
              disabled={cell.state.disabled}
              style={{ opacity: cell.state.outside ? 0.4 : 1 }}
              onClick={() => api.selectDay(cell)}
              onKeyDown={api.handleGridKeyDown}
            >
              {cell.text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A different month view written on `useCalendar` alone: no Calendar component involved. */
export const CustomView = { render: () => <CustomViewDemo /> } satisfies Story;

/** Nothing is picked and no day is highlighted but today. */
export const Empty = { args: { defaultValue: null } } satisfies Story;

/** Availability is on its way: every day is disabled and the calendar is marked busy. */
export const Loading = {
  args: { "aria-busy": true, isDateDisabled: () => true },
} satisfies Story;

/** The picked day is not allowed: the calendar is described by an error message. */
export const Error = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Calendar
        defaultMonth={MARCH_9}
        today={TODAY}
        defaultValue={MARCH_9}
        aria-describedby="calendar-error"
        isDateDisabled={(date) => date.getDate() === 9}
      />
      <p id="calendar-error" className="text-sm" role="alert">
        March 9 is fully booked. Choose another day.
      </p>
    </div>
  ),
} satisfies Story;
