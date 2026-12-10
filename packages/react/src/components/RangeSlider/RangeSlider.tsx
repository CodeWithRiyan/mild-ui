"use client";

// packages/react/src/components/RangeSlider/RangeSlider.tsx
//
// Two thumbs on one slider (`@mild-ui/primitives/slider`, the multi-thumb slider pattern): each
// thumb moves like a slider's, but only up to the other one, so they never cross.
import * as React from "react";
import type { RangeSliderCoreProps } from "../../types";
import { cn } from "../../utils";
import { useControllableState } from "../../hooks/useControllableState";
import { SliderFrame } from "../Slider/Slider";

export interface RangeSliderProps
  extends
    RangeSliderCoreProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {}

/**
 * A range between `min` and `max` picked with two thumbs (each a `role="slider"`, named by
 * `thumbLabels`); the group is named by `aria-label` / `aria-labelledby`. The thumbs keep at
 * least `minStepsBetween` steps apart and never cross. Controlled through `value` +
 * `onValueChange`, or uncontrolled with `defaultValue`.
 */
export const RangeSlider = React.forwardRef<HTMLDivElement, RangeSliderProps>(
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
      minStepsBetween = 0,
      orientation = "horizontal",
      size = "md",
      disabled = false,
      getValueText,
      thumbLabels = ["Minimum", "Maximum"],
      name,
      className,
      ...rest
    },
    ref,
  ) => {
    const [current, setCurrent] = useControllableState<[number, number]>(
      value,
      defaultValue ?? [min, max],
      onValueChange,
    );
    return (
      <SliderFrame
        ref={ref}
        role="group"
        values={current}
        onValuesChange={(next) => setCurrent([next[0], next[1]])}
        onValuesCommit={(next) => onValueCommit?.([next[0], next[1]])}
        min={min}
        max={max}
        step={step}
        largeStep={largeStep}
        minStepsBetween={minStepsBetween}
        orientation={orientation}
        size={size}
        disabled={disabled}
        getValueText={(next) => (getValueText ? getValueText(next) : String(next))}
        thumbProps={thumbLabels.map((label) => ({ "aria-label": label }))}
        name={name}
        className={cn("mild-range-slider", className)}
        {...rest}
      />
    );
  },
);
RangeSlider.displayName = "RangeSlider";
