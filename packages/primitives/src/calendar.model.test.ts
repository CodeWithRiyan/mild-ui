import { describe, expect, it, vi } from "vitest";
import { createCalendar, type CalendarDay, type CalendarOptions } from "./calendar";

const day = (year: number, month: number, date: number): CalendarDay => ({
  year,
  month,
  day: date,
});

const TODAY = day(2024, 3, 13);

function make(options: Partial<CalendarOptions> = {}) {
  return createCalendar({ firstDay: 1, today: TODAY, locale: "en-US", ...options });
}

describe("createCalendar: initial state", () => {
  it("shows and focuses today's month by default", () => {
    const state = make().getState();
    expect(state.month).toEqual({ year: 2024, month: 3 });
    expect(state.focused).toEqual(TODAY);
    expect(state.selection).toEqual({ start: null, end: null });
  });

  it("opens on the selected day", () => {
    const state = make({ selection: { start: day(2025, 7, 4), end: null } }).getState();
    expect(state.month).toEqual({ year: 2025, month: 7 });
    expect(state.focused).toEqual(day(2025, 7, 4));
  });

  it("opens on the requested focus day, clamped into min/max", () => {
    const state = make({ focus: day(2030, 1, 1), max: day(2024, 6, 30) }).getState();
    expect(state.focused).toEqual(day(2024, 6, 30));
    expect(state.month).toEqual({ year: 2024, month: 6 });
  });

  it("builds a Monday-first grid", () => {
    const grid = make().getGrid();
    expect(grid).toHaveLength(6);
    expect(grid[0][0]).toEqual(day(2024, 2, 26));
  });
});

describe("createCalendar: keyboard", () => {
  it("moves focus and follows it into the next month", () => {
    const calendar = make({ focus: day(2024, 3, 31) });
    expect(calendar.handleKey("ArrowRight", false)).toBe(true);
    expect(calendar.getState().focused).toEqual(day(2024, 4, 1));
    expect(calendar.getState().month).toEqual({ year: 2024, month: 4 });
  });

  it("PageDown/PageUp change the month and Shift changes the year", () => {
    const calendar = make({ focus: day(2024, 1, 31) });
    calendar.handleKey("PageDown", false);
    expect(calendar.getState().focused).toEqual(day(2024, 2, 29));
    calendar.handleKey("PageUp", true);
    expect(calendar.getState().focused).toEqual(day(2023, 2, 28));
  });

  it("Home and End go to the ends of the week", () => {
    const calendar = make({ focus: day(2024, 3, 13) });
    calendar.handleKey("Home", false);
    expect(calendar.getState().focused).toEqual(day(2024, 3, 11));
    calendar.handleKey("End", false);
    expect(calendar.getState().focused).toEqual(day(2024, 3, 17));
  });

  it("never moves focus outside min/max", () => {
    const calendar = make({
      min: day(2024, 3, 10),
      max: day(2024, 3, 20),
      focus: day(2024, 3, 12),
    });
    calendar.handleKey("ArrowUp", false);
    expect(calendar.getState().focused).toEqual(day(2024, 3, 10));
    calendar.handleKey("PageDown", false);
    expect(calendar.getState().focused).toEqual(day(2024, 3, 20));
  });

  it("Enter and Space select the focused day", () => {
    const onSelectionChange = vi.fn();
    const calendar = make({ onSelectionChange });
    expect(calendar.handleKey("Enter", false)).toBe(true);
    expect(onSelectionChange).toHaveBeenCalledWith({ start: TODAY, end: null });
    expect(calendar.handleKey(" ", false)).toBe(true);
  });

  it("ignores other keys", () => {
    expect(make().handleKey("a", false)).toBe(false);
  });

  it("flips the arrows in a right-to-left calendar", () => {
    const calendar = make({ dir: "rtl" });
    calendar.handleKey("ArrowRight", false);
    expect(calendar.getState().focused).toEqual(day(2024, 3, 12));
  });
});

describe("createCalendar: single selection", () => {
  it("selects a day and reports it", () => {
    const onSelectionChange = vi.fn();
    const calendar = make({ onSelectionChange });
    calendar.selectDay(day(2024, 3, 20));
    expect(calendar.getState().selection.start).toEqual(day(2024, 3, 20));
    expect(onSelectionChange).toHaveBeenCalledTimes(1);
  });

  it("ignores disabled days", () => {
    const onSelectionChange = vi.fn();
    const calendar = make({
      min: day(2024, 3, 10),
      isDisabled: (candidate) => candidate.day === 15,
      onSelectionChange,
    });
    calendar.selectDay(day(2024, 3, 9));
    calendar.selectDay(day(2024, 3, 15));
    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(calendar.getState().selection.start).toBeNull();
  });

  it("setSelection does not call back, and moves the view to the new day", () => {
    const onSelectionChange = vi.fn();
    const calendar = make({ onSelectionChange });
    calendar.setSelection({ start: day(2025, 1, 2), end: null });
    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(calendar.getState().month).toEqual({ year: 2025, month: 1 });
  });

  it("setSelection with the same value changes nothing", () => {
    const calendar = make({ selection: { start: TODAY, end: null } });
    const before = calendar.getState();
    calendar.setSelection({ start: { ...TODAY }, end: null });
    expect(calendar.getState()).toBe(before);
  });

  it("describes a day: selected, today, outside, focused, disabled", () => {
    const calendar = make({
      selection: { start: day(2024, 3, 20), end: null },
      max: day(2024, 3, 25),
    });
    expect(calendar.getDayState(day(2024, 3, 20)).selected).toBe(true);
    expect(calendar.getDayState(TODAY).today).toBe(true);
    expect(calendar.getDayState(day(2024, 4, 1)).outside).toBe(true);
    expect(calendar.getDayState(day(2024, 3, 26)).disabled).toBe(true);
    expect(calendar.getDayState(day(2024, 3, 20)).focused).toBe(true);
    expect(calendar.getDayState(day(2024, 3, 14)).selected).toBe(false);
  });
});

describe("createCalendar: range selection", () => {
  it("first pick starts a range, second completes it", () => {
    const onSelectionChange = vi.fn();
    const calendar = make({ mode: "range", onSelectionChange });
    calendar.selectDay(day(2024, 3, 10));
    expect(calendar.getState().selection).toEqual({ start: day(2024, 3, 10), end: null });
    calendar.selectDay(day(2024, 3, 14));
    expect(calendar.getState().selection).toEqual({
      start: day(2024, 3, 10),
      end: day(2024, 3, 14),
    });
    expect(onSelectionChange).toHaveBeenCalledTimes(2);
  });

  it("orders the ends when the second pick is earlier", () => {
    const calendar = make({ mode: "range" });
    calendar.selectDay(day(2024, 3, 14));
    calendar.selectDay(day(2024, 3, 10));
    expect(calendar.getState().selection).toEqual({
      start: day(2024, 3, 10),
      end: day(2024, 3, 14),
    });
  });

  it("a pick after a completed range starts a new one", () => {
    const calendar = make({
      mode: "range",
      selection: { start: day(2024, 3, 10), end: day(2024, 3, 14) },
    });
    calendar.selectDay(day(2024, 3, 20));
    expect(calendar.getState().selection).toEqual({ start: day(2024, 3, 20), end: null });
  });

  it("marks the days of the range and previews it while hovering", () => {
    const calendar = make({
      mode: "range",
      selection: { start: day(2024, 3, 10), end: day(2024, 3, 14) },
    });
    expect(calendar.getDayState(day(2024, 3, 10)).rangeStart).toBe(true);
    expect(calendar.getDayState(day(2024, 3, 14)).rangeEnd).toBe(true);
    expect(calendar.getDayState(day(2024, 3, 12)).inRange).toBe(true);
    expect(calendar.getDayState(day(2024, 3, 15)).inRange).toBe(false);

    const pending = make({ mode: "range", selection: { start: day(2024, 3, 10), end: null } });
    pending.hoverDay(day(2024, 3, 13));
    expect(pending.getDayState(day(2024, 3, 12)).inRange).toBe(true);
    pending.hoverDay(day(2024, 3, 7));
    expect(pending.getDayState(day(2024, 3, 8)).inRange).toBe(true);
    pending.hoverDay(null);
    expect(pending.getDayState(day(2024, 3, 12)).inRange).toBe(false);
  });

  it("hover does nothing in single mode", () => {
    const calendar = make();
    const before = calendar.getState();
    calendar.hoverDay(day(2024, 3, 14));
    expect(calendar.getState()).toBe(before);
  });
});

describe("createCalendar: months, options and subscriptions", () => {
  it("showMonth moves the view and keeps the focused day number", () => {
    const calendar = make({ focus: day(2024, 3, 31) });
    calendar.showMonth(1);
    expect(calendar.getState().month).toEqual({ year: 2024, month: 4 });
    expect(calendar.getState().focused).toEqual(day(2024, 4, 30));
  });

  it("can only page within min/max", () => {
    const calendar = make({ min: day(2024, 3, 1), max: day(2024, 3, 31) });
    expect(calendar.canShowMonth(-1)).toBe(false);
    expect(calendar.canShowMonth(1)).toBe(false);
    calendar.setOptions({ max: day(2024, 6, 1) });
    expect(calendar.canShowMonth(1)).toBe(true);
    expect(calendar.canShowMonth(-1)).toBe(false);
    calendar.showMonth(-1);
    expect(calendar.getState().month).toEqual({ year: 2024, month: 3 });
  });

  it("setOptions re-clamps focus and changes the first day", () => {
    const calendar = make({ focus: day(2024, 3, 13) });
    calendar.setOptions({ firstDay: 0, max: day(2024, 3, 5) });
    expect(calendar.getState().focused).toEqual(day(2024, 3, 5));
    expect(calendar.getGrid()[0][0]).toEqual(day(2024, 2, 25));
  });

  it("notifies subscribers on change and stops after unsubscribe", () => {
    const calendar = make();
    const listener = vi.fn();
    const unsubscribe = calendar.subscribe(listener);
    calendar.focusDay(day(2024, 3, 14));
    expect(listener).toHaveBeenCalledTimes(1);
    calendar.focusDay(day(2024, 3, 14));
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    calendar.focusDay(day(2024, 3, 15));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("falls back to the real today when none is given", () => {
    const state = createCalendar({ firstDay: 0 }).getState();
    const now = new Date();
    expect(state.today).toEqual({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
    });
  });
});

describe("createCalendar: view data", () => {
  it("builds cells with number, full label, ISO text and state", () => {
    const calendar = make({ locale: "id-ID", selection: { start: day(2024, 3, 9), end: null } });
    const cell = calendar.getWeeks()[1][5];
    expect(cell.day).toEqual(day(2024, 3, 9));
    expect(cell).toMatchObject({
      iso: "2024-03-09",
      text: "9",
      label: "Sabtu, 9 Maret 2024",
    });
    expect(cell.state.selected).toBe(true);
  });

  it("titles the month and names the weekdays in the locale", () => {
    const calendar = make({ locale: "id-ID" });
    expect(calendar.getTitle()).toBe("Maret 2024");
    expect(calendar.getWeekdays()[0]).toEqual({ long: "Senin", short: "Sen" });
    expect(make().getTitle()).toBe("March 2024");
  });

  it("re-renders subscribers when the configuration changes, not when it repeats", () => {
    const calendar = make();
    const listener = vi.fn();
    calendar.subscribe(listener);
    calendar.setOptions({ firstDay: 1, min: null, max: null, locale: "en-US" });
    expect(listener).not.toHaveBeenCalled();
    calendar.setOptions({ firstDay: 0 });
    expect(listener).toHaveBeenCalledTimes(1);
    calendar.setOptions({ locale: "id-ID" });
    expect(listener).toHaveBeenCalledTimes(2);
    calendar.setOptions({ min: day(2024, 1, 1) });
    calendar.setOptions({ min: day(2024, 1, 1) });
    expect(listener).toHaveBeenCalledTimes(3);
  });
});
