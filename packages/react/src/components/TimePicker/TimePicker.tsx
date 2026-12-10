"use client";

// packages/react/src/components/TimePicker/TimePicker.tsx
//
// A time of day: an hour and a minute segment (spinbuttons), and a button that opens a list of
// the hours and the minutes in a popover. Behaviour of the segments (the arrow, Page, Home / End
// and Backspace keys, typed digits that move on, min / max with the minute locked when only one
// is possible) comes from `@mild-ui/primitives/time-field`; the two lists are
// `@mild-ui/primitives/listbox`es in a Popover. This file renders the text and maps props.
import * as React from "react";
import {
  createTimeField,
  formatTime,
  isTimeInRange,
  pad2,
  parseTime,
  settleTime,
  timeRanges,
  type TimeOfDay,
  type TimeSegments,
} from "@mild-ui/primitives/time-field";
import { createListbox } from "@mild-ui/primitives/listbox";
import type { TimePickerCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { assignRef } from "../../utils/refs";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover";
import { ClockIcon } from "../icons";

export interface TimePickerProps
  extends
    TimePickerCoreProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Class names for the inner parts. */
  ui?: { segment?: string; separator?: string; trigger?: string; popover?: string };
}

const toSegments = (value: string | null): TimeSegments =>
  parseTime(value) ?? { hour: null, minute: null };

/** "HH:mm" once both segments are set, else `null`. */
const toValue = ({ hour, minute }: TimeSegments): string | null =>
  hour === null || minute === null ? null : formatTime({ hour, minute });

const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);

interface TimeColumnProps {
  label: string;
  values: number[];
  selected: number | null;
  isDisabled: (value: number) => boolean;
  onPick: (value: number) => void;
  onEscape: () => void;
  listRef: React.RefObject<HTMLUListElement | null>;
}

/** One list of the popover (the hours, or the minutes): an APG listbox, Enter or a click picks. */
function TimeColumn({
  label,
  values,
  selected,
  isDisabled,
  onPick,
  onEscape,
  listRef,
}: TimeColumnProps): React.ReactElement {
  const labelId = `${React.useId()}-label`;
  const selectedText = selected === null ? null : pad2(selected);
  const machine = useMachine(
    (element: HTMLUListElement, options) => createListbox({ element, ...options }),
    {
      value: selectedText,
      selectionFollowsFocus: false,
      onChange: (value: string) => onPick(Number(value)),
      onEscape: () => onEscape(),
    },
  );

  useIsomorphicLayoutEffect(() => {
    const instance = machine.instance.current;
    if (!instance) return;
    // The value first: an active option that became disabled falls back to the selected one.
    instance.setValue(selectedText);
    instance.refresh();
  });

  const composedRef = React.useCallback(
    (element: HTMLUListElement | null) => {
      machine.ref(element);
      assignRef(listRef, element);
    },
    [machine, listRef],
  );

  return (
    <div className="mild-time-picker__column">
      <div id={labelId} className="mild-time-picker__column-label">
        {label}
      </div>
      <ul
        ref={composedRef}
        role="listbox"
        tabIndex={0}
        aria-labelledby={labelId}
        className="mild-time-picker__list"
      >
        {values.map((value) => (
          <li
            key={value}
            role="option"
            data-value={pad2(value)}
            aria-selected={value === selected}
            aria-disabled={isDisabled(value) || undefined}
            className="mild-time-picker__option"
          >
            {pad2(value)}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * A time of day, 24-hour: a group named by `label` ("Time") of an hour and a minute
 * spinbutton, and a button that opens the list of hours and minutes. By default the time runs
 * from 00:00 to 12:00 (`min`, `max`): the hours go to 12, and at 12 the minutes are 00 only
 * (the minute is set to 00 and locked, so 12:59 cannot be picked). ArrowUp / ArrowDown change
 * the focused segment (the minute by `minuteStep`), ArrowLeft / ArrowRight move between them,
 * typing "9" or "1" "1" sets the hour and moves on, Backspace empties it. In the list, picking
 * an hour moves to the minutes, picking a minute closes it. The value is "HH:mm" once both are
 * set, else `null`. Controlled through `value` + `onValueChange`, or uncontrolled with
 * `defaultValue`.
 */
export const TimePicker = React.forwardRef<HTMLDivElement, TimePickerProps>(
  (
    {
      value,
      defaultValue = null,
      onValueChange,
      label = "Time",
      min = "00:00",
      max = "12:00",
      minuteStep = 1,
      open,
      defaultOpen = false,
      onOpenChange,
      buttonLabel = "Choose time",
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
    const [current, setCurrent] = useControllableState<string | null>(
      value,
      defaultValue,
      onValueChange,
    );
    const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
    const earliest: TimeOfDay = parseTime(min) ?? { hour: 0, minute: 0 };
    const latest: TimeOfDay = parseTime(max) ?? { hour: 23, minute: 59 };
    // The segments may be half set (an hour, no minute yet): kept here, the value follows.
    const [segments, setSegments] = React.useState(() => toSegments(current));
    const [seen, setSeen] = React.useState(current);
    if (seen !== current) {
      setSeen(current);
      if (current !== toValue(segments)) setSegments(toSegments(current));
    }
    const hours = React.useRef<HTMLUListElement>(null);
    const minutes = React.useRef<HTMLUListElement>(null);

    function change(next: TimeSegments): void {
      setSegments(next);
      const nextValue = toValue(next);
      if (nextValue !== current) setCurrent(nextValue);
    }

    const machine = useMachine(
      (element: HTMLDivElement, options) => createTimeField({ element, ...options }),
      {
        value: segments,
        minuteStep,
        disabled,
        readOnly,
        min: earliest,
        max: latest,
        onChange: change,
      },
    );

    useIsomorphicLayoutEffect(() => {
      const instance = machine.instance.current;
      if (!instance) return;
      instance.setOptions({ minuteStep, disabled, readOnly, min: earliest, max: latest });
      instance.setValue(segments);
    });

    const composedRef = React.useCallback(
      (element: HTMLDivElement | null) => {
        machine.ref(element);
        assignRef(ref, element);
      },
      [machine, ref],
    );

    const ranges = timeRanges(segments.hour, earliest, latest);
    const minuteLocked = segments.hour !== null && ranges.minute.min === ranges.minute.max;
    const complete = toValue(segments);
    // A value from outside the range (a parent's, a default) is shown, and marked invalid.
    const outOfRange = complete !== null && !isTimeInRange(parseTime(complete)!, earliest, latest);
    const isInvalid = invalid || outOfRange;

    const segment = (part: "hour" | "minute", segmentLabel: string) => {
      const number = segments[part];
      return (
        <span
          data-segment={part}
          // The primitive keeps these up to date; rendered too for the server markup.
          role="spinbutton"
          tabIndex={disabled ? -1 : 0}
          aria-label={segmentLabel}
          aria-valuemin={ranges[part].min}
          aria-valuemax={ranges[part].max}
          aria-valuenow={number ?? undefined}
          aria-valuetext={number === null ? "Empty" : pad2(number)}
          aria-disabled={disabled || undefined}
          aria-readonly={readOnly || (part === "minute" && minuteLocked) || undefined}
          aria-invalid={isInvalid || undefined}
          data-placeholder={number === null ? "" : undefined}
          className={cn("mild-time-picker__segment", ui?.segment)}
        >
          {pad2(number)}
        </span>
      );
    };

    return (
      <div
        ref={composedRef}
        role="group"
        aria-label={label}
        className={cn("mild-time-picker", `mild-time-picker--${size}`, className)}
        data-invalid={isInvalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        {...rest}
      >
        {segment("hour", "Hour")}
        <span className={cn("mild-time-picker__separator", ui?.separator)} aria-hidden="true">
          :
        </span>
        {segment("minute", "Minute")}
        <Popover open={isOpen} onOpenChange={setOpen} placement="bottom-end" trapFocus>
          <PopoverTrigger>
            <button
              type="button"
              aria-label={buttonLabel}
              disabled={disabled || readOnly}
              className={cn("mild-time-picker__trigger", ui?.trigger)}
            >
              <ClockIcon />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className={cn("mild-time-picker__popover", ui?.popover)}
            initialFocusRef={hours}
          >
            <TimeColumn
              label="Hours"
              values={range(ranges.hour.min, ranges.hour.max)}
              selected={segments.hour}
              isDisabled={() => false}
              listRef={hours}
              onEscape={() => setOpen(false)}
              onPick={(hour) => {
                change(settleTime({ ...segments, hour }, earliest, latest));
                minutes.current?.focus();
              }}
            />
            <TimeColumn
              label="Minutes"
              values={range(0, 59)}
              selected={segments.minute}
              isDisabled={(minute) => minute < ranges.minute.min || minute > ranges.minute.max}
              listRef={minutes}
              onEscape={() => setOpen(false)}
              onPick={(minute) => {
                change(settleTime({ ...segments, minute }, earliest, latest));
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
        {name !== undefined && <input type="hidden" name={name} value={current ?? ""} />}
      </div>
    );
  },
);
TimePicker.displayName = "TimePicker";
