// packages/vue/src/types/date-picker.ts
import type { CalendarLabels } from "@mild-ui/primitives/calendar";
import type { CalendarSharedOptions, DateRange } from "./calendar";
import type { Size } from "./common";

/** What the three pickers share: the trigger, the popup and the form wiring. */
export interface PickerBaseProps extends CalendarSharedOptions {
  size?: Size;
  /** Text shown while nothing is picked. */
  placeholder?: string;
  disabled?: boolean;
  /** Marks the trigger invalid (`data-invalid` and error styling). Describe the problem with `aria-describedby`. */
  invalid?: boolean;
  /** Submits the value as ISO text through a hidden input with this name. */
  name?: string;
  /** Accessible name of the trigger; also the dialog's name. */
  ariaLabel?: string;
  /** Id of the element that labels the trigger. */
  ariaLabelledby?: string;
  /** Id of the element that describes the trigger, e.g. a hint or an error message. */
  ariaDescribedby?: string;
  /** Open state when uncontrolled. */
  defaultOpen?: boolean;
  /** `v-model:open`: controlled open state. */
  open?: boolean;
  /** Control labels; defaults follow `locale` (English, Indonesian). */
  labels?: Partial<CalendarLabels>;
  /** Class of the trigger button. `class` goes to the wrapper. */
  triggerClass?: string;
  /** Shows a button that clears the value. Default `false`. */
  clearable?: boolean;
}

export interface DatePickerProps extends PickerBaseProps {
  /** `v-model`: the chosen day, `null` for none. */
  modelValue?: Date | null;
  defaultValue?: Date | null;
  /** Intl options for the text on the trigger. Default: long date. */
  formatOptions?: Intl.DateTimeFormatOptions;
}

/**
 * The props may still change in a minor release.
 *
 * @beta
 */
export interface DateRangePickerProps extends PickerBaseProps {
  /** `v-model`: the chosen range. It updates once the range is complete, or when cleared. */
  modelValue?: DateRange;
  defaultValue?: DateRange;
  formatOptions?: Intl.DateTimeFormatOptions;
}

export interface DateTimePickerProps extends PickerBaseProps {
  /** `v-model`: the chosen date and time (local), `null` for none. */
  modelValue?: Date | null;
  defaultValue?: Date | null;
  /** Minutes the minute segment moves by. Default `1`. */
  minuteStep?: number;
  /** Force a 12-hour clock (`true`) or a 24-hour clock (`false`). Defaults to the locale's. */
  hour12?: boolean;
  /** Intl options for the text on the trigger. Default: medium date and short time. */
  formatOptions?: Intl.DateTimeFormatOptions;
}
