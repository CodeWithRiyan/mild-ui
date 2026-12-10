"use client";

// packages/react/src/components/DatePicker/DatePicker.tsx
//
// A date field: type the date in the locale's order, or pick it from a calendar in a popover.
// The calendar is CalendarView (behaviour from `@mild-ui/primitives/calendar`) inside a Popover
// (`@mild-ui/primitives/popover`: focus moved in and kept there, Escape and outside clicks close
// it, focus back on the button); this file keeps the field's text and maps props.
import * as React from "react";
import { datePlaceholder, parseISODate, toISODate } from "@mild-ui/primitives/calendar";
import type { DatePickerCoreProps } from "../../types";
import { cn } from "../../utils";
import { useControllableState } from "../../hooks/useControllableState";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover";
import { CalendarView, toConstraints, type CalendarUi } from "../Calendar/CalendarView";
import { CalendarIcon } from "../icons";
import { useDateField, useTabStopRef } from "./useDateField";

export interface DatePickerProps
  extends
    DatePickerCoreProps,
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      "defaultValue" | "value" | "size" | "type" | "min" | "max"
    > {
  /** Class names for the inner parts. */
  ui?: { root?: string; trigger?: string; popover?: string; calendar?: CalendarUi };
}

/**
 * A text field for a date, typed in the locale's order ("1/31/2025" in en-US, "31/1/2025" in
 * id-ID, with any separators, or ISO), read when the field is left or on Enter; a text that is
 * not an available date marks the field invalid and keeps the value. The button opens a calendar
 * (a dialog) on the value's month with focus on its day; picking a day closes it. The value is
 * an ISO date or `null`. Other props go to the input (`aria-label`, `id`, ...).
 */
export const DatePicker = React.forwardRef<HTMLInputElement, DatePickerProps>(
  (
    {
      value,
      defaultValue = null,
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
      buttonLabel = "Choose date",
      placeholder,
      className,
      ui,
      onChange,
      onBlur,
      onKeyDown,
      ...rest
    },
    ref,
  ) => {
    const [current, setCurrent] = useControllableState<string | null>(
      value,
      defaultValue,
      onValueChange,
    );
    const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
    // Each opening starts the calendar over on the value's month.
    const [opening, setOpening] = React.useState(0);
    const constraints = toConstraints(min, max, isDateDisabled);
    const field = useDateField(current, locale, constraints);
    const grid = React.useRef<HTMLTableElement>(null);
    const tabStop = useTabStopRef(grid);
    const date = parseISODate(current);

    function openChange(next: boolean): void {
      if (next) setOpening((count) => count + 1);
      setOpen(next);
    }

    function commit(): void {
      const read = field.read();
      if (read !== undefined && read !== current) setCurrent(read);
    }

    return (
      <div
        className={cn("mild-date-picker", `mild-date-picker--${size}`, ui?.root)}
        data-invalid={invalid || field.invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
      >
        <input
          ref={ref}
          type="text"
          autoComplete="off"
          value={field.text}
          placeholder={placeholder ?? datePlaceholder(locale)}
          aria-invalid={invalid || field.invalid || undefined}
          disabled={disabled}
          readOnly={readOnly}
          className={cn("mild-date-picker__field", className)}
          onChange={(event) => {
            field.setText(event.target.value);
            onChange?.(event);
          }}
          onBlur={(event) => {
            commit();
            onBlur?.(event);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") commit();
            onKeyDown?.(event);
          }}
          {...rest}
        />
        <Popover open={isOpen} onOpenChange={openChange} placement="bottom-end" trapFocus>
          <PopoverTrigger>
            <button
              type="button"
              aria-label={buttonLabel}
              disabled={disabled || readOnly}
              className={cn("mild-date-picker__trigger", ui?.trigger)}
            >
              <CalendarIcon />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className={cn("mild-date-picker__popover", ui?.popover)}
            initialFocusRef={tabStop}
          >
            <CalendarView
              key={opening}
              anchor={date}
              selection={{ start: date, end: date }}
              constraints={constraints}
              locale={locale}
              timeZone={timeZone}
              gridRef={grid}
              ui={ui?.calendar}
              onSelect={(picked) => {
                const iso = toISODate(picked);
                field.show(iso);
                if (iso !== current) setCurrent(iso);
                openChange(false);
              }}
            />
          </PopoverContent>
        </Popover>
        {name !== undefined && <input type="hidden" name={name} value={current ?? ""} />}
      </div>
    );
  },
);
DatePicker.displayName = "DatePicker";
