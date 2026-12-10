import { afterEach, describe, expect, it, vi } from "vitest";
import {
  addDays,
  addMonths,
  addYears,
  clampDate,
  compareDates,
  createCalendar,
  dateFieldOrder,
  datePlaceholder,
  dayOfWeek,
  daysInMonth,
  endOfMonth,
  endOfWeek,
  formatPlainDate,
  fromEpochDay,
  isDateUnavailable,
  isLeapYear,
  isSameDay,
  isValidDate,
  monthGrid,
  monthLabel,
  parseISODate,
  parsePlainDate,
  runtimeTimeZone,
  startOfMonth,
  startOfWeek,
  timeZoneOffsetLabel,
  toEpochDay,
  toInstant,
  toISODate,
  todayIn,
  weekdayNames,
  zonedDateTime,
  type CalendarInstance,
  type CalendarOptions,
  type PlainDate,
} from "./calendar";

const d = (year: number, month: number, day: number): PlainDate => ({ year, month, day });
const iso = (date: PlainDate) => toISODate(date);

describe("date math (no Date in local time)", () => {
  it("counts days from 1970-01-01 and back, across centuries and before 1970", () => {
    expect(toEpochDay(d(1970, 1, 1))).toBe(0);
    expect(toEpochDay(d(2000, 3, 1))).toBe(11017);
    expect(toEpochDay(d(1969, 12, 31))).toBe(-1);
    for (const day of [-719468, -1, 0, 59, 365, 11016, 20000, 47482, 2932896]) {
      expect(toEpochDay(fromEpochDay(day))).toBe(day);
    }
    // Agrees with UTC milliseconds (not local time) over four years.
    for (let day = 19000; day < 19000 + 1461; day += 7) {
      const date = fromEpochDay(day);
      expect(Date.UTC(date.year, date.month - 1, date.day) / 86_400_000).toBe(day);
    }
  });

  it("knows leap years and month lengths", () => {
    expect([1900, 2000, 2024, 2025].map(isLeapYear)).toEqual([false, true, true, false]);
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2100, 2)).toBe(28);
    expect(daysInMonth(2025, 4)).toBe(30);
    expect(isValidDate(d(2025, 2, 29))).toBe(false);
    expect(isValidDate(d(2024, 2, 29))).toBe(true);
    expect(isValidDate(d(2025, 13, 1))).toBe(false);
    expect(isValidDate(d(2025, 1, 1.5))).toBe(false);
  });

  it("adds days, months (clamped) and years", () => {
    expect(iso(addDays(d(2024, 12, 31), 1))).toBe("2025-01-01");
    expect(iso(addDays(d(2024, 3, 1), -1))).toBe("2024-02-29");
    expect(iso(addMonths(d(2025, 1, 31), 1))).toBe("2025-02-28");
    expect(iso(addMonths(d(2025, 1, 15), -1))).toBe("2024-12-15");
    expect(iso(addMonths(d(2025, 3, 31), -13))).toBe("2024-02-29");
    expect(iso(addYears(d(2024, 2, 29), 1))).toBe("2025-02-28");
  });

  it("compares, and finds the week (Monday to Sunday) and the month", () => {
    expect(compareDates(d(2025, 1, 1), d(2024, 12, 31))).toBe(1);
    expect(isSameDay(d(2025, 1, 1), d(2025, 1, 1))).toBe(true);
    expect(isSameDay(d(2025, 1, 1), null)).toBe(false);
    expect(dayOfWeek(d(2025, 1, 13))).toBe(0); // a Monday
    expect(dayOfWeek(d(2025, 1, 19))).toBe(6); // a Sunday
    expect(dayOfWeek(d(1969, 12, 29))).toBe(0);
    expect(iso(startOfWeek(d(2025, 1, 15)))).toBe("2025-01-13");
    expect(iso(endOfWeek(d(2025, 1, 15)))).toBe("2025-01-19");
    expect(iso(startOfMonth(d(2025, 2, 15)))).toBe("2025-02-01");
    expect(iso(endOfMonth(d(2024, 2, 15)))).toBe("2024-02-29");
  });

  it("lays a month out in weeks that start on Monday", () => {
    const january = monthGrid(2025, 1);
    expect(january).toHaveLength(5);
    expect(iso(january[0][0])).toBe("2024-12-30");
    expect(iso(january[4][6])).toBe("2025-02-02");
    expect(january.every((week) => week.length === 7 && dayOfWeek(week[0]) === 0)).toBe(true);
    // February 2021 starts on a Monday and fits in four weeks; June 2025 needs six.
    expect(monthGrid(2021, 2)).toHaveLength(4);
    expect(monthGrid(2025, 6)).toHaveLength(6);
  });

  it("writes and reads ISO dates", () => {
    expect(toISODate(d(987, 6, 5))).toBe("0987-06-05");
    expect(toISODate(d(-44, 3, 15))).toBe("-0044-03-15");
    expect(parseISODate("2025-01-31")).toEqual(d(2025, 1, 31));
    expect(parseISODate("2025-02-30")).toBeNull();
    expect(parseISODate("31/01/2025")).toBeNull();
    expect(parseISODate(null)).toBeNull();
  });

  it("clamps to min / max and tells what is unavailable", () => {
    const constraints = {
      min: d(2025, 1, 10),
      max: d(2025, 1, 20),
      isDateDisabled: (date: PlainDate) => dayOfWeek(date) >= 5,
    };
    expect(iso(clampDate(d(2025, 1, 1), constraints))).toBe("2025-01-10");
    expect(iso(clampDate(d(2025, 2, 1), constraints))).toBe("2025-01-20");
    expect(iso(clampDate(d(2025, 1, 15)))).toBe("2025-01-15");
    expect(isDateUnavailable(d(2025, 1, 9), constraints)).toBe(true);
    expect(isDateUnavailable(d(2025, 1, 21), constraints)).toBe(true);
    expect(isDateUnavailable(d(2025, 1, 18), constraints)).toBe(true); // a Saturday
    expect(isDateUnavailable(d(2025, 1, 17), constraints)).toBe(false);
    expect(isDateUnavailable(d(2025, 1, 17))).toBe(false);
  });
});

describe("locale", () => {
  it("names weekdays from Monday and months, whatever the runtime's time zone", () => {
    expect(weekdayNames("en-US")).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    expect(weekdayNames("de-DE", "long")[0]).toBe("Montag");
    expect(monthLabel(2025, 1, "en-US")).toBe("January 2025");
    expect(monthLabel(2025, 8, "id-ID")).toBe("Agustus 2025");
    expect(formatPlainDate(d(2025, 1, 31), "en-US")).toBe("1/31/2025");
    expect(formatPlainDate(d(2025, 1, 31), "de-DE")).toBe("31.1.2025");
    expect(formatPlainDate(d(2025, 1, 1), "en-US", { dateStyle: "full" })).toBe(
      "Wednesday, January 1, 2025",
    );
  });

  it("knows each locale's field order and placeholder", () => {
    expect(dateFieldOrder("en-US")).toEqual(["month", "day", "year"]);
    expect(dateFieldOrder("id-ID")).toEqual(["day", "month", "year"]);
    expect(dateFieldOrder("ja-JP")).toEqual(["year", "month", "day"]);
    expect(datePlaceholder("en-US")).toBe("mm/dd/yyyy");
    expect(datePlaceholder("de-DE")).toBe("dd.mm.yyyy");
    expect(datePlaceholder("id-ID")).toBe("dd/mm/yyyy");
  });

  it("reads typed dates in the locale's order, any separator, or ISO", () => {
    expect(parsePlainDate("1/31/2025", "en-US")).toEqual(d(2025, 1, 31));
    expect(parsePlainDate("31/1/2025", "id-ID")).toEqual(d(2025, 1, 31));
    expect(parsePlainDate("31.01.2025", "de-DE")).toEqual(d(2025, 1, 31));
    expect(parsePlainDate("2025/1/31", "ja-JP")).toEqual(d(2025, 1, 31));
    expect(parsePlainDate("1-31-25", "en-US")).toEqual(d(2025, 1, 31));
    expect(parsePlainDate("2025-01-31", "de-DE")).toEqual(d(2025, 1, 31));
    expect(parsePlainDate("31/1/2025", "en-US")).toBeNull();
    expect(parsePlainDate("2/30/2025", "en-US")).toBeNull();
    expect(parsePlainDate("tomorrow", "en-US")).toBeNull();
    expect(parsePlainDate("1/2", "en-US")).toBeNull();
  });
});

describe("time zones", () => {
  // 2025-01-15 23:30 UTC.
  const instant = Date.UTC(2025, 0, 15, 23, 30);

  it("tells the date and time an instant shows in a zone", () => {
    expect(zonedDateTime(instant, "UTC")).toEqual({
      date: d(2025, 1, 15),
      time: { hour: 23, minute: 30 },
    });
    expect(zonedDateTime(instant, "Pacific/Kiritimati").date).toEqual(d(2025, 1, 16));
    expect(zonedDateTime(instant, "Asia/Kathmandu").time).toEqual({ hour: 5, minute: 15 });
    expect(zonedDateTime(instant, "America/Los_Angeles").time).toEqual({ hour: 15, minute: 30 });
    expect(todayIn("Pacific/Pago_Pago", instant)).toEqual(d(2025, 1, 15));
    expect(todayIn("Pacific/Kiritimati", instant)).toEqual(d(2025, 1, 16));
    expect(typeof runtimeTimeZone()).toBe("string");
    expect(isValidDate(todayIn())).toBe(true);
  });

  it("finds the instant of a wall-clock time in a zone, across daylight saving", () => {
    expect(toInstant(d(2025, 1, 16), { hour: 5, minute: 15 }, "Asia/Kathmandu")).toBe(instant);
    expect(toInstant(d(2025, 1, 16), { hour: 13, minute: 30 }, "Pacific/Kiritimati")).toBe(instant);
    expect(toInstant(d(2025, 7, 1), { hour: 12, minute: 0 }, "America/New_York")).toBe(
      Date.UTC(2025, 6, 1, 16, 0),
    );
    // 02:30 does not exist on 2025-03-09 in New York: the clock goes from 01:59 to 03:00.
    expect(toInstant(d(2025, 3, 9), { hour: 2, minute: 30 }, "America/New_York")).toBe(
      Date.UTC(2025, 2, 9, 7, 30),
    );
    // 01:30 happens twice on 2025-11-02: the first (daylight) one.
    expect(toInstant(d(2025, 11, 2), { hour: 1, minute: 30 }, "America/New_York")).toBe(
      Date.UTC(2025, 10, 2, 5, 30),
    );
  });

  it("labels a zone's offset", () => {
    expect(timeZoneOffsetLabel("Asia/Jakarta", instant)).toBe("GMT+7");
    expect(timeZoneOffsetLabel("America/St_Johns", instant)).toBe("GMT-3:30");
    expect(timeZoneOffsetLabel("UTC", instant)).toBe("GMT");
    // ICU 78 (Node 22.23+, 25) writes a zero offset as "GMT+0"; every zone at zero reads "GMT".
    expect(timeZoneOffsetLabel("Europe/London", instant)).toBe("GMT");
    expect(timeZoneOffsetLabel("Europe/Paris")).toMatch(/^GMT\+[12]$/);
  });
});

// ---------------------------------------------------------------------------------------------
// The grid
// ---------------------------------------------------------------------------------------------

const created: CalendarInstance[] = [];

/** A grid of January 2025 re-rendered by `show`, like a framework would. */
function mount(options: Partial<CalendarOptions> = {}) {
  const element = document.createElement("table");
  document.body.append(element);
  const show = (year: number, month: number) => {
    element.innerHTML = monthGrid(year, month)
      .map(
        (week) =>
          `<tr>${week
            .map((date) =>
              date.month === month
                ? `<td data-date="${toISODate(date)}">${date.day}</td>`
                : "<td></td>",
            )
            .join("")}</tr>`,
      )
      .join("");
  };
  show(2025, 1);
  const onSelect = vi.fn();
  const onFocusChange = vi.fn((date: PlainDate) => {
    show(date.year, date.month);
  });
  const instance = createCalendar({
    element,
    focusedDate: d(2025, 1, 15),
    onSelect,
    onFocusChange,
    ...options,
  });
  created.push(instance);
  const cell = (value: string) => element.querySelector<HTMLElement>(`[data-date="${value}"]`)!;
  return { element, instance, onSelect, onFocusChange, cell };
}

function press(key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  (document.activeElement ?? document.body).dispatchEvent(event);
  // The caller re-renders the month; then the primitive moves focus.
  created[created.length - 1].update();
  return event;
}

const focused = () => document.activeElement?.getAttribute("data-date");

afterEach(() => {
  for (const instance of created.splice(0)) instance.destroy();
  document.body.innerHTML = "";
});

describe("createCalendar: keyboard", () => {
  it("makes the focused date the one tab stop", () => {
    const { element, cell } = mount();
    expect(cell("2025-01-15").getAttribute("tabindex")).toBe("0");
    expect(element.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  });

  it("arrows move by a day and a week, Home / End to the week's edges", () => {
    const { instance, onFocusChange } = mount();
    instance.focus();
    expect(focused()).toBe("2025-01-15");
    const steps: Array<[string, string]> = [
      ["ArrowRight", "2025-01-16"],
      ["ArrowDown", "2025-01-23"],
      ["ArrowLeft", "2025-01-22"],
      ["ArrowUp", "2025-01-15"],
      ["Home", "2025-01-13"],
      ["End", "2025-01-19"],
    ];
    for (const [key, expected] of steps) {
      expect(press(key).defaultPrevented).toBe(true);
      expect(focused()).toBe(expected);
    }
    expect(onFocusChange).toHaveBeenLastCalledWith(d(2025, 1, 19));
    expect(press("a").defaultPrevented).toBe(false);
  });

  it("PageUp / PageDown move by a month (Shift: a year), into months the caller shows", () => {
    const { instance } = mount({ focusedDate: d(2025, 1, 31) });
    instance.focus();
    press("PageDown");
    expect(focused()).toBe("2025-02-28");
    press("PageUp");
    expect(focused()).toBe("2025-01-28");
    press("PageUp", { shiftKey: true });
    expect(focused()).toBe("2024-01-28");
    press("PageDown", { shiftKey: true });
    expect(focused()).toBe("2025-01-28");
    press("ArrowUp");
    press("ArrowUp");
    press("ArrowUp");
    press("ArrowUp");
    expect(focused()).toBe("2024-12-31");
    expect(instance.getFocusedDate()).toEqual(d(2024, 12, 31));
  });

  it("stops at min and max", () => {
    const { instance } = mount({ min: d(2025, 1, 10), max: d(2025, 1, 20) });
    instance.focus();
    press("ArrowDown");
    expect(focused()).toBe("2025-01-20");
    press("PageUp");
    expect(focused()).toBe("2025-01-10");
  });

  it("Enter and Space select; an unavailable date is focusable but not selectable", () => {
    const { instance, onSelect } = mount({
      isDateDisabled: (date) => date.day === 16,
    });
    instance.focus();
    press("Enter");
    expect(onSelect).toHaveBeenLastCalledWith(d(2025, 1, 15));
    press("ArrowRight");
    expect(focused()).toBe("2025-01-16");
    press(" ");
    expect(onSelect).toHaveBeenCalledTimes(1);
    instance.setConstraints({});
    press(" ");
    expect(onSelect).toHaveBeenLastCalledWith(d(2025, 1, 16));
  });

  it("a click selects a date and makes it the tab stop; clicks elsewhere do nothing", () => {
    const { element, cell, onSelect } = mount();
    cell("2025-01-20").click();
    expect(onSelect).toHaveBeenCalledWith(d(2025, 1, 20));
    expect(cell("2025-01-20").getAttribute("tabindex")).toBe("0");
    (element.querySelector("td:not([data-date])") as HTMLElement).click();
    element.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("setFocusedDate moves the tab stop on the next update, without calling back", () => {
    const { instance, cell, onFocusChange } = mount();
    instance.setFocusedDate(d(2025, 1, 2));
    instance.update();
    expect(cell("2025-01-02").getAttribute("tabindex")).toBe("0");
    expect(cell("2025-01-15").getAttribute("tabindex")).toBe("-1");
    expect(onFocusChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(document.body);
  });
});
