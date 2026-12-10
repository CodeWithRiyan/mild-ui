"use client";

// packages/react/src/components/Calendar/Calendar.tsx
//
// A month calendar to pick a day. Behaviour comes from `@mild-ui/primitives/calendar` (bound in
// CalendarView, which DatePicker and DateRangePicker share); this file maps the ISO-string props.
import * as React from "react";
import { parseISODate, toISODate } from "@mild-ui/primitives/calendar";
import type { CalendarCoreProps } from "../../types";
import { useControllableState } from "../../hooks/useControllableState";
import { CalendarView, toConstraints, type CalendarUi } from "./CalendarView";

export interface CalendarProps
  extends
    CalendarCoreProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange" | "onSelect"> {
  /** Class names for the inner parts. */
  ui?: CalendarUi;
}

/**
 * A month of days to pick one from: a grid (`role="grid"`) named by the month, weeks starting on
 * Monday, and buttons to the months before and after. One day is the tab stop; arrows move by a
 * day or a week, PageUp / PageDown by a month (Shift: a year), Home / End to the week's ends,
 * Enter or Space (or a click) picks. The value is an ISO date ("2025-01-31"), the same day in
 * every time zone; `timeZone` only decides which day is today. Controlled through `value` +
 * `onValueChange`, or uncontrolled with `defaultValue`.
 */
export const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(
  ({ value, defaultValue = null, onValueChange, min, max, isDateDisabled, ...rest }, ref) => {
    const [current, setCurrent] = useControllableState<string | null>(
      value,
      defaultValue,
      (next) => next !== null && onValueChange?.(next),
    );
    const date = parseISODate(current);
    return (
      <CalendarView
        ref={ref}
        anchor={date}
        selection={{ start: date, end: date }}
        onSelect={(picked) => setCurrent(toISODate(picked))}
        constraints={toConstraints(min, max, isDateDisabled)}
        {...rest}
      />
    );
  },
);
Calendar.displayName = "Calendar";
