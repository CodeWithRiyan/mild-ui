// DatePicker, DateRangePicker and DateTimePicker types
import type * as React from "react";
import type { CalendarLabels } from "@mild-ui/primitives/calendar";
import type { CalendarSharedOptions, DateRange } from "./calendar";
import type { Size } from "./common";

/** What the three pickers share: the trigger, the popup and the form wiring. */
export interface PickerBaseProps
  extends
    CalendarSharedOptions,
    Omit<
      React.HTMLAttributes<HTMLDivElement>,
      "defaultValue" | "onChange" | "placeholder" | "dir" | "children"
    > {
  size?: Size;
  /** Text shown while nothing is picked. */
  placeholder?: string;
  disabled?: boolean;
  /** Marks the trigger invalid (`data-invalid` and error styling). Describe the problem with `aria-describedby`. */
  invalid?: boolean;
  /** Submits the value as ISO text through a hidden input with this name. */
  name?: string;
  /** Accessible name of the trigger; also the dialog's name. */
  "aria-label"?: string;
  /** Id of the element that labels the trigger. */
  "aria-labelledby"?: string;
  /** Open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Controlled open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Control labels; defaults follow `locale` (English, Indonesian). */
  labels?: Partial<CalendarLabels>;
  /** Class of the trigger button. `className` goes to the wrapper. */
  triggerClassName?: string;
}

export interface DatePickerProps extends PickerBaseProps {
  /** Controlled day, `null` for none. */
  value?: Date | null;
  defaultValue?: Date | null;
  /** Called with the picked day, or `null` when cleared. */
  onValueChange?: (value: Date | null) => void;
  /** Shows a button that clears the day. Default `false`. */
  clearable?: boolean;
  /** Intl options for the text on the trigger. Default: long date. */
  formatOptions?: Intl.DateTimeFormatOptions;
}

/**
 * The props may still change in a minor release.
 *
 * @beta
 */
export interface DateRangePickerProps extends PickerBaseProps {
  value?: DateRange;
  defaultValue?: DateRange;
  /** Called once the range is complete, or with both ends `null` when cleared. */
  onValueChange?: (value: DateRange) => void;
  clearable?: boolean;
  formatOptions?: Intl.DateTimeFormatOptions;
}

export interface DateTimePickerProps extends PickerBaseProps {
  /** Controlled date and time (local), `null` for none. */
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (value: Date | null) => void;
  clearable?: boolean;
  /** Minutes the minute segment moves by. Default `1`. */
  minuteStep?: number;
  /** Force a 12-hour clock (`true`) or a 24-hour clock (`false`). Defaults to the locale's. */
  hour12?: boolean;
  /** Intl options for the text on the trigger. Default: medium date and short time. */
  formatOptions?: Intl.DateTimeFormatOptions;
}
