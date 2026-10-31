// packages/react/src/components/Calendar/CalendarView.tsx
//
// The stock month view: header with paging buttons, and an APG grid of day buttons. Shared by
// Calendar and the pickers; it only draws what `useCalendar` hands it.
import * as React from "react";
import type { CalendarCell, CalendarLabels } from "@mild-ui/primitives/calendar";
import type { UseCalendarResult } from "../../types";
import { calendarVariants } from "../../utils/calendar";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";

export interface CalendarViewProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  api: UseCalendarResult;
  showOutsideDays?: boolean;
  labels?: Partial<CalendarLabels>;
}

function flag(value: boolean): "" | undefined {
  return value ? "" : undefined;
}

interface DayButtonProps {
  cell: CalendarCell;
  api: UseCalendarResult;
}

function DayButton({ cell, api }: DayButtonProps): React.ReactElement {
  const { state } = cell;
  return (
    <button
      type="button"
      className="mild-calendar__day"
      tabIndex={state.focused ? 0 : -1}
      aria-label={cell.label}
      aria-disabled={state.disabled || undefined}
      aria-current={state.today ? "date" : undefined}
      data-date={cell.iso}
      data-selected={flag(state.selected)}
      data-today={flag(state.today)}
      data-outside={flag(state.outside)}
      data-disabled={flag(state.disabled)}
      data-range-start={flag(state.rangeStart)}
      data-range-end={flag(state.rangeEnd)}
      data-in-range={flag(state.inRange)}
      onClick={() => api.selectDay(cell)}
      onMouseEnter={() => api.hoverDay(cell)}
    >
      {cell.text}
    </button>
  );
}

/** Calendar markup for a `useCalendar` result. Name the grid with the visible month title. */
export const CalendarView = React.forwardRef<HTMLDivElement, CalendarViewProps>(
  ({ api, showOutsideDays = true, labels, className, ...rest }, ref) => {
    const titleId = React.useId();
    const gridRef = React.useRef<HTMLTableElement>(null);
    const moveFocus = React.useRef(false);
    const text = { ...api.labels, ...labels };

    // After a key press moved the roving tab stop, the focus has to follow it into the new cell.
    React.useEffect(() => {
      if (!moveFocus.current) return;
      moveFocus.current = false;
      gridRef.current?.querySelector<HTMLElement>('button[tabindex="0"]')?.focus();
    }, [api.state.focused]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLTableElement>): void => {
      moveFocus.current = true;
      api.handleGridKeyDown(event);
      if (!event.defaultPrevented) moveFocus.current = false;
    };

    return (
      <div ref={ref} className={calendarVariants({ className })} {...rest}>
        <div className="mild-calendar__header">
          <button
            type="button"
            className="mild-calendar__nav"
            aria-label={text.previousMonth}
            disabled={!api.canGoPrevious}
            onClick={api.goPrevious}
          >
            <ChevronLeftIcon />
          </button>
          <div id={titleId} className="mild-calendar__title" aria-live="polite" aria-atomic="true">
            {api.title}
          </div>
          <button
            type="button"
            className="mild-calendar__nav"
            aria-label={text.nextMonth}
            disabled={!api.canGoNext}
            onClick={api.goNext}
          >
            <ChevronRightIcon />
          </button>
        </div>
        <table
          ref={gridRef}
          role="grid"
          className="mild-calendar__grid"
          aria-labelledby={titleId}
          onKeyDown={handleKeyDown}
          onMouseLeave={() => api.hoverDay(null)}
        >
          <thead>
            <tr>
              {api.weekdays.map((weekday) => (
                <th key={weekday.long} scope="col" abbr={weekday.long}>
                  {weekday.short}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {api.weeks.map((week) => (
              <tr key={week[0].iso}>
                {week.map((cell) => (
                  <td
                    key={cell.iso}
                    role="gridcell"
                    aria-selected={cell.state.selected || undefined}
                  >
                    {showOutsideDays || !cell.state.outside ? (
                      <DayButton cell={cell} api={api} />
                    ) : null}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
);

CalendarView.displayName = "CalendarView";
