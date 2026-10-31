// packages/vue/src/utils/calendar.ts
// Calendar, date picker and time picker utility functions
import { cn } from "./cn";
import type { Size } from "../types";

export interface CalendarVariantProps {
  className?: string;
}

export function calendarVariants(props: CalendarVariantProps = {}): string {
  return cn("mild-calendar", props.className);
}

export interface DatePickerVariantProps {
  size?: Size;
  open?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
}

/** Class of the trigger button shared by DatePicker, DateRangePicker and DateTimePicker. */
export function datePickerTriggerVariants(props: DatePickerVariantProps = {}): string {
  const { size = "md", open = false, invalid = false, disabled = false, className } = props;
  return cn(
    "mild-date-picker__trigger",
    `mild-date-picker__trigger--${size}`,
    open && "mild-date-picker__trigger--open",
    invalid && "mild-date-picker__trigger--error",
    disabled && "mild-date-picker__trigger--disabled",
    className,
  );
}

export interface TimePickerVariantProps {
  size?: Size;
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
}

export function timePickerVariants(props: TimePickerVariantProps = {}): string {
  const { size = "md", invalid = false, disabled = false, className } = props;
  return cn(
    "mild-time-picker",
    `mild-time-picker--${size}`,
    invalid && "mild-time-picker--error",
    disabled && "mild-time-picker--disabled",
    className,
  );
}
