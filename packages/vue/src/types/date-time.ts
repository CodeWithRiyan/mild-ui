// packages/vue/src/types/date-time.ts
// Calendar, DatePicker, DateRangePicker, TimePicker and DateTimePicker component types.
//
// Dates are ISO strings ("2025-01-31"): a calendar date with no time and no time zone, so the
// same value means the same day wherever the code runs. Times are "HH:mm", 24-hour. Only the
// DateTimePicker's value is an instant (a `Date`), read on the clock of its `timeZone`.

export type DateTimeSize = "sm" | "md" | "lg";

/** A range of ISO dates; either end may be missing while it is being picked. */
export interface DateRange {
  start: string | null;
  end: string | null;
}

/** Class names for a calendar's parts. */
export interface CalendarUi {
  header?: string;
  title?: string;
  nav?: string;
  grid?: string;
  weekday?: string;
  cell?: string;
}

export interface DateConstraintProps {
  /** The first date that can be picked (ISO, "2025-01-01"). */
  min?: string;
  /** The last date that can be picked (ISO). */
  max?: string;
  /** Dates that cannot be picked (weekends, holidays, booked days), by ISO date. */
  isDateDisabled?: (date: string) => boolean;
  /**
   * Locale of the month and day names and of typed dates ("31/1/2025" in `"id-ID"`). Default:
   * the runtime's (set it when the page is server-rendered).
   */
  locale?: string;
  /**
   * IANA time zone whose date is "today" (marked in the calendar). Default: the runtime's, once
   * the page is running in the browser (UTC while server-rendering and hydrating).
   */
  timeZone?: string;
}

export interface CalendarProps extends DateConstraintProps {
  /** `v-model`: the selected date (ISO), or `null` for none. */
  modelValue?: string | null;
  defaultValue?: string | null;
  /** The month shown when there is no value ("2025-01"). Default: today's. */
  defaultMonth?: string;
  /** Class names for the inner parts. */
  ui?: CalendarUi;
}

interface PickerBaseProps extends DateConstraintProps {
  /** `v-model:open`: whether the calendar is open. */
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  /** Default `"md"`. */
  size?: DateTimeSize;
}

export interface DatePickerProps extends PickerBaseProps {
  /** `v-model`: the date (ISO), or `null` for an empty field. */
  modelValue?: string | null;
  defaultValue?: string | null;
  /** Name of the button that opens the calendar. Default `"Choose date"`. */
  buttonLabel?: string;
  /** Default: the locale's pattern ("mm/dd/yyyy"). */
  placeholder?: string;
  /** Submits the ISO date through a hidden input. */
  name?: string;
  /** Class names for the inner parts. */
  ui?: { root?: string; trigger?: string; popover?: string; calendar?: CalendarUi };
}

export interface DateRangePickerProps extends PickerBaseProps {
  /** `v-model`: the range. */
  modelValue?: DateRange;
  defaultValue?: DateRange;
  /** Name of the first field. Default `"Start date"`. */
  startLabel?: string;
  /** Name of the second field. Default `"End date"`. */
  endLabel?: string;
  /** Name of the button that opens the calendar. Default `"Choose dates"`. */
  buttonLabel?: string;
  /** Submits the ISO dates through two hidden inputs (`name`, twice). */
  name?: string;
  /** Class names for the inner parts. */
  ui?: { field?: string; trigger?: string; popover?: string; calendar?: CalendarUi };
}

export interface TimePickerProps {
  /** `v-model`: the time ("09:30", 24-hour), or `null` until both hour and minute are set. */
  modelValue?: string | null;
  defaultValue?: string | null;
  /** The group's name. Default `"Time"`. */
  label?: string;
  /** The earliest time ("HH:mm"). Default `"00:00"`. */
  min?: string;
  /**
   * The latest time ("HH:mm"). Default `"12:00"`: hours 00 to 12, and at 12 the minutes are
   * 00 only. Pass `"23:59"` for the whole day.
   */
  max?: string;
  /** Minutes moved by ArrowUp / ArrowDown. Default `1`. */
  minuteStep?: number;
  /** `v-model:open`: whether the list of hours and minutes is open. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Name of the button that opens the list. Default `"Choose time"`. */
  buttonLabel?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  /** Default `"md"`. */
  size?: DateTimeSize;
  /** Submits "HH:mm" through a hidden input. */
  name?: string;
  /** Class names for the inner parts. */
  ui?: { segment?: string; separator?: string; trigger?: string; popover?: string };
}

export interface DateTimePickerProps extends Omit<DateConstraintProps, "timeZone"> {
  /** `v-model`: the instant, or `null` while there is no date. */
  modelValue?: Date | null;
  defaultValue?: Date | null;
  /**
   * IANA time zone the date and time are read and shown in ("Asia/Jakarta"); it is shown next
   * to the fields. Default: the runtime's, once the page is running in the browser (UTC while
   * server-rendering and hydrating): set it when the page is server-rendered.
   */
  timeZone?: string;
  /** The group's name. Default `"Date and time"`. */
  label?: string;
  /** Name of the date field. Default `"Date"`. */
  dateLabel?: string;
  /** Name of the time group. Default `"Time"`. */
  timeLabel?: string;
  /** The earliest time of day ("HH:mm"). Default `"00:00"`. */
  minTime?: string;
  /** The latest time of day ("HH:mm"). Default `"12:00"`, like the TimePicker's `max`. */
  maxTime?: string;
  /** Minutes moved by ArrowUp / ArrowDown in the minute. Default `1`. */
  minuteStep?: number;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  /** Default `"md"`. */
  size?: DateTimeSize;
  /** Submits the instant (ISO 8601, UTC: "2025-01-15T02:30:00.000Z") through a hidden input. */
  name?: string;
  /** Class names for the inner parts. */
  ui?: { date?: string; time?: string; zone?: string };
}
