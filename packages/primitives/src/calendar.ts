/**
 * Calendar: date math on plain `{ year, month, day }` values, a month grid whose weeks start
 * on Monday, locale-aware names, parsing and formatting, time zones, and the keyboard of a
 * date grid.
 *
 * No date math here uses `Date` in local time. Plain dates are counted as days since
 * 1970-01-01 with integer arithmetic, so the result never depends on the time zone the code
 * runs in (a user in Kiritimati, UTC+14, and a server in UTC get the same grid). `Date` is only
 * used as a UTC instant to feed `Intl` (month and weekday names, `formatPlainDate`) and, with an
 * explicit IANA time zone, to find today's date or a wall-clock time there (`todayIn`,
 * `zonedDateTime`, `toInstant`).
 *
 * The grid follows the WAI-ARIA Authoring Practices date picker dialog's grid:
 * https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/
 *
 *   - The cells are the `[data-date="YYYY-MM-DD"]` descendants of the grid element. One cell, the
 *     focused date, is the tab stop (`tabindex="0"`); the others are `-1`.
 *   - ArrowLeft / ArrowRight move by a day, ArrowUp / ArrowDown by a week, PageUp / PageDown by
 *     a month (with Shift, by a year), Home / End to the first (Monday) and last (Sunday) day of
 *     the week. Moves stop at `min` and `max`. Enter and Space select the focused date; a click
 *     selects a date. Unavailable dates (outside min / max, or `isDateDisabled`) can be focused
 *     but not selected.
 *   - A move to another month asks the caller to show it (`onFocusChange`); once the caller has
 *     rendered it and calls `update()`, focus moves to the new cell.
 */

import { getDateTimeFormat, type Locales } from "./intl.js";

/** A calendar date with no time and no time zone. `month` is 1-12. */
export interface PlainDate {
  year: number;
  month: number;
  day: number;
}

/** A wall-clock time, 24-hour. */
export interface PlainTime {
  hour: number;
  minute: number;
}

// ---------------------------------------------------------------------------------------------
// Date math
// ---------------------------------------------------------------------------------------------

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

const MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function daysInMonth(year: number, month: number): number {
  return month === 2 && isLeapYear(year) ? 29 : MONTH_LENGTHS[month - 1];
}

export function isValidDate(date: PlainDate): boolean {
  const { year, month, day } = date;
  return (
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth(year, month)
  );
}

/** Days since 1970-01-01 (Howard Hinnant's days_from_civil): integers only, no `Date`. */
export function toEpochDay({ year, month, day }: PlainDate): number {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yearOfEra = y - era * 400;
  const dayOfYear = Math.floor((153 * (month + (month > 2 ? -3 : 9)) + 2) / 5) + day - 1;
  const dayOfEra =
    yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear;
  return era * 146097 + dayOfEra - 719468;
}

/** The date `days` days after 1970-01-01 (civil_from_days). */
export function fromEpochDay(days: number): PlainDate {
  const z = days + 719468;
  const era = Math.floor(z / 146097);
  const dayOfEra = z - era * 146097;
  const yearOfEra = Math.floor(
    (dayOfEra -
      Math.floor(dayOfEra / 1460) +
      Math.floor(dayOfEra / 36524) -
      Math.floor(dayOfEra / 146096)) /
      365,
  );
  const dayOfYear =
    dayOfEra - (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100));
  const mp = Math.floor((5 * dayOfYear + 2) / 153);
  const day = dayOfYear - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  return { year: yearOfEra + era * 400 + (month <= 2 ? 1 : 0), month, day };
}

export function addDays(date: PlainDate, days: number): PlainDate {
  return fromEpochDay(toEpochDay(date) + days);
}

/** The same day `months` months later, clamped to the month's length (Jan 31 + 1 = Feb 28). */
export function addMonths(date: PlainDate, months: number): PlainDate {
  const index = date.year * 12 + (date.month - 1) + months;
  const year = Math.floor(index / 12);
  const month = index - year * 12 + 1;
  return { year, month, day: Math.min(date.day, daysInMonth(year, month)) };
}

export function addYears(date: PlainDate, years: number): PlainDate {
  return addMonths(date, years * 12);
}

/** Negative if `a` is before `b`, positive if after, 0 on the same day. */
export function compareDates(a: PlainDate, b: PlainDate): number {
  return toEpochDay(a) - toEpochDay(b);
}

export function isSameDay(
  a: PlainDate | null | undefined,
  b: PlainDate | null | undefined,
): boolean {
  return !!a && !!b && a.year === b.year && a.month === b.month && a.day === b.day;
}

/** 0 for Monday ... 6 for Sunday. */
export function dayOfWeek(date: PlainDate): number {
  // 1970-01-01 was a Thursday (3).
  return (((toEpochDay(date) + 3) % 7) + 7) % 7;
}

export function startOfWeek(date: PlainDate): PlainDate {
  return addDays(date, -dayOfWeek(date));
}

export function endOfWeek(date: PlainDate): PlainDate {
  return addDays(startOfWeek(date), 6);
}

export function startOfMonth(date: PlainDate): PlainDate {
  return { year: date.year, month: date.month, day: 1 };
}

export function endOfMonth(date: PlainDate): PlainDate {
  return { year: date.year, month: date.month, day: daysInMonth(date.year, date.month) };
}

/**
 * The weeks of a month, Monday first: every week that has a day of the month, each with its
 * seven dates (the first and last weeks include days of the months around it).
 */
export function monthGrid(year: number, month: number): PlainDate[][] {
  const first = startOfWeek({ year, month, day: 1 });
  const last = endOfWeek({ year, month, day: daysInMonth(year, month) });
  const weeks: PlainDate[][] = [];
  for (let day = toEpochDay(first); day <= toEpochDay(last); day += 7) {
    weeks.push(Array.from({ length: 7 }, (_, index) => fromEpochDay(day + index)));
  }
  return weeks;
}

const pad = (value: number, length = 2) => String(value).padStart(length, "0");

/** `"2025-01-31"` */
export function toISODate(date: PlainDate): string {
  return `${date.year < 0 ? "-" : ""}${pad(Math.abs(date.year), 4)}-${pad(date.month)}-${pad(date.day)}`;
}

/** `"2025-01-31"` -> the date, or `null` when it is not a valid ISO calendar date. */
export function parseISODate(text: string | null | undefined): PlainDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text?.trim() ?? "");
  if (!match) return null;
  const date = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  return isValidDate(date) ? date : null;
}

export interface DateConstraints {
  min?: PlainDate | null;
  max?: PlainDate | null;
  /** Dates that cannot be picked (weekends, holidays, booked days). */
  isDateDisabled?: (date: PlainDate) => boolean;
}

/** `date` moved into [min, max]. */
export function clampDate(date: PlainDate, { min, max }: DateConstraints = {}): PlainDate {
  if (min && compareDates(date, min) < 0) return min;
  if (max && compareDates(date, max) > 0) return max;
  return date;
}

/** Outside [min, max], or disabled. */
export function isDateUnavailable(date: PlainDate, constraints: DateConstraints = {}): boolean {
  const { min, max, isDateDisabled } = constraints;
  if (min && compareDates(date, min) < 0) return true;
  if (max && compareDates(date, max) > 0) return true;
  return isDateDisabled?.(date) ?? false;
}

// ---------------------------------------------------------------------------------------------
// Locale: names, formatting and parsing (Intl, fed UTC instants only)
// ---------------------------------------------------------------------------------------------

const utc = (date: PlainDate) => Date.UTC(date.year, date.month - 1, date.day);

/** `date` formatted in `locale`; numeric ("1/31/2025") by default. */
export function formatPlainDate(
  date: PlainDate,
  locale?: Locales,
  options: Intl.DateTimeFormatOptions = { year: "numeric", month: "numeric", day: "numeric" },
): string {
  return getDateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(utc(date));
}

/** Monday to Sunday, in `locale`. */
export function weekdayNames(
  locale?: Locales,
  style: "narrow" | "short" | "long" = "short",
): string[] {
  // 2024-01-01 was a Monday.
  return Array.from({ length: 7 }, (_, index) =>
    formatPlainDate({ year: 2024, month: 1, day: 1 + index }, locale, { weekday: style }),
  );
}

/** "January 2025" in `locale`. */
export function monthLabel(year: number, month: number, locale?: Locales): string {
  return formatPlainDate({ year, month, day: 1 }, locale, { year: "numeric", month: "long" });
}

type Field = "day" | "month" | "year";

/** The order of day, month and year in `locale`'s numeric dates. */
export function dateFieldOrder(locale?: Locales): Field[] {
  return getDateTimeFormat(locale, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: "UTC",
  })
    .formatToParts(0)
    .map((part) => part.type)
    .filter((type): type is Field => type === "day" || type === "month" || type === "year");
}

/**
 * A placeholder for typing a date in `locale`: "mm/dd/yyyy" (en-US), "dd.mm.yyyy" (de-DE),
 * "dd/mm/yyyy" (id-ID). It is the locale's separators around its field order.
 */
export function datePlaceholder(locale?: Locales): string {
  const names: Record<string, string> = { day: "dd", month: "mm", year: "yyyy" };
  return getDateTimeFormat(locale, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "UTC",
  })
    .formatToParts(0)
    .map((part) => names[part.type] ?? part.value)
    .join("");
}

/**
 * Reads a date typed in `locale`'s order with any separators ("31/1/2025" in id-ID, "1/31/25" in
 * en-US, "31.01.2025" in de-DE), or an ISO date ("2025-01-31"). Two-digit years are 20xx.
 * Returns `null` when it is not a valid date.
 */
export function parsePlainDate(text: string, locale?: Locales): PlainDate | null {
  const iso = parseISODate(text);
  if (iso) return iso;
  const numbers = text.trim().match(/\d+/g);
  if (!numbers || numbers.length !== 3) return null;
  const values: Partial<Record<Field, number>> = {};
  dateFieldOrder(locale).forEach((field, index) => {
    values[field] = Number(numbers[index]);
  });
  let year = values.year ?? Number.NaN;
  if (numbers[dateFieldOrder(locale).indexOf("year")]?.length <= 2) year += 2000;
  const date = { year, month: values.month ?? Number.NaN, day: values.day ?? Number.NaN };
  return isValidDate(date) ? date : null;
}

// ---------------------------------------------------------------------------------------------
// Time zones (IANA, through Intl)
// ---------------------------------------------------------------------------------------------

/** The runtime's time zone (what the browser or server is set to). */
export function runtimeTimeZone(): string {
  return new Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/** The date and time an instant shows on a clock in `timeZone`. */
export function zonedDateTime(
  instant: number,
  timeZone: string,
): { date: PlainDate; time: PlainTime } {
  const parts = getDateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return {
    date: { year: get("year"), month: get("month"), day: get("day") },
    time: { hour: get("hour") % 24, minute: get("minute") },
  };
}

/** Today's date in `timeZone` (default: the runtime's). */
export function todayIn(timeZone: string = runtimeTimeZone(), now: number = Date.now()): PlainDate {
  return zonedDateTime(now, timeZone).date;
}

/**
 * The instant (ms since the epoch) at which a clock in `timeZone` shows `date` at `time`. In a
 * daylight-saving gap (a time that does not exist) it is the instant just after the gap; in an
 * overlap (a time that exists twice) the earlier one.
 */
export function toInstant(date: PlainDate, time: PlainTime, timeZone: string): number {
  const wall = Date.UTC(date.year, date.month - 1, date.day, time.hour, time.minute);
  const shown = (instant: number) => {
    const zoned = zonedDateTime(instant, timeZone);
    return Date.UTC(
      zoned.date.year,
      zoned.date.month - 1,
      zoned.date.day,
      zoned.time.hour,
      zoned.time.minute,
    );
  };
  // The offset at the wall time read as UTC, then at the corrected guess (DST changes within).
  const first = wall - (shown(wall) - wall);
  const second = wall - (shown(first) - first);
  const candidates = [first, second].sort((a, b) => a - b);
  return candidates.find((instant) => shown(instant) === wall) ?? Math.max(first, second);
}

/** Zero-offset labels some ICU versions write instead of "GMT". */
const ZERO_OFFSET_LABELS: ReadonlySet<string> = new Set(["GMT+0", "GMT-0"]);

/** "GMT+7", "GMT-3:30", "GMT" for an instant in `timeZone`. */
export function timeZoneOffsetLabel(timeZone: string, instant: number = Date.now()): string {
  const part = getDateTimeFormat("en-US", { timeZone, timeZoneName: "shortOffset" })
    .formatToParts(instant)
    .find((entry) => entry.type === "timeZoneName");
  const label = part?.value ?? "GMT";
  // ICU 78 writes a zero offset as "GMT+0" where older ICU writes "GMT": keep one label everywhere.
  return ZERO_OFFSET_LABELS.has(label) ? "GMT" : label;
}

// ---------------------------------------------------------------------------------------------
// The date grid
// ---------------------------------------------------------------------------------------------

export interface CalendarOptions extends DateConstraints {
  /** The grid element (`role="grid"`); its cells are the `[data-date]` descendants. */
  element: HTMLElement;
  /** The date with the tab stop. It should be in the month the caller shows. */
  focusedDate: PlainDate;
  /** Focus moved to `date`: show its month if it is another, and keep it as the focused date. */
  onFocusChange?: (date: PlainDate) => void;
  /** The user picked `date` (Enter, Space, a click). */
  onSelect?: (date: PlainDate) => void;
}

export interface CalendarInstance {
  readonly element: HTMLElement;
  getFocusedDate: () => PlainDate;
  /** Changes the focused date (the tab stop) without calling back. */
  setFocusedDate: (date: PlainDate) => void;
  setConstraints: (constraints: DateConstraints) => void;
  /** Moves focus to the focused date's cell. */
  focus: () => void;
  /**
   * After the caller re-rendered the grid: puts the tab stop on the focused date's cell and,
   * after a keyboard move, focuses it.
   */
  update: () => void;
  destroy: () => void;
}

export function createCalendar(options: CalendarOptions): CalendarInstance {
  const { element, onFocusChange, onSelect } = options;
  let focused = options.focusedDate;
  let constraints: DateConstraints = {
    min: options.min,
    max: options.max,
    isDateDisabled: options.isDateDisabled,
  };
  let focusPending = false;

  const cells = () => Array.from(element.querySelectorAll<HTMLElement>("[data-date]"));
  const cellOf = (date: PlainDate) =>
    element.querySelector<HTMLElement>(`[data-date="${toISODate(date)}"]`);

  function update(): void {
    const target = cellOf(focused);
    for (const cell of cells()) cell.setAttribute("tabindex", cell === target ? "0" : "-1");
    if (focusPending && target) {
      focusPending = false;
      target.focus();
    }
  }

  function moveTo(date: PlainDate): void {
    const next = clampDate(date, constraints);
    focused = next;
    focusPending = true;
    onFocusChange?.(next);
    update();
  }

  function select(date: PlainDate): void {
    if (isDateUnavailable(date, constraints)) return;
    onSelect?.(date);
  }

  function dateOf(target: EventTarget | null): PlainDate | null {
    const cell = (target as HTMLElement | null)?.closest<HTMLElement>("[data-date]");
    return cell && element.contains(cell) ? parseISODate(cell.getAttribute("data-date")) : null;
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const date = dateOf(event.target);
    if (!date) return;
    let next: PlainDate;
    switch (event.key) {
      case "ArrowRight":
        next = addDays(date, 1);
        break;
      case "ArrowLeft":
        next = addDays(date, -1);
        break;
      case "ArrowDown":
        next = addDays(date, 7);
        break;
      case "ArrowUp":
        next = addDays(date, -7);
        break;
      case "PageDown":
        next = event.shiftKey ? addYears(date, 1) : addMonths(date, 1);
        break;
      case "PageUp":
        next = event.shiftKey ? addYears(date, -1) : addMonths(date, -1);
        break;
      case "Home":
        next = startOfWeek(date);
        break;
      case "End":
        next = endOfWeek(date);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        select(date);
        return;
      default:
        return;
    }
    event.preventDefault();
    moveTo(next);
  }

  function handleClick(event: MouseEvent): void {
    const date = dateOf(event.target);
    if (!date) return;
    focused = date;
    update();
    select(date);
  }

  element.addEventListener("keydown", handleKeyDown);
  element.addEventListener("click", handleClick);
  update();

  return {
    element,
    getFocusedDate: () => focused,
    setFocusedDate: (date) => {
      focused = date;
    },
    setConstraints: (next) => {
      constraints = next;
    },
    focus: () => {
      cellOf(focused)?.focus();
    },
    update,
    destroy: () => {
      element.removeEventListener("keydown", handleKeyDown);
      element.removeEventListener("click", handleClick);
    },
  };
}
