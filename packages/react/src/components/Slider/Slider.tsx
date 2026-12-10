"use client";

// packages/react/src/components/Slider/Slider.tsx
//
// A slider: behaviour (role="slider" and its aria-value*, min / max / step and clamping, the
// keys, pointer dragging, thumbs that never cross) comes from `@mild-ui/primitives/slider`; this
// file renders the track, the range and the thumbs and maps props. RangeSlider renders the same
// frame with two thumbs.
import * as React from "react";
import { createSlider, percentOf, snapToStep } from "@mild-ui/primitives/slider";
import type { SliderCoreProps, SliderOrientation, ValueInputSize } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { assignRef } from "../../utils/refs";

/** What Slider and RangeSlider have in common (internal: not exported from the package). */
export interface SliderFrameProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange"
> {
  values: number[];
  onValuesChange: (values: number[]) => void;
  onValuesCommit?: (values: number[]) => void;
  min: number;
  max: number;
  step: number;
  largeStep: number;
  minStepsBetween?: number;
  orientation: SliderOrientation;
  size: ValueInputSize;
  disabled: boolean;
  getValueText: (value: number, index: number) => string;
  /** Props of each thumb (its name). */
  thumbProps: Array<React.HTMLAttributes<HTMLSpanElement>>;
  /** Something after the track (the value of a Slider). */
  after?: React.ReactNode;
  name?: string;
}

/** Track, range and thumbs, bound to the slider primitive (internal). */
export const SliderFrame = React.forwardRef<HTMLDivElement, SliderFrameProps>(
  (
    {
      values,
      onValuesChange,
      onValuesCommit,
      min,
      max,
      step,
      largeStep,
      minStepsBetween = 0,
      orientation,
      size,
      disabled,
      getValueText,
      thumbProps,
      after,
      name,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const machine = useMachine(
      (element: HTMLDivElement, options) => createSlider({ element, ...options }),
      {
        values,
        min,
        max,
        step,
        largeStep,
        minStepsBetween,
        orientation,
        disabled,
        getValueText,
        onChange: onValuesChange,
        onCommit: (next: number[]) => onValuesCommit?.(next),
      },
    );

    // After every render the primitive follows the props (not from inside its own callback,
    // where a controlling parent's new value has not arrived yet).
    useIsomorphicLayoutEffect(() => {
      const instance = machine.instance.current;
      if (!instance) return;
      instance.setOptions({
        min,
        max,
        step,
        largeStep,
        minStepsBetween,
        orientation,
        disabled,
        getValueText,
      });
      instance.setValues(values);
    });

    const composedRef = React.useCallback(
      (element: HTMLDivElement | null) => {
        machine.ref(element);
        assignRef(ref, element);
      },
      [machine, ref],
    );

    const shown = values.map((value) => snapToStep(value, min, max, step));
    const percents = shown.map((value) => percentOf(value, min, max));
    const rangeStart = percents.length > 1 ? percents[0] : 0;
    const rangeEnd = percents[percents.length - 1];

    return (
      <div
        ref={composedRef}
        data-orientation={orientation}
        data-disabled={disabled ? "" : undefined}
        className={cn("mild-slider", `mild-slider--${size}`, className)}
        style={
          {
            "--mild-slider-range-start": `${rangeStart}%`,
            "--mild-slider-range-end": `${rangeEnd}%`,
            ...style,
          } as React.CSSProperties
        }
        {...rest}
      >
        <div className="mild-slider__track">
          <div className="mild-slider__range" />
        </div>
        {shown.map((value, index) => {
          // The keys below are stable positions: thumbs are never added or reordered.
          const own = thumbProps[index] ?? {};
          const low = shown.length > 1 && index > 0 ? shown[index - 1] : min;
          const high = shown.length > 1 && index < shown.length - 1 ? shown[index + 1] : max;
          return (
            <span
              key={index}
              // The primitive keeps these up to date; rendered too for the server markup.
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-valuemin={low}
              aria-valuemax={high}
              aria-valuenow={value}
              aria-valuetext={getValueText(value, index)}
              aria-orientation={orientation}
              aria-disabled={disabled || undefined}
              {...own}
              className={cn("mild-slider__thumb", own.className)}
              style={
                { "--mild-slider-thumb-position": `${percents[index]}%` } as React.CSSProperties
              }
            />
          );
        })}
        {after}
        {name !== undefined &&
          shown.map((value, index) => (
            <input key={index} type="hidden" name={name} value={value} />
          ))}
      </div>
    );
  },
);
SliderFrame.displayName = "SliderFrame";

export interface SliderProps
  extends
    SliderCoreProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {}

/**
 * A slider (`role="slider"`) for a value between `min` and `max`, in `step`s. Arrows move one
 * step, PageUp / PageDown ten, Home / End go to the ends; the track can be pressed and
 * dragged. `aria-label` / `aria-labelledby` name the thumb. Controlled through `value` +
 * `onValueChange`, or uncontrolled with `defaultValue`.
 */
export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  (
    {
      value,
      defaultValue,
      onValueChange,
      onValueCommit,
      min = 0,
      max = 100,
      step = 1,
      largeStep = 10,
      orientation = "horizontal",
      size = "md",
      disabled = false,
      getValueText,
      showValue = false,
      name,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      ...rest
    },
    ref,
  ) => {
    const [current, setCurrent] = useControllableState(value, defaultValue ?? min, onValueChange);
    const text = (next: number) => (getValueText ? getValueText(next) : String(next));
    return (
      <SliderFrame
        ref={ref}
        values={[current]}
        onValuesChange={(next) => setCurrent(next[0])}
        onValuesCommit={(next) => onValueCommit?.(next[0])}
        min={min}
        max={max}
        step={step}
        largeStep={largeStep}
        orientation={orientation}
        size={size}
        disabled={disabled}
        getValueText={text}
        thumbProps={[{ "aria-label": ariaLabel, "aria-labelledby": ariaLabelledby }]}
        after={
          showValue ? (
            <span className="mild-slider__value" aria-hidden="true">
              {text(snapToStep(current, min, max, step))}
            </span>
          ) : undefined
        }
        name={name}
        {...rest}
      />
    );
  },
);
Slider.displayName = "Slider";
