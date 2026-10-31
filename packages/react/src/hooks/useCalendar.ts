// packages/react/src/hooks/useCalendar.ts
import * as React from "react";
import {
  calendarLabels,
  createCalendar,
  fromCalendarDay,
  toCalendarDay,
  type CalendarCell,
  type CalendarInstance,
  type CalendarSelection,
} from "@mild-ui/primitives/calendar";
import { firstDayOfWeek } from "@mild-ui/primitives/i18n";
import type { DateRange, UseCalendarOptions, UseCalendarResult } from "../types";
import { useIsomorphicLayoutEffect } from "./useHydrated";

const DEFAULT_LOCALE = "en-US";
const SELECT_KEYS = new Set(["Enter", " "]);
const EMPTY_RANGE: DateRange = { start: null, end: null };

function toSelection(range: DateRange | undefined): CalendarSelection {
  return {
    start: range?.start ? toCalendarDay(range.start) : null,
    end: range?.end ? toCalendarDay(range.end) : null,
  };
}

function toRange(selection: CalendarSelection): DateRange {
  return {
    start: selection.start ? fromCalendarDay(selection.start) : null,
    end: selection.end ? fromCalendarDay(selection.end) : null,
  };
}

function optionalDay(date: Date | undefined): ReturnType<typeof toCalendarDay> | null {
  return date ? toCalendarDay(date) : null;
}

/**
 * The state and handlers of a calendar, with no markup: build your own month view on it, or see
 * `Calendar` for the stock one. Behaviour (grid keys, min/max, range picking, locale labels) lives
 * in `@mild-ui/primitives/calendar`; days are compared as plain calendar days, so nothing shifts
 * with the time zone.
 */
export function useCalendar(options: UseCalendarOptions = {}): UseCalendarResult {
  const { locale = DEFAULT_LOCALE, mode = "single", dir = "ltr" } = options;
  const firstDay = options.firstDayOfWeek ?? firstDayOfWeek(locale);
  const min = optionalDay(options.min);
  const max = optionalDay(options.max);
  const controlled = options.selection !== undefined;
  const latest = React.useRef(options);
  latest.current = options;

  const storeRef = React.useRef<CalendarInstance | null>(null);
  storeRef.current ??= createCalendar({
    mode,
    locale,
    firstDay,
    dir,
    min,
    max,
    isDisabled: (day) => latest.current.isDateDisabled?.(fromCalendarDay(day)) ?? false,
    today: options.today ? toCalendarDay(options.today) : undefined,
    selection: toSelection(options.selection ?? options.defaultSelection),
    focus: options.defaultMonth ? toCalendarDay(options.defaultMonth) : undefined,
    onSelectionChange: (next) => latest.current.onSelectionChange?.(toRange(next)),
  });
  const calendar = storeRef.current;

  const state = React.useSyncExternalStore(
    calendar.subscribe,
    calendar.getState,
    calendar.getState,
  );

  // A layout effect keeps the store on the props before paint. Controlled selections are pushed
  // back every render, so a parent that ignores a pick snaps the calendar back to its value.
  useIsomorphicLayoutEffect(() => {
    calendar.setOptions({
      mode,
      locale,
      firstDay,
      dir,
      min,
      max,
      isDisabled: (day) => latest.current.isDateDisabled?.(fromCalendarDay(day)) ?? false,
      ...(controlled && { selection: toSelection(options.selection) }),
    });
  });

  const handleGridKeyDown = React.useCallback(
    (event: React.KeyboardEvent): void => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      // A day is a native button: it picks itself on Enter and Space through its click handler.
      if (event.target instanceof HTMLButtonElement && SELECT_KEYS.has(event.key)) return;
      if (calendar.handleKey(event.key, event.shiftKey)) event.preventDefault();
    },
    [calendar],
  );

  return {
    calendar,
    state,
    locale,
    labels: calendarLabels(locale),
    title: calendar.getTitle(),
    weekdays: calendar.getWeekdays(),
    weeks: calendar.getWeeks(),
    selection:
      state.selection.start || state.selection.end ? toRange(state.selection) : EMPTY_RANGE,
    canGoPrevious: calendar.canShowMonth(-1),
    canGoNext: calendar.canShowMonth(1),
    goPrevious: () => calendar.showMonth(-1),
    goNext: () => calendar.showMonth(1),
    selectDay: (cell: CalendarCell) => calendar.selectDay(cell.day),
    handleGridKeyDown,
    hoverDay: (cell: CalendarCell | null) => calendar.hoverDay(cell ? cell.day : null),
  };
}
