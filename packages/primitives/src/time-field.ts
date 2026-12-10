/**
 * Headless 24-hour time field: an hour and a minute segment, each a spinbutton.
 *
 * Follows the WAI-ARIA Authoring Practices spinbutton pattern for each segment:
 * https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/
 *
 *   - The segments are the `[data-segment="hour"]` and `[data-segment="minute"]` descendants of
 *     the element. Each gets `role="spinbutton"`, a tab stop, `aria-valuemin` / `aria-valuemax`
 *     (0-23, 0-59), `aria-valuenow` and `aria-valuetext` ("09", or "Empty").
 *   - ArrowUp / ArrowDown add or remove one hour, or `minuteStep` minutes, wrapping around;
 *     PageUp / PageDown move by 10 (hours: by 6); Home / End go to 0 and 23 / 59; Backspace and
 *     Delete clear the segment. ArrowLeft / ArrowRight move between the segments.
 *   - Typing digits sets the segment: "9" is 09 and moves on (no hour starts with 3-9), "1" then
 *     "4" is 14 and moves on to the minutes; a pause of a second starts the number over.
 *   - `min` and `max` bound the time (default 00:00 and 23:59). The hours run from `min`'s to
 *     `max`'s; in the last hour the minutes stop at `max`'s, in the first they start at `min`'s.
 *     Moving the hour pulls the minute into range. When only one minute is possible (the hour
 *     of a `max` of 12:00) the minute is set to it and locked: `aria-readonly`, keys ignored.
 *
 * The caller renders the segments' text from the values `onChange` reports (the primitive never
 * writes it); `setValue` syncs them without calling back.
 */

export interface TimeSegments {
  hour: number | null;
  minute: number | null;
}

/** A time of day, 24-hour. */
export interface TimeOfDay {
  hour: number;
  minute: number;
}

export interface TimeFieldOptions {
  /** The element around the segments. */
  element: HTMLElement;
  value?: TimeSegments;
  /** The earliest time. Default 00:00. */
  min?: TimeOfDay;
  /** The latest time. Default 23:59. */
  max?: TimeOfDay;
  /** Minutes moved by ArrowUp / ArrowDown in the minute segment. Default `1`. */
  minuteStep?: number;
  disabled?: boolean;
  readOnly?: boolean;
  /** Called with both segments whenever one changes. */
  onChange?: (value: TimeSegments) => void;
}

export interface TimeFieldInstance {
  readonly element: HTMLElement;
  getValue: () => TimeSegments;
  setValue: (value: TimeSegments) => void;
  setOptions: (
    options: Partial<
      Pick<TimeFieldOptions, "minuteStep" | "disabled" | "readOnly" | "min" | "max">
    >,
  ) => void;
  destroy: () => void;
}

type Segment = "hour" | "minute";

const PAGE: Record<Segment, number> = { hour: 6, minute: 10 };
const DAY_START: TimeOfDay = { hour: 0, minute: 0 };
const DAY_END: TimeOfDay = { hour: 23, minute: 59 };

/** What each segment may be, given the hour (`null`: the hour is not set yet). */
export function timeRanges(
  hour: number | null,
  min: TimeOfDay = DAY_START,
  max: TimeOfDay = DAY_END,
): Record<Segment, { min: number; max: number }> {
  return {
    hour: { min: min.hour, max: max.hour },
    minute: {
      min: hour === min.hour ? min.minute : 0,
      max: hour === max.hour ? max.minute : 59,
    },
  };
}

/** Whether `time` is within [min, max]. */
export function isTimeInRange(
  time: TimeOfDay,
  min: TimeOfDay = DAY_START,
  max: TimeOfDay = DAY_END,
): boolean {
  const minutes = time.hour * 60 + time.minute;
  return minutes >= min.hour * 60 + min.minute && minutes <= max.hour * 60 + max.minute;
}

const clamp = (value: number, range: { min: number; max: number }) =>
  Math.min(range.max, Math.max(range.min, value));

/**
 * `value` with the minute pulled into the range of its hour: 12:59 with a max of 12:00 is 12:00,
 * and an hour whose only minute is 00 gets it even when the minute was empty.
 */
export function settleTime(
  value: TimeSegments,
  min: TimeOfDay = DAY_START,
  max: TimeOfDay = DAY_END,
): TimeSegments {
  if (value.hour === null) return value;
  const range = timeRanges(value.hour, min, max).minute;
  if (range.min === range.max) return { ...value, minute: range.min };
  return value.minute === null ? value : { ...value, minute: clamp(value.minute, range) };
}
const TYPE_TIMEOUT = 1000;

export const pad2 = (value: number | null): string =>
  value === null ? "--" : String(value).padStart(2, "0");

export function createTimeField(options: TimeFieldOptions): TimeFieldInstance {
  const { element, onChange } = options;
  let value: TimeSegments = options.value ?? { hour: null, minute: null };
  let minuteStep = options.minuteStep ?? 1;
  let disabled = options.disabled ?? false;
  let readOnly = options.readOnly ?? false;
  let min = options.min ?? DAY_START;
  let max = options.max ?? DAY_END;
  /** Digits typed into a segment, waiting for the next one. */
  let typed = "";
  let typedIn: Segment | null = null;
  let typedTimer: ReturnType<typeof setTimeout> | null = null;

  const segments = () =>
    Array.from(element.querySelectorAll<HTMLElement>("[data-segment]")).filter(
      (segment) => segment.dataset.segment === "hour" || segment.dataset.segment === "minute",
    );
  const nameOf = (segment: HTMLElement) => segment.dataset.segment as Segment;

  const ranges = () => timeRanges(value.hour, min, max);
  /** The minute has one possible value (the hour of a max of 12:00). */
  const minuteLocked = () => {
    const { minute } = ranges();
    return value.hour !== null && minute.min === minute.max;
  };

  function render(): void {
    const range = ranges();
    for (const segment of segments()) {
      const name = nameOf(segment);
      const current = value[name];
      segment.setAttribute("role", "spinbutton");
      segment.setAttribute("tabindex", disabled ? "-1" : "0");
      segment.setAttribute("aria-valuemin", String(range[name].min));
      segment.setAttribute("aria-valuemax", String(range[name].max));
      segment.setAttribute("aria-valuetext", current === null ? "Empty" : pad2(current));
      if (current === null) segment.removeAttribute("aria-valuenow");
      else segment.setAttribute("aria-valuenow", String(current));
      if (disabled) segment.setAttribute("aria-disabled", "true");
      else segment.removeAttribute("aria-disabled");
      if (readOnly || (name === "minute" && minuteLocked())) {
        segment.setAttribute("aria-readonly", "true");
      } else segment.removeAttribute("aria-readonly");
    }
  }

  function set(name: Segment, next: number | null): void {
    const settled = settleTime({ ...value, [name]: next }, min, max);
    if (settled.hour === value.hour && settled.minute === value.minute) return;
    value = settled;
    render();
    onChange?.(value);
  }

  function resetTyping(): void {
    typed = "";
    typedIn = null;
    if (typedTimer !== null) clearTimeout(typedTimer);
    typedTimer = null;
  }

  function focusSegment(from: HTMLElement, delta: number): void {
    const list = segments();
    list[list.indexOf(from) + delta]?.focus();
  }

  function type(segment: HTMLElement, digit: string): void {
    const name = nameOf(segment);
    if (typedIn !== name) resetTyping();
    typed += digit;
    typedIn = name;
    const number = Number(typed);
    const range = ranges()[name];
    const firstDigitMax = Math.floor(range.max / 10);
    if (typed.length === 1) {
      set(name, clamp(number, range));
      // "3" can only be 03 (hours) and "6" only 06 (minutes): done.
      if (number > firstDigitMax) {
        resetTyping();
        focusSegment(segment, 1);
        return;
      }
      if (typedTimer !== null) clearTimeout(typedTimer);
      typedTimer = setTimeout(resetTyping, TYPE_TIMEOUT);
      return;
    }
    resetTyping();
    if (number <= range.max) {
      set(name, clamp(number, range));
      focusSegment(segment, 1);
    } else {
      // "29" is not an hour: start over with the last digit.
      type(segment, digit);
    }
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const segment = (event.target as HTMLElement).closest<HTMLElement>("[data-segment]");
    if (!segment || !segments().includes(segment)) return;
    const name = nameOf(segment);
    const range = ranges()[name];
    // A value outside the range (given from outside) steps from the nearest end.
    const current = value[name] === null ? null : clamp(value[name] as number, range);
    const size = range.max - range.min + 1;
    const wrap = (next: number) => range.min + ((((next - range.min) % size) + size) % size);
    const step = name === "minute" ? minuteStep : 1;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      resetTyping();
      focusSegment(segment, event.key === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (disabled || readOnly) return;
    if (name === "minute" && minuteLocked()) {
      // The only possible minute: nothing to change (the keys still belong to the field).
      if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End|Backspace|Delete|\d)$/.test(event.key)) {
        event.preventDefault();
      }
      return;
    }
    let next: number | null;
    switch (event.key) {
      case "ArrowUp":
        next = current === null ? range.min : wrap(current + step);
        break;
      case "ArrowDown":
        next = current === null ? range.max - (range.max % step) : wrap(current - step);
        break;
      case "PageUp":
        next = current === null ? range.min : wrap(current + PAGE[name]);
        break;
      case "PageDown":
        next = current === null ? range.max : wrap(current - PAGE[name]);
        break;
      case "Home":
        next = range.min;
        break;
      case "End":
        next = range.max;
        break;
      case "Backspace":
      case "Delete":
        next = null;
        break;
      default:
        if (/^\d$/.test(event.key)) {
          event.preventDefault();
          type(segment, event.key);
        }
        return;
    }
    event.preventDefault();
    resetTyping();
    set(name, next);
  }

  element.addEventListener("keydown", handleKeyDown);
  render();

  return {
    element,
    getValue: () => value,
    setValue: (next) => {
      value = { hour: next.hour, minute: next.minute };
      render();
    },
    setOptions: (next) => {
      minuteStep = next.minuteStep ?? minuteStep;
      disabled = next.disabled ?? disabled;
      readOnly = next.readOnly ?? readOnly;
      min = next.min ?? min;
      max = next.max ?? max;
      render();
    },
    destroy: () => {
      resetTyping();
      element.removeEventListener("keydown", handleKeyDown);
    },
  };
}

/** `"09:30"` -> `{ hour: 9, minute: 30 }`, or `null`. */
export function parseTime(
  text: string | null | undefined,
): { hour: number; minute: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text?.trim() ?? "");
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour <= 23 && minute <= 59 ? { hour, minute } : null;
}

/** `{ hour: 9, minute: 30 }` -> `"09:30"`. */
export function formatTime(time: { hour: number; minute: number }): string {
  return `${pad2(time.hour)}:${pad2(time.minute)}`;
}
