// packages/react/src/components/Slider/Slider.tsx
import * as React from "react";
import type { SliderProps } from "../../types";
import { SliderControl } from "./SliderControl";

/**
 * Single-value slider. Behaviour (`role="slider"`, Arrow, PageUp/PageDown, Home/End and drag)
 * comes from `@mild-ui/primitives/slider`; this component renders and maps props. Give it an
 * accessible name with `aria-label` or `aria-labelledby`: they are applied to the thumb.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/slider/
 */
const Slider = React.forwardRef<HTMLDivElement, SliderProps>((props, ref) => {
  const {
    value,
    defaultValue,
    onValueChange,
    onValueCommit,
    min = 0,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    ...rest
  } = props;
  const isControlled = value !== undefined;
  const [internal, setInternal] = React.useState(defaultValue ?? min);
  const current = isControlled ? value : internal;

  return (
    <SliderControl
      ref={ref}
      {...rest}
      min={min}
      values={[current]}
      thumbLabels={[ariaLabel]}
      thumbLabelledBy={ariaLabelledBy}
      onValuesChange={(next) => {
        const [changed = current] = next;
        if (!isControlled) setInternal(changed);
        onValueChange?.(changed);
      }}
      onValuesCommit={(next) => onValueCommit?.(next[0] ?? current)}
    />
  );
});

Slider.displayName = "Slider";

export { Slider };
