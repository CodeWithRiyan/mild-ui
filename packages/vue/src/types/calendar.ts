// packages/vue/src/types/calendar.ts
import type {
  CalendarCell,
  CalendarInstance,
  CalendarLabels,
  CalendarState,
  WeekdayName,
} from "@mild-ui/primitives/calendar";
import type { ComputedRef, ShallowRef } from "vue";

export type { CalendarCell, CalendarLabels, WeekdayName };

/** 0 = Sunday ... 6 = Saturday, the same numbering as `Date#getDay`. */
export type FirstDayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/**
 * A chosen range. `end` is `null` while only the first day is picked. Both are local dates at
 * midnight.
 */
export interface DateRange {
  start: Date | null;
  end: Date | null;
}

/** Options shared by `Calendar`, the pickers and the `useCalendar` composable. */
export interface CalendarSharedOptions {
  /** Locale of the month title, weekday names and day labels: `"en-US"`, `"id-ID"`. Default `"en-US"`. */
  locale?: string;
  /** Earliest day that can be picked. Earlier days are shown disabled. */
  min?: Date;
  /** Latest day that can be picked. */
  max?: Date;
  /** Marks individual days as not pickable (weekends, holidays, fully booked days). */
  isDateDisabled?: (date: Date) => boolean;
  /** First column of the grid. Defaults to the locale's: Monday for `id-ID`, Sunday for `en-US`. */
  firstDayOfWeek?: FirstDayOfWeek;
  /** Text direction; it flips the left/right arrow keys. Default `"ltr"`. */
  dir?: "ltr" | "rtl";
  /** The month to show first. Defaults to the selected day, then today. */
  defaultMonth?: Date;
  /** The current day. Defaults to the device's today; set it for deterministic renders. */
  today?: Date;
}

export interface UseCalendarOptions extends CalendarSharedOptions {
  /** `"single"` picks one day, `"range"` picks a start and an end. Default `"single"`. */
  mode?: "single" | "range";
  /** Controlled selection. In single mode only `start` is used. */
  selection?: DateRange;
  /** Initial selection when uncontrolled. */
  defaultSelection?: DateRange;
  /** Called when the user picks a day. In range mode it also fires for the first pick (`end` is `null`). */
  onSelectionChange?: (selection: DateRange) => void;
}

export interface UseCalendarResult {
  /** The framework-free store. Use it for anything the composable does not wrap. */
  calendar: CalendarInstance;
  state: Readonly<ShallowRef<CalendarState>>;
  labels: ComputedRef<CalendarLabels>;
  /** "March 2024". */
  title: ComputedRef<string>;
  /** Column headers, in grid order. */
  weekdays: ComputedRef<WeekdayName[]>;
  /** Six weeks of cells to render. */
  weeks: ComputedRef<CalendarCell[][]>;
  selection: ComputedRef<DateRange>;
  canGoPrevious: ComputedRef<boolean>;
  canGoNext: ComputedRef<boolean>;
  goPrevious: () => void;
  goNext: () => void;
  /** Picks a day; ignored when it is disabled. */
  selectDay: (cell: CalendarCell) => void;
  /** Handles Arrow, PageUp/PageDown and Home/End on the grid. */
  handleGridKeyDown: (event: KeyboardEvent) => void;
  hoverDay: (cell: CalendarCell | null) => void;
}

export interface CalendarProps extends CalendarSharedOptions {
  /** `v-model`: the chosen day, `null` for none. Makes the calendar controlled. */
  modelValue?: Date | null;
  /** Initial day when uncontrolled. */
  defaultValue?: Date | null;
  /** Shows the days of the neighbouring months that fill the first and last week. Default `true`. */
  showOutsideDays?: boolean;
  /** Overrides the "Previous month" / "Next month" button names. */
  labels?: Partial<CalendarLabels>;
}
