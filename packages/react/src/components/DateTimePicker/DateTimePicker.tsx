// packages/react/src/components/DateTimePicker/DateTimePicker.tsx
import * as React from "react";
import {
  calendarLabels,
  formatIsoDay,
  toCalendarDay,
  type CalendarLabels,
} from "@mild-ui/primitives/calendar";
import { formatDate } from "@mild-ui/primitives/i18n";
import { formatIsoTime, parseIsoTime, toTimeValue } from "@mild-ui/primitives/time";
import type { DateTimePickerProps } from "../../types";
import { Calendar } from "../Calendar";
import { PickerShell } from "../DatePicker/PickerShell";
import { TimePicker } from "../TimePicker";

const DEFAULT_LOCALE = "en-US";
const MIDNIGHT = "00:00";
const DEFAULT_FORMAT: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" };

type PanelProps = Pick<
  DateTimePickerProps,
  | "locale"
  | "min"
  | "max"
  | "isDateDisabled"
  | "firstDayOfWeek"
  | "dir"
  | "defaultMonth"
  | "today"
  | "minuteStep"
  | "hour12"
> & {
  current: Date | null;
  labels: CalendarLabels;
  commit: (next: Date) => void;
  done: () => void;
};

function combine(day: Date, time: string): Date {
  const parsed = parseIsoTime(time) ?? { hour: 0, minute: 0 };
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), parsed.hour, parsed.minute);
}

// Keeps the day and the time apart while the popup is open, so a time can be set before a day is
// chosen. A value is only reported once there is a day.
function DateTimePanel({
  current,
  labels,
  commit,
  done,
  minuteStep,
  hour12,
  ...calendar
}: PanelProps) {
  const [day, setDay] = React.useState<Date | null>(current);
  const [time, setTime] = React.useState<string | null>(
    current ? formatIsoTime(toTimeValue(current)) : null,
  );

  const update = (nextDay: Date | null, nextTime: string | null): void => {
    const resolved = nextTime ?? (nextDay ? MIDNIGHT : null);
    setDay(nextDay);
    setTime(resolved);
    if (nextDay) commit(combine(nextDay, resolved ?? MIDNIGHT));
  };

  return (
    <>
      <Calendar
        {...calendar}
        labels={labels}
        value={day}
        onValueChange={(next) => update(next, time)}
      />
      <div className="mild-date-picker__time">
        <TimePicker
          locale={calendar.locale}
          hour12={hour12}
          minuteStep={minuteStep}
          value={time}
          onValueChange={(next) => update(day, next)}
        />
        <button type="button" className="mild-date-picker__done" onClick={done}>
          {labels.done}
        </button>
      </div>
    </>
  );
}

/**
 * A button that opens a calendar and a time field to pick a date and a time of day. The day is a
 * local calendar day and the time is a local time, so the result does not shift with the time
 * zone. The popup stays open while you adjust both; Done, Escape or a press outside closes it. A
 * value is reported as soon as a day is chosen (at 00:00 until a time is set). With `name`, a
 * hidden input submits it as local ISO text, `2024-03-09T14:30`.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/
 */
const DateTimePicker = React.forwardRef<HTMLDivElement, DateTimePickerProps>((props, ref) => {
  const {
    value,
    defaultValue = null,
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
    minuteStep,
    hour12,
    placeholder,
    ...rest
  } = props;

  const [internal, setInternal] = React.useState<Date | null>(defaultValue);
  const current = value === undefined ? internal : value;
  const text = { ...calendarLabels(locale), ...labels };

  const commit = (next: Date | null): void => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  const display = current
    ? formatDate(current, locale, {
        ...(formatOptions ?? DEFAULT_FORMAT),
        ...(hour12 !== undefined && { hour12 }),
      })
    : null;
  const hidden = current
    ? `${formatIsoDay(toCalendarDay(current))}T${formatIsoTime(toTimeValue(current))}`
    : "";

  return (
    <PickerShell
      ref={ref}
      {...rest}
      placeholder={placeholder ?? text.dateTimePlaceholder}
      locale={locale}
      dir={dir}
      labels={text}
      clearable={clearable}
      icon="calendar"
      display={display}
      hiddenValue={hidden}
      onClear={() => commit(null)}
    >
      {({ close }) => (
        <DateTimePanel
          current={current}
          labels={text}
          locale={locale}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          firstDayOfWeek={firstDayOfWeek}
          dir={dir}
          defaultMonth={defaultMonth}
          today={today}
          minuteStep={minuteStep}
          hour12={hour12}
          commit={commit}
          done={() => close()}
        />
      )}
    </PickerShell>
  );
});

DateTimePicker.displayName = "DateTimePicker";

export { DateTimePicker };
