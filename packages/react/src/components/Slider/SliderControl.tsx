// packages/react/src/components/Slider/SliderControl.tsx
// Internal: the rail, range and thumbs shared by Slider and RangeSlider. Not exported.
import * as React from "react";
import { createSlider } from "@mild-ui/primitives/slider";
import type { SliderBaseProps, SliderDirection } from "../../types";
import { cn } from "../../utils";
import { sliderPercent, sliderVariants } from "../../utils/slider";
import { useMachine } from "../../hooks/useMachine";

export interface SliderControlProps extends SliderBaseProps {
  values: readonly number[];
  onValuesChange: (values: number[]) => void;
  onValuesCommit?: (values: number[]) => void;
  /** Accessible name per thumb. */
  thumbLabels: readonly (string | undefined)[];
  /** `aria-labelledby` applied to every thumb. */
  thumbLabelledBy?: string;
}

const THUMB_SELECTOR = "[data-slider-thumb]";

/** The computed text direction; `dir` wins when given. */
function directionOf(element: HTMLElement, dir: SliderDirection | undefined): SliderDirection {
  if (dir) return dir;
  return getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr";
}

function positionStyle(percent: number): React.CSSProperties {
  return { "--mild-slider-position": `${percent}%` } as React.CSSProperties;
}

function rangeStyle(start: number, end: number): React.CSSProperties {
  return {
    "--mild-slider-start": `${start}%`,
    "--mild-slider-end": `${end}%`,
  } as React.CSSProperties;
}

export const SliderControl = React.forwardRef<HTMLDivElement, SliderControlProps>((props, ref) => {
  const {
    values,
    onValuesChange,
    onValuesCommit,
    thumbLabels,
    thumbLabelledBy,
    min = 0,
    max = 100,
    step = 1,
    largeStep,
    size = "md",
    orientation = "horizontal",
    dir,
    disabled = false,
    invalid = false,
    name,
    getValueText,
    className,
    style,
    ...rest
  } = props;

  const machine = useMachine(
    (track: HTMLDivElement, options) =>
      createSlider({
        element: track,
        thumbs: Array.from(track.querySelectorAll<HTMLElement>(THUMB_SELECTOR)),
        ...options,
        dir: directionOf(track, options.dir),
      }),
    {
      values: values as number[],
      min,
      max,
      step,
      largeStep,
      orientation,
      dir,
      disabled,
      onChange: (next: number[]) => onValuesChange(next),
      onChangeEnd: (next: number[]) => onValuesCommit?.(next),
    },
    (instance, options) => {
      const {
        values: nextValues,
        onChange: _onChange,
        onChangeEnd: _onChangeEnd,
        ...settings
      } = options;
      instance.setOptions({ ...settings, dir: directionOf(instance.element, options.dir) });
      instance.setValues(nextValues);
    },
  );

  // The primitive clamps on mount; clamping here keeps server markup and first paint in step.
  const shown = values.map((value) => Math.min(Math.max(value, min), max));
  const percents = shown.map((value) => sliderPercent(value, min, max));
  const rangeStart = values.length > 1 ? (percents[0] ?? 0) : 0;
  const rangeEnd = percents[percents.length - 1] ?? 0;

  return (
    <div
      ref={ref}
      className={cn(sliderVariants({ size }), className)}
      data-orientation={orientation}
      data-disabled={disabled ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      style={style}
      {...rest}
    >
      <div ref={machine.ref} className="mild-slider__track">
        <div className="mild-slider__range" style={rangeStyle(rangeStart, rangeEnd)} />
        {shown.map((value, index) => (
          <span
            key={index}
            data-slider-thumb=""
            className="mild-slider__thumb"
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={thumbLabels[index]}
            aria-labelledby={thumbLabelledBy}
            aria-orientation={orientation}
            aria-valuemin={index > 0 ? shown[index - 1] : min}
            aria-valuemax={index < shown.length - 1 ? shown[index + 1] : max}
            aria-valuenow={value}
            aria-valuetext={getValueText?.(value)}
            aria-disabled={disabled || undefined}
            aria-invalid={invalid || undefined}
            style={positionStyle(percents[index] ?? 0)}
          />
        ))}
      </div>
      {name &&
        shown.map((value, index) => <input key={index} type="hidden" name={name} value={value} />)}
    </div>
  );
});

SliderControl.displayName = "SliderControl";
