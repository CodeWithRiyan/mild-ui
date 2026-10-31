// packages/react/src/components/Calendar/Calendar.tsx
import * as React from "react";
import type { CalendarProps } from "../../types";
import { useCalendar } from "../../hooks/useCalendar";
import { CalendarView } from "./CalendarView";

/**
 * A month calendar for picking one day. A grid of day buttons (APG date picker grid): one tab
 * stop, Arrow keys move by day and week, PageUp/PageDown by month (Shift: year), Home/End to the
 * ends of the week, Enter/Space picks. `min`, `max` and `isDateDisabled` grey out days that
 * cannot be picked; the first column follows `locale` (Monday for `id-ID`).
 *
 * Days are compared as plain calendar days, so a date never shifts with the time zone. The state
 * comes from `useCalendar`; use the hook to build a different month view.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/
 */
const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>((props, ref) => {
  const {
    value,
    defaultValue = null,
    onValueChange,
    locale,
    min,
    max,
    isDateDisabled,
    firstDayOfWeek,
    dir,
    defaultMonth,
    today,
    showOutsideDays,
    labels,
    ...rest
  } = props;

  const api = useCalendar({
    mode: "single",
    locale,
    min,
    max,
    isDateDisabled,
    firstDayOfWeek,
    dir,
    defaultMonth,
    today,
    selection: value === undefined ? undefined : { start: value, end: null },
    defaultSelection: { start: defaultValue, end: null },
    onSelectionChange: (selection) => {
      if (selection.start) onValueChange?.(selection.start);
    },
  });

  return (
    <CalendarView
      ref={ref}
      api={api}
      dir={dir}
      showOutsideDays={showOutsideDays}
      labels={labels}
      {...rest}
    />
  );
});

Calendar.displayName = "Calendar";

export { Calendar };
