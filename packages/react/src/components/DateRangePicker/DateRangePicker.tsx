// packages/react/src/components/DateRangePicker/DateRangePicker.tsx
import * as React from "react";
import {
  calendarLabels,
  formatIsoDay,
  toCalendarDay,
  type CalendarLabels,
} from "@mild-ui/primitives/calendar";
import { formatDate } from "@mild-ui/primitives/i18n";
import type { DateRange, DateRangePickerProps } from "../../types";
import { useCalendar } from "../../hooks/useCalendar";
import { CalendarView } from "../Calendar/CalendarView";
import { PickerShell } from "../DatePicker/PickerShell";

const DEFAULT_LOCALE = "en-US";
const EMPTY_RANGE: DateRange = { start: null, end: null };
const RANGE_SEPARATOR = " – ";

type RangeCalendarProps = Pick<
  DateRangePickerProps,
  "locale" | "min" | "max" | "isDateDisabled" | "firstDayOfWeek" | "dir" | "defaultMonth" | "today"
> & {
  initial: DateRange;
  labels: Partial<CalendarLabels> | undefined;
  onComplete: (range: DateRange) => void;
};

// Lives inside the popup so each opening starts from the committed range and a half-picked
// range is dropped when the popup closes.
function RangeCalendar({
  initial,
  labels,
  onComplete,
  ...options
}: RangeCalendarProps): React.ReactElement {
  const api = useCalendar({
    ...options,
    mode: "range",
    defaultSelection: initial,
    onSelectionChange: (range) => {
      if (range.start && range.end) onComplete(range);
    },
  });
  return <CalendarView api={api} labels={labels} />;
}

function formatRange(
  range: DateRange,
  locale: string,
  options?: Intl.DateTimeFormatOptions,
): string | null {
  if (!range.start || !range.end) return null;
  return [range.start, range.end]
    .map((date) => formatDate(date, locale, options))
    .join(RANGE_SEPARATOR);
}

/**
 * A button that opens a calendar to pick a range of days: the first click sets the start, the
 * second the end (an earlier second click swaps them), and the days in between are painted while
 * you hover. The popup closes when the range is complete. Everything else behaves like
 * `DatePicker`. Submitted through `name` as an ISO interval, `2024-03-09/2024-03-15`.
 *
 * The props may still change in a minor release.
 *
 * @beta
 */
const DateRangePicker = React.forwardRef<HTMLDivElement, DateRangePickerProps>((props, ref) => {
  const {
    value,
    defaultValue = EMPTY_RANGE,
    onValueChange,
    clearable,
    formatOptions,
    labels,
    locale = DEFAULT_LOCALE,
    min,
    max,
    isDateDisabled,
    firstDayOfWeek,
    dir,
    defaultMonth,
    today,
    placeholder,
    ...rest
  } = props;

  const [internal, setInternal] = React.useState<DateRange>(defaultValue);
  const current = value ?? internal;
  const text = { ...calendarLabels(locale), ...labels };

  const commit = (next: DateRange): void => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  const hidden =
    current.start && current.end
      ? `${formatIsoDay(toCalendarDay(current.start))}/${formatIsoDay(toCalendarDay(current.end))}`
      : "";

  return (
    <PickerShell
      ref={ref}
      {...rest}
      placeholder={placeholder ?? text.rangePlaceholder}
      locale={locale}
      dir={dir}
      labels={text}
      clearable={clearable}
      display={formatRange(current, locale, formatOptions)}
      hiddenValue={hidden}
      onClear={() => commit(EMPTY_RANGE)}
    >
      {({ close }) => (
        <RangeCalendar
          initial={current}
          labels={labels}
          locale={locale}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          firstDayOfWeek={firstDayOfWeek}
          dir={dir}
          defaultMonth={defaultMonth}
          today={today}
          onComplete={(range) => {
            commit(range);
            close();
          }}
        />
      )}
    </PickerShell>
  );
});

DateRangePicker.displayName = "DateRangePicker";

export { DateRangePicker };
