// packages/react/src/components/DatePicker/DatePicker.tsx
import * as React from "react";
import { calendarLabels, formatIsoDay, toCalendarDay } from "@mild-ui/primitives/calendar";
import { formatDate } from "@mild-ui/primitives/i18n";
import type { DatePickerProps } from "../../types";
import { Calendar } from "../Calendar";
import { PickerShell } from "./PickerShell";

const DEFAULT_LOCALE = "en-US";

/**
 * A button that opens a calendar to pick one day (APG date picker dialog). The popup is anchored
 * below the button and flips when it would leave the viewport; Escape closes it and returns focus.
 * `min`, `max` and `isDateDisabled` disable days, the week starts on Monday for `id-ID`, and the
 * picked day is a local date, so it does not shift with the time zone. With `name`, a hidden input
 * submits it as `YYYY-MM-DD`.
 *
 * The trigger shows the formatted day; there is no free-text entry, because reading a typed date
 * back reliably needs a date library or a fixed format.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/
 */
const DatePicker = React.forwardRef<HTMLDivElement, DatePickerProps>((props, ref) => {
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
    ...rest
  } = props;

  const [internal, setInternal] = React.useState<Date | null>(defaultValue);
  const current = value === undefined ? internal : value;
  const text = { ...calendarLabels(locale), ...labels };

  const commit = (next: Date | null): void => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  return (
    <PickerShell
      ref={ref}
      {...rest}
      locale={locale}
      dir={dir}
      labels={text}
      clearable={clearable}
      display={current ? formatDate(current, locale, formatOptions) : null}
      hiddenValue={current ? formatIsoDay(toCalendarDay(current)) : ""}
      onClear={() => commit(null)}
    >
      {({ close }) => (
        <Calendar
          value={current}
          locale={locale}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          firstDayOfWeek={firstDayOfWeek}
          dir={dir}
          defaultMonth={defaultMonth}
          today={today}
          labels={labels}
          onValueChange={(next) => {
            commit(next);
            close();
          }}
        />
      )}
    </PickerShell>
  );
});

DatePicker.displayName = "DatePicker";

export { DatePicker };
