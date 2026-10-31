// packages/vue/src/composables/useCalendar.ts
import { computed, nextTick, onScopeDispose, shallowRef, watchEffect } from "vue";
import {
  calendarLabels,
  createCalendar,
  fromCalendarDay,
  toCalendarDay,
  type CalendarCell,
  type CalendarDay,
  type CalendarSelection,
} from "@mild-ui/primitives/calendar";
import { firstDayOfWeek } from "@mild-ui/primitives/i18n";
import type { DateRange, UseCalendarOptions, UseCalendarResult } from "../types/calendar";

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

function optionalDay(date: Date | undefined): CalendarDay | null {
  return date ? toCalendarDay(date) : null;
}

/**
 * The state and handlers of a calendar, with no markup: build your own month view on it, or see
 * `Calendar` for the stock one. Pass a getter so props stay reactive:
 * `useCalendar(() => ({ locale: props.locale, min: props.min }))`. Behaviour (grid keys, min/max,
 * range picking, locale labels) lives in `@mild-ui/primitives/calendar`; days are compared as plain
 * calendar days, so nothing shifts with the time zone.
 */
export function useCalendar(getOptions: () => UseCalendarOptions = () => ({})): UseCalendarResult {
  const initial = getOptions();
  const initialLocale = initial.locale ?? DEFAULT_LOCALE;

  function liveConfig() {
    const options = getOptions();
    const locale = options.locale ?? DEFAULT_LOCALE;
    return {
      mode: options.mode ?? "single",
      locale,
      firstDay: options.firstDayOfWeek ?? firstDayOfWeek(locale),
      dir: options.dir ?? "ltr",
      min: optionalDay(options.min),
      max: optionalDay(options.max),
      isDisabled: (day: CalendarDay) =>
        getOptions().isDateDisabled?.(fromCalendarDay(day)) ?? false,
    };
  }

  const calendar = createCalendar({
    ...liveConfig(),
    today: initial.today ? toCalendarDay(initial.today) : undefined,
    selection: toSelection(initial.selection ?? initial.defaultSelection),
    focus: initial.defaultMonth ? toCalendarDay(initial.defaultMonth) : undefined,
    onSelectionChange: (next) => {
      getOptions().onSelectionChange?.(toRange(next));
      // The parent decides what the selection is: if it ignored the pick, put its value back.
      if (getOptions().selection !== undefined) void nextTick(apply);
    },
  });

  function apply(): void {
    const options = getOptions();
    calendar.setOptions({
      ...liveConfig(),
      ...(options.selection !== undefined && { selection: toSelection(options.selection) }),
    });
  }

  const state = shallowRef(calendar.getState());
  const stop = calendar.subscribe(() => {
    state.value = calendar.getState();
  });
  onScopeDispose(stop);
  watchEffect(apply, { flush: "pre" });

  // Everything below reads `state`, so it recomputes whenever the store changes.
  const view = <Value>(read: () => Value) =>
    computed(() => {
      void state.value;
      return read();
    });

  return {
    calendar,
    state,
    labels: computed(() => calendarLabels(getOptions().locale ?? initialLocale)),
    title: view(() => calendar.getTitle()),
    weekdays: view(() => calendar.getWeekdays()),
    weeks: view(() => calendar.getWeeks()),
    selection: computed(() =>
      state.value.selection.start || state.value.selection.end
        ? toRange(state.value.selection)
        : EMPTY_RANGE,
    ),
    canGoPrevious: view(() => calendar.canShowMonth(-1)),
    canGoNext: view(() => calendar.canShowMonth(1)),
    goPrevious: () => calendar.showMonth(-1),
    goNext: () => calendar.showMonth(1),
    selectDay: (cell: CalendarCell) => calendar.selectDay(cell.day),
    handleGridKeyDown: (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      // A day is a native button: it picks itself on Enter and Space through its click handler.
      if (event.target instanceof HTMLButtonElement && SELECT_KEYS.has(event.key)) return;
      if (calendar.handleKey(event.key, event.shiftKey)) event.preventDefault();
    },
    hoverDay: (cell: CalendarCell | null) => calendar.hoverDay(cell ? cell.day : null),
  };
}
