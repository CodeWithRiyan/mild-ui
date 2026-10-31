// packages/react/src/components/TimePicker/TimePicker.tsx
import * as React from "react";
import {
  clampTime,
  displayHour,
  formatIsoTime,
  jumpSegment,
  parseIsoTime,
  periodLabels,
  periodOf,
  stepSegment,
  timeLabels,
  typeDigit,
  usesHour12,
  type TimeConfig,
  type TimeSegment,
  type TimeValue,
} from "@mild-ui/primitives/time";
import type { TimePickerProps } from "../../types";
import { cn } from "../../utils";
import { timePickerVariants } from "../../utils/calendar";

const DEFAULT_LOCALE = "en-US";
const EMPTY_SEGMENT = "––";
const HOUR_12_MAX = 12;
const HOUR_24_MAX = 23;
const MINUTE_MAX = 59;

const pad = (number: number): string => String(number).padStart(2, "0");

interface SegmentSpec {
  segment: TimeSegment;
  min: number;
  max: number;
  now: number | undefined;
  text: string;
  valueText: string;
}

function describeSegments(
  value: TimeValue | null,
  hour12: boolean,
  periods: Record<"am" | "pm", string>,
  emptyLabel: string,
): SegmentSpec[] {
  const hour: SegmentSpec = {
    segment: "hour",
    min: hour12 ? 1 : 0,
    max: hour12 ? HOUR_12_MAX : HOUR_24_MAX,
    now: value ? displayHour(value, hour12) : undefined,
    text: value ? pad(displayHour(value, hour12)) : EMPTY_SEGMENT,
    valueText: value ? String(displayHour(value, hour12)) : emptyLabel,
  };
  const minute: SegmentSpec = {
    segment: "minute",
    min: 0,
    max: MINUTE_MAX,
    now: value?.minute,
    text: value ? pad(value.minute) : EMPTY_SEGMENT,
    valueText: value ? pad(value.minute) : emptyLabel,
  };
  if (!hour12) return [hour, minute];
  const period = value ? periodOf(value) : null;
  const periodSpec: SegmentSpec = {
    segment: "period",
    min: 0,
    max: 1,
    now: period ? (period === "am" ? 0 : 1) : undefined,
    text: period ? periods[period] : EMPTY_SEGMENT,
    valueText: period ? periods[period] : emptyLabel,
  };
  return [hour, minute, periodSpec];
}

/**
 * A time field made of segments: hour, minute and (on a 12-hour clock) AM/PM. Each segment is a
 * spinbutton: ArrowUp/ArrowDown step it, PageUp/PageDown step ten, Home/End jump to its ends, digits
 * type into it and Left/Right move between segments. Backspace clears the time. The value is
 * `HH:mm` text in the 24-hour clock whatever the display, which is what forms and APIs want.
 *
 * `locale` picks the clock (`en-US` is 12-hour, `id-ID` 24-hour) and the segment names; `hour12`
 * overrides the clock. Logic lives in `@mild-ui/primitives/time`.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/
 */
const TimePicker = React.forwardRef<HTMLDivElement, TimePickerProps>((props, ref) => {
  const {
    value: valueProp,
    defaultValue = null,
    onValueChange,
    locale = DEFAULT_LOCALE,
    hour12: hour12Prop,
    minuteStep = 1,
    min,
    max,
    size = "md",
    disabled = false,
    readOnly = false,
    invalid = false,
    name,
    className,
    ...rest
  } = props;

  const isControlled = valueProp !== undefined;
  const [internal, setInternal] = React.useState(defaultValue);
  const text = isControlled ? valueProp : internal;
  const value = text ? parseIsoTime(text) : null;

  const hour12 = hour12Prop ?? usesHour12(locale);
  const config: TimeConfig = {
    hour12,
    minuteStep,
    min: min ? parseIsoTime(min) : null,
    max: max ? parseIsoTime(max) : null,
  };
  const labels = timeLabels(locale);
  const segments = describeSegments(value, hour12, periodLabels(locale), labels.empty);
  const refs = React.useRef(new Map<TimeSegment, HTMLElement>());
  const buffer = React.useRef("");

  const commit = (next: TimeValue | null): void => {
    const nextText = next ? formatIsoTime(clampTime(next, config.min, config.max)) : null;
    if (!isControlled) setInternal(nextText);
    onValueChange?.(nextText);
  };

  const focusSibling = (segment: TimeSegment, offset: number): void => {
    const order = segments.map((spec) => spec.segment);
    const target = order[order.indexOf(segment) + offset];
    if (target) refs.current.get(target)?.focus();
  };

  const handleKeyDown = (segment: TimeSegment, event: React.KeyboardEvent): void => {
    if (disabled || readOnly || event.ctrlKey || event.metaKey || event.altKey) return;
    const { key } = event;
    const direction = key === "ArrowUp" || key === "PageUp" ? 1 : -1;
    if (key === "ArrowLeft" || key === "ArrowRight") {
      buffer.current = "";
      focusSibling(segment, key === "ArrowRight" ? 1 : -1);
    } else if (key === "ArrowUp" || key === "ArrowDown" || key === "PageUp" || key === "PageDown") {
      buffer.current = "";
      commit(stepSegment(value, segment, direction, config, key.startsWith("Page")));
    } else if (key === "Home" || key === "End") {
      commit(jumpSegment(value, segment, key === "Home" ? "start" : "end", config));
    } else if (key === "Backspace" || key === "Delete") {
      buffer.current = "";
      commit(null);
    } else if (key.length === 1 && key !== " ") {
      const typed = typeDigit(value, buffer.current, segment, key, config);
      buffer.current = typed.buffer;
      if (typed.value !== value) commit(typed.value);
      if (typed.done) focusSibling(segment, 1);
    } else {
      return;
    }
    event.preventDefault();
  };

  return (
    <div
      ref={ref}
      role="group"
      className={cn(timePickerVariants({ size, invalid, disabled }), className)}
      data-invalid={invalid ? "" : undefined}
      aria-disabled={disabled || undefined}
      aria-label={rest["aria-label"] ?? (rest["aria-labelledby"] ? undefined : labels.time)}
      {...rest}
    >
      {segments.map((spec, index) => (
        <React.Fragment key={spec.segment}>
          {index === 1 && <span aria-hidden="true">:</span>}
          <span
            ref={(element) => {
              if (element) refs.current.set(spec.segment, element);
              else refs.current.delete(spec.segment);
            }}
            role="spinbutton"
            className="mild-time-picker__segment"
            tabIndex={disabled ? -1 : 0}
            aria-label={labels[spec.segment]}
            aria-valuemin={spec.min}
            aria-valuemax={spec.max}
            aria-valuenow={spec.now}
            aria-valuetext={spec.valueText}
            aria-invalid={invalid || undefined}
            aria-readonly={readOnly || undefined}
            aria-disabled={disabled || undefined}
            data-segment={spec.segment}
            data-empty={spec.now === undefined ? "" : undefined}
            onKeyDown={(event) => handleKeyDown(spec.segment, event)}
            onBlur={() => {
              buffer.current = "";
            }}
          >
            {spec.text}
          </span>
        </React.Fragment>
      ))}
      {name && <input type="hidden" name={name} value={text ?? ""} />}
    </div>
  );
});

TimePicker.displayName = "TimePicker";

export { TimePicker };
