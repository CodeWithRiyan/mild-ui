// packages/vue/src/components/Calendar/shared.ts
// Internal helpers of Calendar, DatePicker and DateRangePicker.
import { ref, watch, type Ref } from "vue";
import {
  formatPlainDate,
  isDateUnavailable,
  parseISODate,
  parsePlainDate,
  startOfMonth,
  toISODate,
  type DateConstraints,
  type PlainDate,
} from "@mild-ui/primitives/calendar";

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

export interface DateField {
  text: Ref<string>;
  /** The typed text is not a date that can be picked. */
  invalid: Ref<boolean>;
  /** Reads the text: a date (ISO) or `null` (empty) to commit, or `undefined` (not a date). */
  read: () => string | null | undefined;
  /** Shows a picked date's text. */
  show: (iso: string | null) => void;
}

/**
 * The text field of an ISO date: it shows the value in the locale and lets the user type; the
 * text is read when the field is left or on Enter. A new value or locale rewrites the text.
 */
export function useDateField(
  value: () => string | null,
  locale: () => string | undefined,
  constraints: () => DateConstraints,
): DateField {
  const format = (iso: string | null) => {
    const date = parseISODate(iso);
    return date ? formatPlainDate(date, locale()) : "";
  };
  const text = ref(format(value()));
  const invalid = ref(false);
  watch(
    () => format(value()),
    (formatted) => {
      text.value = formatted;
      invalid.value = false;
    },
  );
  return {
    text,
    invalid,
    read: () => {
      if (!text.value.trim()) {
        invalid.value = false;
        return null;
      }
      const date = parsePlainDate(text.value, locale());
      if (!date || isDateUnavailable(date, constraints())) {
        invalid.value = true;
        return undefined;
      }
      invalid.value = false;
      text.value = formatPlainDate(date, locale());
      return toISODate(date);
    },
    show: (iso) => {
      text.value = format(iso);
      invalid.value = false;
    },
  };
}
