// packages/react/src/components/DatePicker/useDateField.ts
// Internal: the text of a date field (DatePicker, DateRangePicker). It shows the value in the
// locale and lets the user type; the text is read when the field is left or on Enter.
import * as React from "react";
import {
  formatPlainDate,
  isDateUnavailable,
  parseISODate,
  parsePlainDate,
  toISODate,
  type DateConstraints,
} from "@mild-ui/primitives/calendar";

export interface DateField {
  text: string;
  /** The typed text is not a date that can be picked. */
  invalid: boolean;
  setText: (text: string) => void;
  /** Reads the text: a date (ISO) or `null` (empty) to commit, or `undefined` (not a date). */
  read: () => string | null | undefined;
  /** Shows a picked date's text. */
  show: (iso: string | null) => void;
}

/** The text field of an ISO date `value`, written and read in `locale`. */
export function useDateField(
  value: string | null,
  locale: string | undefined,
  constraints: DateConstraints,
): DateField {
  const format = (iso: string | null) => {
    const date = parseISODate(iso);
    return date ? formatPlainDate(date, locale) : "";
  };
  const formatted = format(value);
  const [text, setText] = React.useState(formatted);
  const [invalid, setInvalid] = React.useState(false);
  // A new value (picked, or from the parent) or locale rewrites the text.
  const [shown, setShown] = React.useState(formatted);
  if (shown !== formatted) {
    setShown(formatted);
    setText(formatted);
    setInvalid(false);
  }

  return {
    text,
    invalid,
    setText,
    read: () => {
      if (!text.trim()) {
        setInvalid(false);
        return null;
      }
      const date = parsePlainDate(text, locale);
      if (!date || isDateUnavailable(date, constraints)) {
        setInvalid(true);
        return undefined;
      }
      setInvalid(false);
      setText(formatPlainDate(date, locale));
      return toISODate(date);
    },
    show: (iso) => {
      setText(format(iso));
      setInvalid(false);
    },
  };
}

/** The focused day of the grid inside `grid`: where focus goes when the calendar opens. */
export function useTabStopRef(
  grid: React.RefObject<HTMLTableElement | null>,
): React.RefObject<HTMLElement | null> {
  return React.useMemo(
    () => ({
      get current() {
        return grid.current?.querySelector<HTMLElement>('[tabindex="0"]') ?? null;
      },
    }),
    [grid],
  );
}
