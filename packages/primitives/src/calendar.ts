/**
 * Headless calendar model: date arithmetic, the month grid, keyboard navigation and selection
 * (single day or range). The logic behind `Calendar`, `DatePicker` and `DateRangePicker`, and the
 * source of the `useCalendar` hook and composable.
 *
 * Follows the WAI-ARIA Authoring Practices date picker dialog and grid patterns:
 * https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/
 *
 * Days are plain `{ year, month, day }` values (month is 1-12), never `Date` objects. Adding days
 * and comparing them never goes through a time zone, so a day cannot shift when the host runs in
 * UTC, Asia/Jakarta or anywhere else. `Date` only appears at the edges: `toCalendarDay` reads the
 * local calendar day of a `Date`, and `fromCalendarDay` builds local midnight. Labels come from
 * `Intl` (no date library) and are pinned to UTC for the same reason.
 *
 * No framework. Only `trapTabKey` and `initialFocusTarget` touch the DOM, and only the container
 * you pass them: they keep focus inside a picker's popup and decide where it lands on open.
 */

/** 0 = Sunday ... 6 = Saturday, the same numbering as `Date#getDay`. */
export type WeekdayIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** A calendar day without a time or a zone. `month` is 1-12. */
export interface CalendarDay {
  year: number;
  month: number;
  day: number;
}

export type CalendarDirection = "ltr" | "rtl";

export interface DayBounds {
  min?: CalendarDay | null;
  max?: CalendarDay | null;
  isDisabled?: (day: CalendarDay) => boolean;
}

const DAYS_IN_WEEK = 7;
const WEEKS_IN_GRID = 6;
const MONTHS_IN_YEAR = 12;
const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
// 2024-01-07 is a Sunday: the weekday names are read off the week that starts there.
const REFERENCE_SUNDAY: CalendarDay = { year: 2024, month: 1, day: 7 };

function utcDate(year: number, month: number, day: number): Date {
  // setUTCFullYear keeps years 0-99 as they are; Date.UTC would map them to 1900-1999.
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

function fromUtc(date: Date): CalendarDay {
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

/** Days in `month` (1-12) of `year`. */
export function daysInMonth(year: number, month: number): number {
  return utcDate(year, month + 1, 0).getUTCDate();
}

export function addDays(value: CalendarDay, amount: number): CalendarDay {
  return fromUtc(utcDate(value.year, value.month, value.day + amount));
}

/** Moves by whole months; the day is kept, or pulled back into a shorter month. */
export function addMonths(value: CalendarDay, amount: number): CalendarDay {
  const index = value.year * MONTHS_IN_YEAR + (value.month - 1) + amount;
  const year = Math.floor(index / MONTHS_IN_YEAR);
  const month = (index % MONTHS_IN_YEAR) + 1;
  return { year, month, day: Math.min(value.day, daysInMonth(year, month)) };
}

export function addYears(value: CalendarDay, amount: number): CalendarDay {
  return addMonths(value, amount * MONTHS_IN_YEAR);
}

export function compareDays(a: CalendarDay, b: CalendarDay): number {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

export function isSameDay(
  a: CalendarDay | null | undefined,
  b: CalendarDay | null | undefined,
): boolean {
  return !!a && !!b && compareDays(a, b) === 0;
}

export function weekdayOf(value: CalendarDay): WeekdayIndex {
  return utcDate(value.year, value.month, value.day).getUTCDay() as WeekdayIndex;
}

export function startOfWeek(value: CalendarDay, firstDay: WeekdayIndex): CalendarDay {
  const offset = (weekdayOf(value) - firstDay + DAYS_IN_WEEK) % DAYS_IN_WEEK;
  return addDays(value, -offset);
}

export function endOfWeek(value: CalendarDay, firstDay: WeekdayIndex): CalendarDay {
  return addDays(startOfWeek(value, firstDay), DAYS_IN_WEEK - 1);
}

/** Pulls `value` into `[min, max]`; an absent bound does not constrain. */
export function clampDay(
  value: CalendarDay,
  min?: CalendarDay | null,
  max?: CalendarDay | null,
): CalendarDay {
  if (min && compareDays(value, min) < 0) return min;
  if (max && compareDays(value, max) > 0) return max;
  return value;
}

/** Whether `value` falls outside `min`/`max` or is rejected by `isDisabled`. */
export function isDayDisabled(value: CalendarDay, bounds: DayBounds): boolean {
  const { min, max, isDisabled } = bounds;
  if (min && compareDays(value, min) < 0) return true;
  if (max && compareDays(value, max) > 0) return true;
  return isDisabled?.(value) ?? false;
}

/** The local calendar day of `date`. */
export function toCalendarDay(date: Date): CalendarDay {
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

/** Local midnight of `value`. */
export function fromCalendarDay(value: CalendarDay): Date {
  const date = new Date(0);
  date.setFullYear(value.year, value.month - 1, value.day);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function formatIsoDay(value: CalendarDay): string {
  const pad = (number: number, width: number): string => String(number).padStart(width, "0");
  return `${pad(value.year, 4)}-${pad(value.month, 2)}-${pad(value.day, 2)}`;
}

/** Reads a strict `YYYY-MM-DD`; `null` for anything else, including 30 February. */
export function parseIsoDay(text: string): CalendarDay | null {
  const match = ISO_DAY.exec(text);
  if (!match) return null;
  const parsed = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  const valid =
    parsed.month >= 1 &&
    parsed.month <= MONTHS_IN_YEAR &&
    parsed.day >= 1 &&
    parsed.day <= daysInMonth(parsed.year, parsed.month);
  return valid ? parsed : null;
}

/**
 * The days shown for one month: six weeks of seven, starting on `firstDay`, with the days of the
 * neighbouring months filling the first and last week. Six rows keep the height stable.
 */
export function buildMonthGrid(
  year: number,
  month: number,
  firstDay: WeekdayIndex,
): CalendarDay[][] {
  const first = startOfWeek({ year, month, day: 1 }, firstDay);
  return Array.from({ length: WEEKS_IN_GRID }, (_, week) =>
    Array.from({ length: DAYS_IN_WEEK }, (_unused, index) =>
      addDays(first, week * DAYS_IN_WEEK + index),
    ),
  );
}

export interface FocusContext {
  firstDay: WeekdayIndex;
  dir: CalendarDirection;
}

/**
 * Where grid focus goes for `key`, or `null` when the key is not a navigation key.
 * Arrow keys move by a day (left/right) or a week (up/down), PageUp/PageDown by a month (a year
 * with Shift), Home/End to the first/last day of the week.
 */
export function nextFocusDay(
  from: CalendarDay,
  key: string,
  shift: boolean,
  context: FocusContext,
): CalendarDay | null {
  const horizontal = context.dir === "rtl" ? -1 : 1;
  switch (key) {
    case "ArrowRight":
      return addDays(from, horizontal);
    case "ArrowLeft":
      return addDays(from, -horizontal);
    case "ArrowDown":
      return addDays(from, DAYS_IN_WEEK);
    case "ArrowUp":
      return addDays(from, -DAYS_IN_WEEK);
    case "PageDown":
      return shift ? addYears(from, 1) : addMonths(from, 1);
    case "PageUp":
      return shift ? addYears(from, -1) : addMonths(from, -1);
    case "Home":
      return startOfWeek(from, context.firstDay);
    case "End":
      return endOfWeek(from, context.firstDay);
    default:
      return null;
  }
}

// A calendar renders dozens of labels per render; building a formatter is the slow part.
const formatterCache = new Map<string, Intl.DateTimeFormat>();

function formatDate(value: Date, locale: string, options: Intl.DateTimeFormatOptions): string {
  const key = JSON.stringify([locale, options]);
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options);
    formatterCache.set(key, formatter);
  }
  return formatter.format(value);
}

function noonUtc(value: CalendarDay): Date {
  const date = utcDate(value.year, value.month, value.day);
  date.setUTCHours(12);
  return date;
}

const UTC_FIELDS = { timeZone: "UTC" } as const;

/** "March 2024" / "Maret 2024". */
export function monthLabel(value: CalendarDay, locale: string): string {
  return formatDate(noonUtc(value), locale, { ...UTC_FIELDS, month: "long", year: "numeric" });
}

/** The full date for a screen reader: "Saturday, March 9, 2024". */
export function dayLabel(value: CalendarDay, locale: string): string {
  return formatDate(noonUtc(value), locale, {
    ...UTC_FIELDS,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** The number shown in a grid cell, in the locale's digits. */
export function dayNumber(value: CalendarDay, locale: string): string {
  return formatDate(noonUtc(value), locale, { ...UTC_FIELDS, day: "numeric" });
}

export interface WeekdayName {
  long: string;
  short: string;
}

/** Weekday names in grid order, starting on `firstDay`. */
export function weekdayNames(locale: string, firstDay: WeekdayIndex): WeekdayName[] {
  return Array.from({ length: DAYS_IN_WEEK }, (_, index) => {
    const date = noonUtc(addDays(REFERENCE_SUNDAY, firstDay + index));
    return {
      long: formatDate(date, locale, { ...UTC_FIELDS, weekday: "long" }),
      short: formatDate(date, locale, { ...UTC_FIELDS, weekday: "short" }),
    };
  });
}

export interface CalendarLabels {
  previousMonth: string;
  nextMonth: string;
  chooseDate: string;
  clear: string;
  /** Closes a picker popup that has no day to pick (date and time). */
  done: string;
  /** Shown on a picker trigger while nothing is picked. */
  placeholder: string;
  rangePlaceholder: string;
  dateTimePlaceholder: string;
}

const ENGLISH_LABELS: CalendarLabels = {
  previousMonth: "Previous month",
  nextMonth: "Next month",
  chooseDate: "Choose date",
  clear: "Clear",
  done: "Done",
  placeholder: "Select a date",
  rangePlaceholder: "Select a date range",
  dateTimePlaceholder: "Select date and time",
};

const INDONESIAN_LABELS: CalendarLabels = {
  previousMonth: "Bulan sebelumnya",
  nextMonth: "Bulan berikutnya",
  chooseDate: "Pilih tanggal",
  clear: "Hapus",
  done: "Selesai",
  placeholder: "Pilih tanggal",
  rangePlaceholder: "Pilih rentang tanggal",
  dateTimePlaceholder: "Pilih tanggal dan waktu",
};

function languageOf(locale: string): string {
  try {
    return new Intl.Locale(locale).language;
  } catch {
    return "en";
  }
}

/** Control labels in the locale's language: Indonesian for `id`, English for everything else. */
export function calendarLabels(locale: string): CalendarLabels {
  return languageOf(locale) === "id" ? INDONESIAN_LABELS : ENGLISH_LABELS;
}

export type CalendarMode = "single" | "range";

/** The chosen day (`start`), or the chosen range. `end` is `null` while a range is half-picked. */
export interface CalendarSelection {
  start: CalendarDay | null;
  end: CalendarDay | null;
}

export interface CalendarConfig {
  mode: CalendarMode;
  /** Language and region of the month title, weekday names and day labels. Default `en-US`. */
  locale: string;
  /** First column of the grid. Callers usually pass `firstDayOfWeek(locale)` from the i18n module. */
  firstDay: WeekdayIndex;
  dir: CalendarDirection;
  min: CalendarDay | null;
  max: CalendarDay | null;
  isDisabled?: (day: CalendarDay) => boolean;
}

export interface CalendarOptions extends Partial<CalendarConfig> {
  firstDay: WeekdayIndex;
  /** The current day. Defaults to the host's today; pass it to make renders deterministic. */
  today?: CalendarDay;
  selection?: CalendarSelection;
  /** Day to focus (and show) first. Defaults to the selected day, then today. */
  focus?: CalendarDay;
  /**
   * Called when the user picks. Single mode: on every pick. Range mode: on the first pick (`end`
   * is `null`) and again when the range is complete.
   */
  onSelectionChange?: (selection: CalendarSelection) => void;
}

export interface CalendarState {
  /** The month on display. */
  month: { year: number; month: number };
  /** The day that holds the roving tab stop. */
  focused: CalendarDay;
  selection: CalendarSelection;
  /** The day under the pointer while a range is half-picked. */
  hovered: CalendarDay | null;
  today: CalendarDay;
}

export interface CalendarDayState {
  selected: boolean;
  rangeStart: boolean;
  rangeEnd: boolean;
  inRange: boolean;
  today: boolean;
  disabled: boolean;
  /** Belongs to the previous or next month, shown only to fill the grid. */
  outside: boolean;
  focused: boolean;
}

/** One grid cell with everything a view needs to draw it. */
export interface CalendarCell {
  day: CalendarDay;
  /** `YYYY-MM-DD`: a stable key and a `data-date` value. */
  iso: string;
  /** The number shown in the cell. */
  text: string;
  /** The full date for a screen reader: "Saturday, March 9, 2024". */
  label: string;
  state: CalendarDayState;
}

export interface CalendarInstance {
  getState: () => CalendarState;
  /** Calls `listener` after every state change. Returns the unsubscribe function. */
  subscribe: (listener: () => void) => () => void;
  /** Changes the configuration and re-clamps focus. Does not call `onSelectionChange`. */
  setOptions: (options: Partial<CalendarConfig> & { selection?: CalendarSelection }) => void;
  /** Sets the selection without calling `onSelectionChange`, and shows its first day. */
  setSelection: (selection: CalendarSelection) => void;
  focusDay: (day: CalendarDay) => void;
  /** Handles a grid key press. Returns `true` when the key was a calendar key. */
  handleKey: (key: string, shift: boolean) => boolean;
  selectDay: (day: CalendarDay) => void;
  hoverDay: (day: CalendarDay | null) => void;
  /** Shows the previous (-1) or next (1) month, or any number of months away. */
  showMonth: (offset: number) => void;
  canShowMonth: (offset: -1 | 1) => boolean;
  getGrid: () => CalendarDay[][];
  /** The grid as cells with their labels and state: what a view renders. */
  getWeeks: () => CalendarCell[][];
  /** The month title, "March 2024". */
  getTitle: () => string;
  /** Weekday names in column order. */
  getWeekdays: () => WeekdayName[];
  getDayState: (day: CalendarDay) => CalendarDayState;
}

const DEFAULT_LOCALE = "en-US";
const EMPTY_SELECTION: CalendarSelection = { start: null, end: null };
const SELECT_KEYS = new Set(["Enter", " "]);

function sameSelection(a: CalendarSelection, b: CalendarSelection): boolean {
  const same = (x: CalendarDay | null, y: CalendarDay | null): boolean =>
    x === y || isSameDay(x, y);
  return same(a.start, b.start) && same(a.end, b.end);
}

/** The next selection after picking `picked`. Range mode starts, completes or restarts. */
function pick(
  mode: CalendarMode,
  current: CalendarSelection,
  picked: CalendarDay,
): CalendarSelection {
  if (mode === "single") return { start: picked, end: null };
  if (!current.start || current.end) return { start: picked, end: null };
  return compareDays(picked, current.start) < 0
    ? { start: picked, end: current.start }
    : { start: current.start, end: picked };
}

function configChanged(current: CalendarConfig, patch: Partial<CalendarConfig>): boolean {
  // isDisabled is left out on purpose: callers pass a fresh function every render, and the
  // render that passed it has already read the new answer.
  return (
    (patch.mode !== undefined && patch.mode !== current.mode) ||
    (patch.locale !== undefined && patch.locale !== current.locale) ||
    (patch.firstDay !== undefined && patch.firstDay !== current.firstDay) ||
    (patch.dir !== undefined && patch.dir !== current.dir) ||
    (patch.min !== undefined && !sameBound(patch.min, current.min)) ||
    (patch.max !== undefined && !sameBound(patch.max, current.max))
  );
}

function sameBound(a: CalendarDay | null, b: CalendarDay | null): boolean {
  return a === b || isSameDay(a, b);
}

class CalendarModel implements CalendarInstance {
  private config: CalendarConfig;
  private state: CalendarState;
  private readonly listeners = new Set<() => void>();
  private readonly onSelectionChange?: (selection: CalendarSelection) => void;

  constructor(options: CalendarOptions) {
    const { today, selection, focus, onSelectionChange, ...config } = options;
    this.config = {
      mode: "single",
      locale: DEFAULT_LOCALE,
      dir: "ltr",
      min: null,
      max: null,
      ...config,
    };
    this.onSelectionChange = onSelectionChange;
    const chosen = selection ?? EMPTY_SELECTION;
    const focused = this.clamp(focus ?? chosen.start ?? today ?? toCalendarDay(new Date()));
    this.state = {
      month: { year: focused.year, month: focused.month },
      focused,
      selection: chosen,
      hovered: null,
      today: today ?? toCalendarDay(new Date()),
    };
  }

  getState = (): CalendarState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  private clamp(value: CalendarDay): CalendarDay {
    return clampDay(value, this.config.min, this.config.max);
  }

  private update(patch: Partial<CalendarState>): void {
    const next = { ...this.state, ...patch };
    const unchanged = (Object.keys(patch) as Array<keyof CalendarState>).every(
      (key) => this.state[key] === next[key],
    );
    if (unchanged) return;
    this.state = next;
    this.listeners.forEach((listener) => listener());
  }

  setOptions: CalendarInstance["setOptions"] = ({ selection, ...config }) => {
    const changed = configChanged(this.config, config);
    this.config = { ...this.config, ...config };
    const focused = this.clamp(this.state.focused);
    const refocused = isSameDay(focused, this.state.focused) ? this.state.focused : focused;
    // A configuration change redraws the grid even when focus and selection stay as they are.
    if (changed || refocused !== this.state.focused) {
      this.state = { ...this.state, focused: refocused, month: this.monthOf(refocused) };
      this.listeners.forEach((listener) => listener());
    }
    if (selection) this.setSelection(selection);
  };

  private monthOf(target: CalendarDay): CalendarState["month"] {
    const { month } = this.state;
    return month.year === target.year && month.month === target.month
      ? month
      : { year: target.year, month: target.month };
  }

  setSelection = (selection: CalendarSelection): void => {
    if (sameSelection(selection, this.state.selection)) return;
    const shown = selection.start ? this.clamp(selection.start) : this.state.focused;
    this.update({ selection, focused: shown, month: this.monthOf(shown) });
  };

  focusDay = (target: CalendarDay): void => {
    const focused = this.clamp(target);
    if (isSameDay(focused, this.state.focused)) return;
    this.update({ focused, month: this.monthOf(focused) });
  };

  handleKey = (key: string, shift: boolean): boolean => {
    if (SELECT_KEYS.has(key)) {
      this.selectDay(this.state.focused);
      return true;
    }
    const target = nextFocusDay(this.state.focused, key, shift, this.config);
    if (!target) return false;
    this.focusDay(target);
    return true;
  };

  selectDay = (picked: CalendarDay): void => {
    if (this.isDisabled(picked)) return;
    const selection = pick(this.config.mode, this.state.selection, picked);
    this.update({ selection, hovered: null, ...this.viewOf(picked) });
    this.onSelectionChange?.(selection);
  };

  private viewOf(target: CalendarDay): Pick<CalendarState, "focused" | "month"> {
    return { focused: target, month: this.monthOf(target) };
  }

  hoverDay = (target: CalendarDay | null): void => {
    if (this.config.mode !== "range") return;
    if (isSameDay(target, this.state.hovered)) return;
    this.update({ hovered: target });
  };

  showMonth = (offset: number): void => {
    this.focusDay(addMonths(this.state.focused, offset));
  };

  canShowMonth = (offset: -1 | 1): boolean => {
    const { month } = this.state;
    const target = addMonths({ ...month, day: 1 }, offset);
    const edge = offset < 0 ? { ...target, day: daysInMonth(target.year, target.month) } : target;
    const bound = offset < 0 ? this.config.min : this.config.max;
    if (!bound) return true;
    return offset < 0 ? compareDays(edge, bound) >= 0 : compareDays(edge, bound) <= 0;
  };

  getGrid = (): CalendarDay[][] =>
    buildMonthGrid(this.state.month.year, this.state.month.month, this.config.firstDay);

  getWeeks = (): CalendarCell[][] =>
    this.getGrid().map((week) =>
      week.map((target) => ({
        day: target,
        iso: formatIsoDay(target),
        text: dayNumber(target, this.config.locale),
        label: dayLabel(target, this.config.locale),
        state: this.getDayState(target),
      })),
    );

  getTitle = (): string => monthLabel({ ...this.state.month, day: 1 }, this.config.locale);

  getWeekdays = (): WeekdayName[] => weekdayNames(this.config.locale, this.config.firstDay);

  private isDisabled(target: CalendarDay): boolean {
    return isDayDisabled(target, this.config);
  }

  getDayState = (target: CalendarDay): CalendarDayState => {
    const { selection, hovered, month, focused, today } = this.state;
    const { start, end } = this.rangeBounds(selection, hovered);
    const isStart = isSameDay(target, start);
    const isEnd = isSameDay(target, end);
    return {
      selected: isSameDay(target, selection.start) || isSameDay(target, selection.end),
      rangeStart: this.config.mode === "range" && isStart,
      rangeEnd: this.config.mode === "range" && isEnd,
      inRange: !!start && !!end && compareDays(target, start) > 0 && compareDays(target, end) < 0,
      today: isSameDay(target, today),
      disabled: this.isDisabled(target),
      outside: target.month !== month.month || target.year !== month.year,
      focused: isSameDay(target, focused),
    };
  };

  /** The range to paint: the picked one, or start-to-pointer while the second end is pending. */
  private rangeBounds(
    selection: CalendarSelection,
    hovered: CalendarDay | null,
  ): CalendarSelection {
    if (this.config.mode !== "range" || !selection.start) return EMPTY_SELECTION;
    const end = selection.end ?? hovered;
    if (!end) return { start: selection.start, end: null };
    return compareDays(end, selection.start) < 0
      ? { start: end, end: selection.start }
      : { start: selection.start, end };
  }
}

/** Creates the calendar store. See `CalendarInstance` for the actions it offers. */
export function createCalendar(options: CalendarOptions): CalendarInstance {
  return new CalendarModel(options);
}

const TABBABLE =
  'button:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([type="hidden"]):not([tabindex="-1"]), [tabindex="0"]';

function tabbablesIn(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(TABBABLE));
}

/** Where focus goes when a picker's popup opens: the day grid's tab stop, else the first control. */
export function initialFocusTarget(container: HTMLElement): HTMLElement | null {
  return (
    container.querySelector<HTMLElement>('[role="grid"] [tabindex="0"]') ??
    tabbablesIn(container)[0] ??
    null
  );
}

/**
 * Keeps Tab inside `container`: from the last control it wraps to the first, and Shift+Tab from
 * the first wraps to the last. Returns `true` (after `preventDefault`) when it wrapped.
 */
export function trapTabKey(
  event: { key: string; shiftKey: boolean; preventDefault: () => void },
  container: HTMLElement,
): boolean {
  if (event.key !== "Tab") return false;
  const tabbables = tabbablesIn(container);
  const first = tabbables[0];
  const last = tabbables[tabbables.length - 1];
  if (!first || !last) return false;
  const edge = event.shiftKey ? first : last;
  if (document.activeElement !== edge) return false;
  event.preventDefault();
  (event.shiftKey ? last : first).focus();
  return true;
}
