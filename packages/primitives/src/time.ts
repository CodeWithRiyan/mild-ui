/**
 * Headless time-of-day model: hour, minute and AM/PM segments, their stepping, typing and
 * labels. The logic behind `TimePicker` and `DateTimePicker`.
 *
 * A time field is a group of segments, each a `role="spinbutton"` (APG spinbutton pattern):
 * https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/
 * ArrowUp/ArrowDown step a segment, PageUp/PageDown step ten, Home/End jump to its ends, and
 * digits type into it.
 *
 * Times are `{ hour, minute }` in the 24-hour clock whatever the display; a 12-hour display only
 * changes how the hour and the period segment read. Form values are `HH:mm` text.
 *
 * No framework, no DOM, no dependencies.
 */

/** A time of day. `hour` is 0-23. */
export interface TimeValue {
  hour: number;
  minute: number;
}

export type TimeSegment = "hour" | "minute" | "period";
export type DayPeriod = "am" | "pm";

export interface TimeConfig {
  /** Show a 12-hour clock with an AM/PM segment. */
  hour12: boolean;
  /** Minutes the minute segment moves by. Typed minutes are not rounded to it. */
  minuteStep: number;
  min?: TimeValue | null;
  max?: TimeValue | null;
}

export interface TypedSegment {
  value: TimeValue;
  /** Digits typed so far into the segment; clear it when focus leaves. */
  buffer: string;
  /** The segment is complete: move to the next one. */
  done: boolean;
}

const HOURS_IN_DAY = 24;
const HOURS_ON_CLOCK = 12;
const MINUTES_IN_HOUR = 60;
const LARGE_STEPS = 10;
const ISO_TIME = /^(\d{2}):(\d{2})$/;
const MIDNIGHT: TimeValue = { hour: 0, minute: 0 };

export function toTimeValue(date: Date): TimeValue {
  return { hour: date.getHours(), minute: date.getMinutes() };
}

export function formatIsoTime(value: TimeValue): string {
  const pad = (number: number): string => String(number).padStart(2, "0");
  return `${pad(value.hour)}:${pad(value.minute)}`;
}

/** Reads a strict `HH:mm` (24-hour); `null` for anything else. */
export function parseIsoTime(text: string): TimeValue | null {
  const match = ISO_TIME.exec(text);
  if (!match) return null;
  const parsed = { hour: Number(match[1]), minute: Number(match[2]) };
  return parsed.hour < HOURS_IN_DAY && parsed.minute < MINUTES_IN_HOUR ? parsed : null;
}

export function compareTimes(a: TimeValue, b: TimeValue): number {
  return a.hour - b.hour || a.minute - b.minute;
}

export function clampTime(
  value: TimeValue,
  min?: TimeValue | null,
  max?: TimeValue | null,
): TimeValue {
  if (min && compareTimes(value, min) < 0) return min;
  if (max && compareTimes(value, max) > 0) return max;
  return value;
}

export function periodOf(value: TimeValue): DayPeriod {
  return value.hour < HOURS_ON_CLOCK ? "am" : "pm";
}

export function setPeriod(value: TimeValue, period: DayPeriod): TimeValue {
  if (periodOf(value) === period) return value;
  return { ...value, hour: (value.hour + HOURS_ON_CLOCK) % HOURS_IN_DAY };
}

/** The hour as shown: 1-12 on a 12-hour clock (midnight and noon read 12), 0-23 otherwise. */
export function displayHour(value: TimeValue, hour12: boolean): number {
  if (!hour12) return value.hour;
  return value.hour % HOURS_ON_CLOCK === 0 ? HOURS_ON_CLOCK : value.hour % HOURS_ON_CLOCK;
}

/** Whether `locale` writes the time on a 12-hour clock (en-US) rather than 24-hour (id-ID). */
export function usesHour12(locale: string): boolean {
  // `hourCycle` is missing from older lib typings although every engine reports it.
  const { hourCycle } = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions() as {
    hourCycle?: string;
  };
  return hourCycle === "h12" || hourCycle === "h11";
}

function wrap(value: number, size: number): number {
  return ((value % size) + size) % size;
}

function stepHour(value: TimeValue, amount: number, hour12: boolean): TimeValue {
  if (!hour12) return { ...value, hour: wrap(value.hour + amount, HOURS_IN_DAY) };
  // Stay inside the period: the hour wraps from 11 to 12 without flipping AM/PM.
  const base = periodOf(value) === "pm" ? HOURS_ON_CLOCK : 0;
  return { ...value, hour: base + wrap(value.hour + amount, HOURS_ON_CLOCK) };
}

function stepMinute(value: TimeValue, amount: number, step: number): TimeValue {
  // Land on a multiple of `step`, so 9:07 with a 15-minute step goes to 9:15, not 9:22.
  const direction = Math.sign(amount);
  const aligned =
    value.minute % step === 0
      ? value.minute + amount * step
      : (direction > 0 ? Math.ceil(value.minute / step) : Math.floor(value.minute / step)) * step +
        (Math.abs(amount) - 1) * direction * step;
  return { ...value, minute: wrap(aligned, MINUTES_IN_HOUR) };
}

/** Keeps `candidate` in `[min, max]`: clamps, or wraps to the far end when already at the edge. */
function fitBounds(previous: TimeValue, candidate: TimeValue, config: TimeConfig): TimeValue {
  const { min, max } = config;
  if (max && compareTimes(candidate, max) > 0) {
    return min && compareTimes(previous, max) >= 0 ? min : max;
  }
  if (min && compareTimes(candidate, min) < 0) {
    return max && compareTimes(previous, min) <= 0 ? max : min;
  }
  return candidate;
}

/**
 * The time after stepping `segment` by one (`large`: ten) in `direction`. An empty field
 * (`null`) first becomes midnight. The period segment toggles whichever way it is stepped.
 */
export function stepSegment(
  value: TimeValue | null,
  segment: TimeSegment,
  direction: 1 | -1,
  config: TimeConfig,
  large = false,
): TimeValue {
  if (!value) return MIDNIGHT;
  const amount = direction * (large ? LARGE_STEPS : 1);
  let next: TimeValue;
  if (segment === "hour") next = stepHour(value, amount, config.hour12);
  else if (segment === "minute") next = stepMinute(value, amount, config.minuteStep);
  else next = setPeriod(value, periodOf(value) === "am" ? "pm" : "am");
  return fitBounds(value, next, config);
}

/** Home/End: the first or last value of `segment`, other segments unchanged. */
export function jumpSegment(
  value: TimeValue | null,
  segment: TimeSegment,
  edge: "start" | "end",
  config: TimeConfig,
): TimeValue {
  const base = value ?? MIDNIGHT;
  const last = edge === "end";
  if (segment === "period") return setPeriod(base, last ? "pm" : "am");
  if (segment === "minute") {
    const lastMinute = MINUTES_IN_HOUR - 1;
    const minute = last ? lastMinute - (lastMinute % config.minuteStep) : 0;
    return fitBounds(base, { ...base, minute }, config);
  }
  if (!config.hour12) {
    return fitBounds(base, { ...base, hour: last ? HOURS_IN_DAY - 1 : 0 }, config);
  }
  // The 12-hour clock runs 1..12 (12 stands for hour 0 of the period), so Home is 1 and End is 12.
  const offset = periodOf(base) === "pm" ? HOURS_ON_CLOCK : 0;
  const hour = last ? (offset === 0 ? 0 : HOURS_ON_CLOCK) : offset + 1;
  return fitBounds(base, { ...base, hour }, config);
}

interface DigitRules {
  /** Highest first digit that can still start a two-digit entry. */
  maxFirstDigit: number;
  accepts: (typed: number) => boolean;
}

function digitRules(segment: "hour" | "minute", hour12: boolean): DigitRules {
  if (segment === "minute") {
    return { maxFirstDigit: 5, accepts: (typed) => typed < MINUTES_IN_HOUR };
  }
  return hour12
    ? { maxFirstDigit: 1, accepts: (typed) => typed >= 1 && typed <= HOURS_ON_CLOCK }
    : { maxFirstDigit: 2, accepts: (typed) => typed < HOURS_IN_DAY };
}

function withTypedNumber(
  value: TimeValue,
  segment: "hour" | "minute",
  typed: number,
  hour12: boolean,
): TimeValue {
  if (segment === "minute") return { ...value, minute: typed };
  if (!hour12) return { ...value, hour: typed };
  return {
    ...value,
    hour: (typed % HOURS_ON_CLOCK) + (periodOf(value) === "pm" ? HOURS_ON_CLOCK : 0),
  };
}

/**
 * Applies one typed key to a segment. Digits build a number (the hour of a 12-hour clock takes
 * 1-12) and finish the segment as soon as no further digit could be valid; `a` and `p` set the
 * period. Anything else leaves the time as it is.
 */
export function typeDigit(
  value: TimeValue | null,
  buffer: string,
  segment: TimeSegment,
  key: string,
  config: TimeConfig,
): TypedSegment {
  const base = value ?? MIDNIGHT;
  const unchanged: TypedSegment = { value: base, buffer: "", done: false };
  if (segment === "period") {
    const letter = key.toLowerCase();
    if (letter !== "a" && letter !== "p") return unchanged;
    return { value: setPeriod(base, letter === "a" ? "am" : "pm"), buffer: "", done: true };
  }
  if (!/^\d$/.test(key)) return unchanged;
  const rules = digitRules(segment, config.hour12);
  const combined = buffer + key;
  if (buffer && rules.accepts(Number(combined))) {
    return {
      value: withTypedNumber(base, segment, Number(combined), config.hour12),
      buffer: "",
      done: true,
    };
  }
  if (buffer) return typeDigit(base, "", segment, key, config);
  const single = Number(key);
  const finished = single > rules.maxFirstDigit;
  if (!rules.accepts(single)) return { value: base, buffer: key, done: false };
  return {
    value: withTypedNumber(base, segment, single, config.hour12),
    buffer: finished ? "" : key,
    done: finished,
  };
}

export interface TimeLabels {
  hour: string;
  minute: string;
  period: string;
  /** Accessible name of the whole time group. */
  time: string;
  /** Shown for a segment with no value yet. */
  empty: string;
}

const ENGLISH_TIME_LABELS: TimeLabels = {
  hour: "Hour",
  minute: "Minute",
  period: "AM/PM",
  time: "Time",
  empty: "Empty",
};

const INDONESIAN_TIME_LABELS: TimeLabels = {
  hour: "Jam",
  minute: "Menit",
  period: "AM/PM",
  time: "Waktu",
  empty: "Kosong",
};

function languageOf(locale: string): string {
  try {
    return new Intl.Locale(locale).language;
  } catch {
    return "en";
  }
}

/** Segment names in the locale's language: Indonesian for `id`, English for everything else. */
export function timeLabels(locale: string): TimeLabels {
  return languageOf(locale) === "id" ? INDONESIAN_TIME_LABELS : ENGLISH_TIME_LABELS;
}

/** What the locale calls AM and PM ("AM"/"PM" in both en-US and id-ID). */
export function periodLabels(locale: string): Record<DayPeriod, string> {
  const formatter = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    hour12: true,
    timeZone: "UTC",
  });
  const label = (hour: number): string =>
    formatter
      .formatToParts(new Date(Date.UTC(2024, 0, 1, hour)))
      .find((part) => part.type === "dayPeriod")?.value ?? (hour < HOURS_ON_CLOCK ? "AM" : "PM");
  return { am: label(1), pm: label(HOURS_ON_CLOCK + 1) };
}
