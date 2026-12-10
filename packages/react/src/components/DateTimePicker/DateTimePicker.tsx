"use client";

// packages/react/src/components/DateTimePicker/DateTimePicker.tsx
//
// An instant picked as a date and a time on the clock of a time zone: a DatePicker, a
// TimePicker and the zone's name. The conversions between the instant and the zone's wall clock
// (`zonedDateTime`, `toInstant`, daylight-saving gaps and overlaps included) come from
// `@mild-ui/primitives/calendar`; this file keeps the two parts and maps props.
import * as React from "react";
import {
  parseISODate,
  runtimeTimeZone,
  timeZoneOffsetLabel,
  toISODate,
  toInstant,
  zonedDateTime,
} from "@mild-ui/primitives/calendar";
import { formatTime, parseTime } from "@mild-ui/primitives/time-field";
import type { DateTimePickerCoreProps } from "../../types";
import { cn } from "../../utils";
import { useControllableState } from "../../hooks/useControllableState";
import { useHydrated } from "../../hooks/useHydrated";
import { DatePicker } from "../DatePicker";
import { TimePicker } from "../TimePicker";

export interface DateTimePickerProps
  extends
    DateTimePickerCoreProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Class names for the inner parts. */
  ui?: { date?: string; time?: string; zone?: string };
}

interface Parts {
  date: string | null;
  time: string | null;
}

function toParts(value: Date | null, timeZone: string): Parts {
  if (!value || Number.isNaN(value.getTime())) return { date: null, time: null };
  const zoned = zonedDateTime(value.getTime(), timeZone);
  return { date: toISODate(zoned.date), time: formatTime(zoned.time) };
}

/** The instant of a date and a time (00:00 while there is none) in `timeZone`. */
function toValue({ date, time }: Parts, timeZone: string): number | null {
  const day = parseISODate(date);
  return day ? toInstant(day, parseTime(time) ?? { hour: 0, minute: 0 }, timeZone) : null;
}

/**
 * A date and a time in a time zone: a group named by `label` ("Date and time") of a date field
 * with its calendar, an hour and a minute, and the zone ("Asia/Jakarta (GMT+7)"). The value is an
 * instant (`Date`): the picked date and time on `timeZone`'s clock, so the same value shows
 * 09:30 in Jakarta and 21:30 the day before in New York. While the time is empty it is the start
 * of the day; with no date it is `null`. A time that does not exist there (02:30 on the night New
 * York springs ahead) becomes the one just after the gap (03:30). The time runs from `minTime`
 * to `maxTime` (default 00:00 to 12:00, like the TimePicker; `maxTime="23:59"` for the whole
 * day). Controlled through `value` + `onValueChange`, or uncontrolled with `defaultValue`.
 * Other props go to the group.
 */
export const DateTimePicker = React.forwardRef<HTMLDivElement, DateTimePickerProps>(
  (
    {
      value,
      defaultValue = null,
      onValueChange,
      timeZone,
      locale,
      min,
      max,
      isDateDisabled,
      label = "Date and time",
      dateLabel = "Date",
      timeLabel = "Time",
      minTime,
      maxTime,
      minuteStep = 1,
      disabled = false,
      readOnly = false,
      invalid = false,
      size = "md",
      name,
      className,
      ui,
      ...rest
    },
    ref,
  ) => {
    const [current, setCurrent] = useControllableState<Date | null>(
      value,
      defaultValue,
      onValueChange,
    );
    const hydrated = useHydrated();
    const zone = timeZone ?? (hydrated ? runtimeTimeZone() : "UTC");
    const instant = current && !Number.isNaN(current.getTime()) ? current.getTime() : null;
    const zoneId = `${React.useId()}-zone`;

    // The parts may say more than the value (a date with the time still empty): kept here, with
    // the instant and zone they were made for. A new value or zone from outside remakes them.
    const [state, setState] = React.useState(() => ({
      parts: toParts(current, zone),
      instant,
      zone,
    }));
    if (state.instant !== instant || state.zone !== zone) {
      setState({ parts: toParts(current, zone), instant, zone });
    }

    function change(parts: Parts): void {
      const next = toValue(parts, zone);
      // A time that does not exist there (a daylight-saving gap) shows as the one it became.
      const shown = next !== null && parts.time !== null ? toParts(new Date(next), zone) : parts;
      setState({ parts: shown, instant: next, zone });
      if (next !== instant) setCurrent(next === null ? null : new Date(next));
    }

    const { parts } = state;
    return (
      <div
        ref={ref}
        role="group"
        aria-label={label}
        aria-describedby={zoneId}
        className={cn("mild-date-time-picker", `mild-date-time-picker--${size}`, className)}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        {...rest}
      >
        <DatePicker
          aria-label={dateLabel}
          value={parts.date}
          onValueChange={(date) => change({ ...parts, date })}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          locale={locale}
          timeZone={zone}
          disabled={disabled}
          readOnly={readOnly}
          invalid={invalid}
          size={size}
          ui={{ root: cn("mild-date-time-picker__date", ui?.date) }}
        />
        <TimePicker
          label={timeLabel}
          min={minTime}
          max={maxTime}
          value={parts.time}
          onValueChange={(time) => change({ ...parts, time })}
          minuteStep={minuteStep}
          disabled={disabled}
          readOnly={readOnly}
          invalid={invalid}
          size={size}
          className={cn("mild-date-time-picker__time", ui?.time)}
        />
        <span id={zoneId} className={cn("mild-date-time-picker__zone", ui?.zone)}>
          {`${zone} (${timeZoneOffsetLabel(zone, instant ?? Date.now())})`}
        </span>
        {name !== undefined && (
          <input
            type="hidden"
            name={name}
            value={instant === null ? "" : new Date(instant).toISOString()}
          />
        )}
      </div>
    );
  },
);
DateTimePicker.displayName = "DateTimePicker";
