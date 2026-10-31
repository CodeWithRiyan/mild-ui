// packages/react/src/components/RangeSlider/RangeSlider.tsx
import * as React from "react";
import type { RangeSliderProps } from "../../types";
import { SliderControl } from "../Slider/SliderControl";

const DEFAULT_THUMB_LABELS = ["Minimum", "Maximum"] as const;

function asPair(values: readonly number[], fallback: readonly [number, number]): [number, number] {
  return [values[0] ?? fallback[0], values[1] ?? fallback[1]];
}

/**
 * Two-thumb range slider on `@mild-ui/primitives/slider`: the thumbs share one rail and cannot
 * pass each other. The root is a `role="group"`, so `aria-label` / `aria-labelledby` name the
 * pair; each thumb is named by `thumbLabels`.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/
 */
const RangeSlider = React.forwardRef<HTMLDivElement, RangeSliderProps>((props, ref) => {
  const {
    value,
    defaultValue,
    onValueChange,
    onValueCommit,
    thumbLabels = DEFAULT_THUMB_LABELS,
    min = 0,
    max = 100,
    ...rest
  } = props;
  const isControlled = value !== undefined;
  const [internal, setInternal] = React.useState<readonly [number, number]>(
    defaultValue ?? [min, max],
  );
  const current = isControlled ? value : internal;

  return (
    <SliderControl
      ref={ref}
      role="group"
      {...rest}
      min={min}
      max={max}
      values={current}
      thumbLabels={thumbLabels}
      onValuesChange={(next) => {
        const pair = asPair(next, current);
        if (!isControlled) setInternal(pair);
        onValueChange?.(pair);
      }}
      onValuesCommit={(next) => onValueCommit?.(asPair(next, current))}
    />
  );
});

RangeSlider.displayName = "RangeSlider";

export { RangeSlider };
