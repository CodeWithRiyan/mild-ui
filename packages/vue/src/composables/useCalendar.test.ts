import { effectScope, nextTick } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CalendarCell } from "@mild-ui/primitives/calendar";
import type { UseCalendarOptions, UseCalendarResult } from "../types/calendar";
import { useCalendar } from "./useCalendar";

const scopes: ReturnType<typeof effectScope>[] = [];
function setup(options?: () => UseCalendarOptions): UseCalendarResult {
  const scope = effectScope();
  scopes.push(scope);
  const result = scope.run(() => (options ? useCalendar(options) : useCalendar()));
  if (!result) throw new Error("effect scope did not run");
  return result;
}
afterEach(() => {
  for (const scope of scopes.splice(0)) scope.stop();
});

const MARCH = { defaultMonth: new Date(2024, 2, 9), today: new Date(2024, 2, 13) };
const cellFor = (calendar: UseCalendarResult, day: number): CalendarCell => {
  const cell = calendar.weeks.value.flat().find((c) => !c.state.outside && c.day.day === day);
  if (!cell) throw new Error(`no cell for day ${day}`);
  return cell;
};
const keyEvent = (init: KeyboardEventInit, target?: EventTarget): KeyboardEvent => {
  const event = new KeyboardEvent("keydown", { cancelable: true, ...init });
  if (target) Object.defineProperty(event, "target", { value: target });
  return event;
};

describe("useCalendar", () => {
  it("works without options: English labels, a week header and a month of weeks", () => {
    const calendar = setup();
    expect(calendar.labels.value.previousMonth).toBe("Previous month");
    expect(calendar.weekdays.value).toHaveLength(7);
    expect(calendar.weeks.value.length).toBeGreaterThanOrEqual(5);
    expect(calendar.selection.value).toEqual({ start: null, end: null });
  });

  it("titles the month and walks between months within min and max", () => {
    const calendar = setup(() => ({
      ...MARCH,
      min: new Date(2024, 2, 1),
      max: new Date(2024, 3, 30),
    }));
    expect(calendar.title.value).toBe("March 2024");
    expect(calendar.canGoPrevious.value).toBe(false);
    expect(calendar.canGoNext.value).toBe(true);
    calendar.goNext();
    expect(calendar.title.value).toBe("April 2024");
    expect(calendar.canGoNext.value).toBe(false);
    calendar.goPrevious();
    expect(calendar.title.value).toBe("March 2024");
  });

  it("selects a day as a local date and reports it through the selection", () => {
    const onSelectionChange = vi.fn();
    const calendar = setup(() => ({ ...MARCH, onSelectionChange }));
    calendar.selectDay(cellFor(calendar, 9));
    const { start, end } = calendar.selection.value;
    expect(start && [start.getFullYear(), start.getMonth(), start.getDate()]).toEqual([2024, 2, 9]);
    expect(end).toBeNull();
    expect(onSelectionChange).toHaveBeenCalledTimes(1);
  });

  it("starts from a controlled or default selection", () => {
    const controlled = setup(() => ({
      ...MARCH,
      selection: { start: new Date(2024, 2, 5), end: new Date(2024, 2, 8) },
    }));
    expect(controlled.selection.value.end?.getDate()).toBe(8);
    const initial = setup(() => ({
      ...MARCH,
      defaultSelection: { start: new Date(2024, 2, 2), end: null },
    }));
    expect(initial.selection.value.start?.getDate()).toBe(2);
  });

  it("skips disabled days and follows the locale's first day of the week", () => {
    const calendar = setup(() => ({
      ...MARCH,
      locale: "id-ID",
      isDateDisabled: (date: Date) => date.getDate() === 9,
    }));
    calendar.selectDay(cellFor(calendar, 9));
    expect(calendar.selection.value.start).toBeNull();
    expect(calendar.weekdays.value[0]?.long).toMatch(/senin/i);
  });

  it("hovers days in range mode", () => {
    const calendar = setup(() => ({ ...MARCH, mode: "range" }));
    calendar.selectDay(cellFor(calendar, 5));
    calendar.hoverDay(cellFor(calendar, 8));
    calendar.hoverDay(null);
    expect(calendar.selection.value.start?.getDate()).toBe(5);
  });

  it("handles grid keys, but not with modifiers or on a day button's own select keys", async () => {
    const calendar = setup(() => MARCH);
    const arrow = keyEvent({ key: "ArrowRight" });
    calendar.handleGridKeyDown(arrow);
    expect(arrow.defaultPrevented).toBe(true);
    const withCtrl = keyEvent({ key: "ArrowRight", ctrlKey: true });
    calendar.handleGridKeyDown(withCtrl);
    expect(withCtrl.defaultPrevented).toBe(false);
    const enterOnDay = keyEvent({ key: "Enter" }, document.createElement("button"));
    calendar.handleGridKeyDown(enterOnDay);
    expect(enterOnDay.defaultPrevented).toBe(false);
    const unknown = keyEvent({ key: "q" });
    calendar.handleGridKeyDown(unknown);
    expect(unknown.defaultPrevented).toBe(false);
    await nextTick();
  });
});
