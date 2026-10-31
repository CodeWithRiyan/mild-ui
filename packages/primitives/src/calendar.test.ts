import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  addYears,
  buildMonthGrid,
  calendarLabels,
  clampDay,
  compareDays,
  dayLabel,
  dayNumber,
  daysInMonth,
  endOfWeek,
  formatIsoDay,
  fromCalendarDay,
  isDayDisabled,
  isSameDay,
  monthLabel,
  nextFocusDay,
  parseIsoDay,
  startOfWeek,
  toCalendarDay,
  weekdayNames,
  weekdayOf,
  type CalendarDay,
} from "./calendar";

const day = (year: number, month: number, date: number): CalendarDay => ({
  year,
  month,
  day: date,
});

describe("calendar day arithmetic", () => {
  it("counts the days of a month, leap years included", () => {
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2023, 2)).toBe(28);
    expect(daysInMonth(2024, 12)).toBe(31);
    expect(daysInMonth(2024, 4)).toBe(30);
  });

  it("adds days across month and year boundaries", () => {
    expect(addDays(day(2024, 1, 31), 1)).toEqual(day(2024, 2, 1));
    expect(addDays(day(2024, 12, 31), 1)).toEqual(day(2025, 1, 1));
    expect(addDays(day(2024, 3, 1), -1)).toEqual(day(2024, 2, 29));
    expect(addDays(day(2024, 3, 9), 7)).toEqual(day(2024, 3, 16));
  });

  it("adds months and keeps the day inside the shorter month", () => {
    expect(addMonths(day(2024, 1, 31), 1)).toEqual(day(2024, 2, 29));
    expect(addMonths(day(2024, 12, 15), 1)).toEqual(day(2025, 1, 15));
    expect(addMonths(day(2024, 1, 15), -2)).toEqual(day(2023, 11, 15));
  });

  it("adds years and keeps 29 February valid", () => {
    expect(addYears(day(2024, 2, 29), 1)).toEqual(day(2025, 2, 28));
    expect(addYears(day(2024, 6, 1), -1)).toEqual(day(2023, 6, 1));
  });

  it("compares days", () => {
    expect(compareDays(day(2024, 3, 9), day(2024, 3, 10))).toBeLessThan(0);
    expect(compareDays(day(2025, 1, 1), day(2024, 12, 31))).toBeGreaterThan(0);
    expect(compareDays(day(2024, 3, 9), day(2024, 3, 9))).toBe(0);
    expect(isSameDay(day(2024, 3, 9), day(2024, 3, 9))).toBe(true);
    expect(isSameDay(day(2024, 3, 9), null)).toBe(false);
  });

  it("knows the weekday (0 = Sunday)", () => {
    expect(weekdayOf(day(2024, 3, 9))).toBe(6);
    expect(weekdayOf(day(2024, 3, 10))).toBe(0);
  });

  it("finds the start and end of the week for either first day", () => {
    expect(startOfWeek(day(2024, 3, 9), 0)).toEqual(day(2024, 3, 3));
    expect(startOfWeek(day(2024, 3, 9), 1)).toEqual(day(2024, 3, 4));
    expect(startOfWeek(day(2024, 3, 10), 1)).toEqual(day(2024, 3, 4));
    expect(endOfWeek(day(2024, 3, 9), 0)).toEqual(day(2024, 3, 9));
    expect(endOfWeek(day(2024, 3, 9), 1)).toEqual(day(2024, 3, 10));
  });

  it("clamps a day into min and max", () => {
    const min = day(2024, 3, 5);
    const max = day(2024, 3, 20);
    expect(clampDay(day(2024, 3, 1), min, max)).toEqual(min);
    expect(clampDay(day(2024, 4, 1), min, max)).toEqual(max);
    expect(clampDay(day(2024, 3, 10), min, max)).toEqual(day(2024, 3, 10));
    expect(clampDay(day(2024, 3, 10), null, undefined)).toEqual(day(2024, 3, 10));
  });

  it("disables days outside min/max or rejected by the callback", () => {
    const bounds = {
      min: day(2024, 3, 5),
      max: day(2024, 3, 20),
      isDisabled: (candidate: CalendarDay) => candidate.day === 10,
    };
    expect(isDayDisabled(day(2024, 3, 4), bounds)).toBe(true);
    expect(isDayDisabled(day(2024, 3, 21), bounds)).toBe(true);
    expect(isDayDisabled(day(2024, 3, 10), bounds)).toBe(true);
    expect(isDayDisabled(day(2024, 3, 11), bounds)).toBe(false);
    expect(isDayDisabled(day(2024, 3, 5), {})).toBe(false);
  });
});

describe("calendar day conversion", () => {
  it("reads and builds local dates without a day shift", () => {
    const local = new Date(2024, 2, 9, 23, 59, 59);
    expect(toCalendarDay(local)).toEqual(day(2024, 3, 9));
    const rebuilt = fromCalendarDay(day(2024, 3, 9));
    expect([rebuilt.getFullYear(), rebuilt.getMonth(), rebuilt.getDate()]).toEqual([2024, 2, 9]);
    expect(rebuilt.getHours()).toBe(0);
  });

  it("round-trips ISO dates as plain text", () => {
    expect(formatIsoDay(day(2024, 3, 9))).toBe("2024-03-09");
    expect(parseIsoDay("2024-03-09")).toEqual(day(2024, 3, 9));
  });

  it("rejects malformed and impossible ISO dates", () => {
    expect(parseIsoDay("2024-3-9")).toBeNull();
    expect(parseIsoDay("2024-02-30")).toBeNull();
    expect(parseIsoDay("2024-13-01")).toBeNull();
    expect(parseIsoDay("nope")).toBeNull();
    expect(parseIsoDay("")).toBeNull();
  });
});

describe("month grid", () => {
  it("is six weeks of seven days and starts on the locale's first day", () => {
    const sunday = buildMonthGrid(2024, 3, 0);
    expect(sunday).toHaveLength(6);
    expect(sunday.every((week) => week.length === 7)).toBe(true);
    expect(sunday[0][0]).toEqual(day(2024, 2, 25));
    expect(sunday[5][6]).toEqual(day(2024, 4, 6));
    const monday = buildMonthGrid(2024, 3, 1);
    expect(monday[0][0]).toEqual(day(2024, 2, 26));
    expect(monday[0][4]).toEqual(day(2024, 3, 1));
  });

  it("starts on the 1st when the month begins on the first day of the week", () => {
    expect(buildMonthGrid(2024, 4, 1)[0][0]).toEqual(day(2024, 4, 1));
  });
});

describe("keyboard focus movement", () => {
  const ctx = { firstDay: 1 as const, dir: "ltr" as const };
  const from = day(2024, 3, 13);

  it.each([
    ["ArrowRight", day(2024, 3, 14)],
    ["ArrowLeft", day(2024, 3, 12)],
    ["ArrowDown", day(2024, 3, 20)],
    ["ArrowUp", day(2024, 3, 6)],
    ["PageDown", day(2024, 4, 13)],
    ["PageUp", day(2024, 2, 13)],
    ["Home", day(2024, 3, 11)],
    ["End", day(2024, 3, 17)],
  ])("%s moves focus", (key, expected) => {
    expect(nextFocusDay(from, key, false, ctx)).toEqual(expected);
  });

  it("moves by year with Shift+PageUp/PageDown", () => {
    expect(nextFocusDay(from, "PageDown", true, ctx)).toEqual(day(2025, 3, 13));
    expect(nextFocusDay(from, "PageUp", true, ctx)).toEqual(day(2023, 3, 13));
  });

  it("flips the horizontal arrows in a right-to-left calendar", () => {
    const rtl = { firstDay: 6 as const, dir: "rtl" as const };
    expect(nextFocusDay(from, "ArrowRight", false, rtl)).toEqual(day(2024, 3, 12));
    expect(nextFocusDay(from, "ArrowLeft", false, rtl)).toEqual(day(2024, 3, 14));
  });

  it("returns null for keys the grid does not handle", () => {
    expect(nextFocusDay(from, "a", false, ctx)).toBeNull();
    expect(nextFocusDay(from, "Enter", false, ctx)).toBeNull();
  });
});

describe("labels", () => {
  it("names the month per locale", () => {
    expect(monthLabel(day(2024, 3, 9), "en-US")).toBe("March 2024");
    expect(monthLabel(day(2024, 3, 9), "id-ID")).toBe("Maret 2024");
  });

  it("names a day in full, without drifting from the calendar date", () => {
    expect(dayLabel(day(2024, 3, 9), "en-US")).toBe("Saturday, March 9, 2024");
    expect(dayLabel(day(2024, 3, 9), "id-ID")).toBe("Sabtu, 9 Maret 2024");
    expect(dayLabel(day(2024, 12, 31), "en-US")).toBe("Tuesday, December 31, 2024");
  });

  it("formats the day number", () => {
    expect(dayNumber(day(2024, 3, 9), "en-US")).toBe("9");
  });

  it("lists weekday names from the first day of the week", () => {
    const monday = weekdayNames("id-ID", 1);
    expect(monday[0]).toEqual({ long: "Senin", short: "Sen" });
    expect(monday[6].long).toBe("Minggu");
    const sunday = weekdayNames("en-US", 0);
    expect(sunday[0]).toEqual({ long: "Sunday", short: "Sun" });
    expect(sunday[6].long).toBe("Saturday");
  });

  it("ships English and Indonesian control labels, English for other locales", () => {
    expect(calendarLabels("en-US").previousMonth).toBe("Previous month");
    expect(calendarLabels("id-ID").previousMonth).toBe("Bulan sebelumnya");
    expect(calendarLabels("id").nextMonth).toBe("Bulan berikutnya");
    expect(calendarLabels("fr-FR").nextMonth).toBe("Next month");
    expect(calendarLabels("en-US").done).toBe("Done");
    expect(calendarLabels("id-ID").done).toBe("Selesai");
    expect(calendarLabels("en-US")).toMatchObject({
      placeholder: "Select a date",
      rangePlaceholder: "Select a date range",
      dateTimePlaceholder: "Select date and time",
    });
    expect(calendarLabels("id-ID")).toMatchObject({
      placeholder: "Pilih tanggal",
      rangePlaceholder: "Pilih rentang tanggal",
      dateTimePlaceholder: "Pilih tanggal dan waktu",
    });
    expect(calendarLabels("not a locale").nextMonth).toBe("Next month");
  });
});
