// TimePicker types
import type * as React from "react";
import type { Size } from "./common";

export interface TimePickerProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange"
> {
  /** Controlled time as 24-hour `HH:mm` text, `null` for none. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with `HH:mm` (24-hour, whatever the display), or `null` when cleared. */
  onValueChange?: (value: string | null) => void;
  /** Locale of the clock and the labels. Default `"en-US"` (12-hour); `"id-ID"` is 24-hour. */
  locale?: string;
  /** Force a 12-hour clock (`true`) or a 24-hour clock (`false`). Defaults to the locale's. */
  hour12?: boolean;
  /** Minutes the minute segment moves by. Default `1`. */
  minuteStep?: number;
  /** Earliest time, `HH:mm`. */
  min?: string;
  /** Latest time, `HH:mm`. */
  max?: string;
  size?: Size;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  /** Submits `HH:mm` through a hidden input with this name. */
  name?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}
