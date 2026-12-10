"use client";

// packages/react/src/components/Calendar/CalendarView.tsx
//
// Internal: the month view shared by Calendar, DatePicker and DateRangePicker (a header with
// the month and its buttons, then the date grid). Behaviour of the grid (roving tab stop, the
// arrow / Page / Home / End keys, Enter, Space and clicks picking a day) comes from
// `@mild-ui/primitives/calendar`; this file renders the month and keeps the focused day.
import * as React from "react";
import {
  addMonths,
  clampDate,
  compareDates,
  endOfMonth,
  formatPlainDate,
  isDateUnavailable,
  isSameDay,
  monthGrid,
  monthLabel,
  parseISODate,
  runtimeTimeZone,
  startOfMonth,
  toISODate,
  todayIn,
  weekdayNames,
  createCalendar,
  type DateConstraints,
  type PlainDate,
} from "@mild-ui/primitives/calendar";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useHydrated, useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { assignRef } from "../../utils/refs";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";

/** Class names for the calendar's parts. */
export interface CalendarUi {
  header?: string;
  title?: string;
  nav?: string;
  grid?: string;
  weekday?: string;
  cell?: string;
}

/** min / max (ISO) and `isDateDisabled` (by ISO date) as the primitive's constraints. */
export function toConstraints(
  min: string | undefined,
  max: string | undefined,
  isDateDisabled: ((date: string) => boolean) | undefined,
): DateConstraints {
  return {
    min: parseISODate(min),
    max: parseISODate(max),
    isDateDisabled: isDateDisabled ? (date) => isDateDisabled(toISODate(date)) : undefined,
  };
}

/** "2025-01" or "2025-01-31" -> the first day of that month. */
export function parseMonth(text: string | undefined): PlainDate | null {
  const date = parseISODate(text && text.length === 7 ? `${text}-01` : text);
  return date ? startOfMonth(date) : null;
}

const monthKey = (date: PlainDate) => toISODate(date).slice(0, 7);

export interface CalendarViewProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onSelect" | "defaultValue"
> {
  /** The day the grid opens on (its tab stop) until the user moves; a new anchor starts over. */
  anchor: PlainDate | null;
  /** The selected day, or the picked range. */
  selection: { start: PlainDate | null; end: PlainDate | null };
  /** Marks the selection as a range: its ends `data-range-start` / `-end`, between `data-in-range`. */
  range?: boolean;
  onSelect: (date: PlainDate) => void;
  constraints: DateConstraints;
  locale?: string;
  timeZone?: string;
  defaultMonth?: string;
  onMonthChange?: (month: string) => void;
  /** The grid element (the DatePicker focuses its tab stop when it opens). */
  gridRef?: React.Ref<HTMLTableElement>;
  ui?: CalendarUi;
}

export const CalendarView = React.forwardRef<HTMLDivElement, CalendarViewProps>(
  (
    {
      anchor,
      selection,
      range = false,
      onSelect,
      constraints,
      locale,
      timeZone,
      defaultMonth,
      onMonthChange,
      gridRef,
      className,
      ui,
      ...rest
    },
    ref,
  ) => {
    const titleId = `${React.useId()}-title`;
    const hydrated = useHydrated();
    // The server (and the hydrating render) cannot know the reader's zone: UTC until hydrated.
    const today = todayIn(timeZone ?? (hydrated ? runtimeTimeZone() : "UTC"));

    // The day the user moved to, tied to the anchor it was moved from: a new anchor (a new
    // value, a reopened picker) starts over from it.
    const anchorKey = anchor ? toISODate(anchor) : "";
    const [moved, setMoved] = React.useState<{ anchor: string; date: PlainDate } | null>(null);
    const focused = clampDate(
      (moved?.anchor === anchorKey ? moved.date : null) ??
        anchor ??
        parseMonth(defaultMonth) ??
        today,
      constraints,
    );

    function moveTo(date: PlainDate): void {
      setMoved({ anchor: anchorKey, date });
      if (monthKey(date) !== monthKey(focused)) onMonthChange?.(monthKey(date));
    }

    const machine = useMachine(
      (element: HTMLTableElement, options) => createCalendar({ element, ...options }),
      {
        focusedDate: focused,
        ...constraints,
        onFocusChange: moveTo,
        onSelect: (date: PlainDate) => onSelect(date),
      },
    );

    useIsomorphicLayoutEffect(() => {
      const instance = machine.instance.current;
      if (!instance) return;
      instance.setConstraints(constraints);
      instance.setFocusedDate(focused);
      instance.update();
    });

    const composedGridRef = React.useCallback(
      (element: HTMLTableElement | null) => {
        machine.ref(element);
        if (gridRef) assignRef(gridRef, element);
      },
      [machine, gridRef],
    );

    const previous = addMonths(focused, -1);
    const next = addMonths(focused, 1);
    const noPrevious = !!constraints.min && compareDates(endOfMonth(previous), constraints.min) < 0;
    const noNext = !!constraints.max && compareDates(startOfMonth(next), constraints.max) > 0;
    const short = weekdayNames(locale, "short");
    const long = weekdayNames(locale, "long");
    const { start, end } = selection;
    const last = end ?? start;

    return (
      <div ref={ref} className={cn("mild-calendar", className)} {...rest}>
        <div className={cn("mild-calendar__header", ui?.header)}>
          <button
            type="button"
            aria-label="Previous month"
            aria-disabled={noPrevious || undefined}
            className={cn("mild-calendar__nav", ui?.nav)}
            onClick={() => !noPrevious && moveTo(clampDate(previous, constraints))}
          >
            <ChevronLeftIcon />
          </button>
          <div id={titleId} aria-live="polite" className={cn("mild-calendar__title", ui?.title)}>
            {monthLabel(focused.year, focused.month, locale)}
          </div>
          <button
            type="button"
            aria-label="Next month"
            aria-disabled={noNext || undefined}
            className={cn("mild-calendar__nav", ui?.nav)}
            onClick={() => !noNext && moveTo(clampDate(next, constraints))}
          >
            <ChevronRightIcon />
          </button>
        </div>
        <table
          ref={composedGridRef}
          role="grid"
          aria-labelledby={titleId}
          className={cn("mild-calendar__grid", ui?.grid)}
        >
          <thead>
            <tr>
              {short.map((name, index) => (
                <th
                  key={long[index]}
                  scope="col"
                  aria-label={long[index]}
                  className={cn("mild-calendar__weekday", ui?.weekday)}
                >
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthGrid(focused.year, focused.month).map((week) => (
              <tr key={toISODate(week[0])}>
                {week.map((date) => {
                  const iso = toISODate(date);
                  if (date.month !== focused.month) {
                    return (
                      <td
                        key={iso}
                        role="gridcell"
                        className={cn("mild-calendar__cell", ui?.cell)}
                      />
                    );
                  }
                  const inRange =
                    !!start &&
                    !!last &&
                    compareDates(date, start) >= 0 &&
                    compareDates(date, last) <= 0;
                  const isToday = hydrated && isSameDay(date, today);
                  return (
                    <td
                      key={iso}
                      // Explicit: some tools map a <td> to "cell" even inside a grid.
                      role="gridcell"
                      data-date={iso}
                      tabIndex={isSameDay(date, focused) ? 0 : -1}
                      aria-label={formatPlainDate(date, locale, {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                      aria-selected={inRange || undefined}
                      aria-disabled={isDateUnavailable(date, constraints) || undefined}
                      aria-current={isToday ? "date" : undefined}
                      data-range-start={range && isSameDay(date, start) ? "" : undefined}
                      data-range-end={range && end && isSameDay(date, end) ? "" : undefined}
                      data-in-range={
                        range && inRange && !isSameDay(date, start) && !isSameDay(date, end)
                          ? ""
                          : undefined
                      }
                      className={cn("mild-calendar__cell", ui?.cell)}
                    >
                      {formatPlainDate(date, locale, { day: "numeric" })}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
);
CalendarView.displayName = "CalendarView";
