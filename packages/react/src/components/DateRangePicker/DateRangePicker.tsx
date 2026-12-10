"use client";

// packages/react/src/components/DateRangePicker/DateRangePicker.tsx
//
// Two date fields, the start and the end of a range, and a button that opens one calendar to
// pick both. The calendar is CalendarView (`@mild-ui/primitives/calendar`) in a Popover
// (`@mild-ui/primitives/popover`); this file keeps the fields' text and the range.
import * as React from "react";
import {
  compareDates,
  datePlaceholder,
  parseISODate,
  toISODate,
  type PlainDate,
} from "@mild-ui/primitives/calendar";
import type { DateRange, DateRangePickerCoreProps } from "../../types";
import { cn } from "../../utils";
import { useControllableState } from "../../hooks/useControllableState";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover";
import { CalendarView, toConstraints, type CalendarUi } from "../Calendar/CalendarView";
import { CalendarIcon } from "../icons";
import { useDateField, useTabStopRef } from "../DatePicker/useDateField";

export interface DateRangePickerProps
  extends
    DateRangePickerCoreProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Class names for the inner parts. */
  ui?: { field?: string; trigger?: string; popover?: string; calendar?: CalendarUi };
}

const EMPTY: DateRange = { start: null, end: null };

/**
 * A range of dates: a group (name it with `aria-label`) of a start field and an end field, typed
 * like a DatePicker's, and a button that opens a calendar. In the calendar the first pick is the
 * start; the next, on the same day or later, is the end and closes it (an earlier day starts
 * over). A start typed after the end clears the end; an end typed before the start is invalid.
 * The value is `{ start, end }`, ISO dates or `null`. Other props go to the group.
 */
export const DateRangePicker = React.forwardRef<HTMLDivElement, DateRangePickerProps>(
  (
    {
      value,
      defaultValue = EMPTY,
      onValueChange,
      open,
      defaultOpen = false,
      onOpenChange,
      min,
      max,
      isDateDisabled,
      locale,
      timeZone,
      disabled = false,
      readOnly = false,
      invalid = false,
      size = "md",
      name,
      startLabel = "Start date",
      endLabel = "End date",
      buttonLabel = "Choose dates",
      className,
      ui,
      ...rest
    },
    ref,
  ) => {
    const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange);
    const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
    const [opening, setOpening] = React.useState(0);
    const constraints = toConstraints(min, max, isDateDisabled);
    const startField = useDateField(current.start, locale, constraints);
    const endField = useDateField(current.end, locale, constraints);
    const [endBeforeStart, setEndBeforeStart] = React.useState(false);
    const grid = React.useRef<HTMLTableElement>(null);
    const tabStop = useTabStopRef(grid);
    const start = parseISODate(current.start);
    const end = parseISODate(current.end);

    function change(next: DateRange): void {
      if (next.start !== current.start || next.end !== current.end) setCurrent(next);
    }

    function openChange(next: boolean): void {
      if (next) setOpening((count) => count + 1);
      setOpen(next);
    }

    function commitStart(): void {
      const read = startField.read();
      if (read === undefined) return;
      const after = read !== null && end !== null && read > toISODate(end);
      change({ start: read, end: after ? null : current.end });
    }

    function commitEnd(): void {
      const read = endField.read();
      if (read === undefined) return;
      const before = read !== null && start !== null && read < toISODate(start);
      setEndBeforeStart(before);
      if (!before) change({ start: current.start, end: read });
    }

    function pick(date: PlainDate): void {
      const iso = toISODate(date);
      setEndBeforeStart(false);
      if (start && !end && compareDates(date, start) >= 0) {
        endField.show(iso);
        change({ start: current.start, end: iso });
        openChange(false);
      } else {
        startField.show(iso);
        endField.show(null);
        change({ start: iso, end: null });
      }
    }

    const fieldProps = (
      field: ReturnType<typeof useDateField>,
      label: string,
      commit: () => void,
      fieldInvalid: boolean,
    ): React.InputHTMLAttributes<HTMLInputElement> => ({
      type: "text",
      autoComplete: "off",
      value: field.text,
      placeholder: datePlaceholder(locale),
      "aria-label": label,
      "aria-invalid": invalid || fieldInvalid || undefined,
      disabled,
      readOnly,
      className: cn("mild-date-range-picker__field", ui?.field),
      onChange: (event) => field.setText(event.target.value),
      onBlur: commit,
      onKeyDown: (event) => {
        if (event.key === "Enter") commit();
      },
    });
    const anyInvalid = invalid || startField.invalid || endField.invalid || endBeforeStart;

    return (
      <div
        ref={ref}
        role="group"
        className={cn("mild-date-range-picker", `mild-date-range-picker--${size}`, className)}
        data-invalid={anyInvalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        {...rest}
      >
        <input {...fieldProps(startField, startLabel, commitStart, startField.invalid)} />
        <span className="mild-date-range-picker__separator" aria-hidden="true">
          –
        </span>
        <input {...fieldProps(endField, endLabel, commitEnd, endField.invalid || endBeforeStart)} />
        <Popover open={isOpen} onOpenChange={openChange} placement="bottom-end" trapFocus>
          <PopoverTrigger>
            <button
              type="button"
              aria-label={buttonLabel}
              disabled={disabled || readOnly}
              className={cn("mild-date-range-picker__trigger", ui?.trigger)}
            >
              <CalendarIcon />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className={cn("mild-date-range-picker__popover", ui?.popover)}
            initialFocusRef={tabStop}
          >
            <CalendarView
              key={opening}
              anchor={start}
              selection={{ start, end }}
              range
              constraints={constraints}
              locale={locale}
              timeZone={timeZone}
              gridRef={grid}
              ui={ui?.calendar}
              onSelect={pick}
            />
          </PopoverContent>
        </Popover>
        {name !== undefined && (
          <>
            <input type="hidden" name={name} value={current.start ?? ""} />
            <input type="hidden" name={name} value={current.end ?? ""} />
          </>
        )}
      </div>
    );
  },
);
DateRangePicker.displayName = "DateRangePicker";
