// packages/react/src/components/Rating/Rating.tsx
import * as React from "react";
import { createRadioGroup } from "@mild-ui/primitives/radio-group";
import type { RatingProps } from "../../types";
import { cn } from "../../utils";
import {
  defaultRatingItemLabel,
  defaultRatingValueLabel,
  ratingVariants,
} from "../../utils/rating";
import { useMachine } from "../../hooks/useMachine";
import { StarIcon } from "../icons";

const DEFAULT_COUNT = 5;

function clampValue(value: number, count: number): number {
  return Math.min(Math.max(Math.round(value), 0), count);
}

/**
 * Star rating. Interactive ratings are a radio group (arrow keys move and select, one tab stop),
 * driven by `@mild-ui/primitives/radio-group`; a `readOnly` rating is a single `role="img"`.
 * Name the group with `aria-label` or `aria-labelledby`.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/radio/
 */
const Rating = React.forwardRef<HTMLDivElement, RatingProps>((props, ref) => {
  const {
    value: valueProp,
    defaultValue = 0,
    onValueChange,
    count = DEFAULT_COUNT,
    size = "md",
    readOnly = false,
    disabled = false,
    invalid = false,
    name,
    getItemLabel = defaultRatingItemLabel,
    getValueLabel = defaultRatingValueLabel,
    className,
    ...rest
  } = props;

  const isControlled = valueProp !== undefined;
  const [internal, setInternal] = React.useState(defaultValue);
  const value = clampValue(isControlled ? valueProp : internal, count);
  const interactive = !readOnly && !disabled;

  const machine = useMachine(
    (element: HTMLDivElement, options) => createRadioGroup({ element, ...options }),
    {
      value: value > 0 ? String(value) : null,
      onChange: (next: string) => {
        if (!isControlled) setInternal(Number(next));
        onValueChange?.(Number(next));
      },
    },
    (instance, options) => instance.setValue(options.value),
    [count],
  );

  const composedRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      if (interactive) machine.ref(element);
      if (typeof ref === "function") ref(element);
      else if (ref) ref.current = element;
    },
    [interactive, machine, ref],
  );

  const stars = Array.from({ length: count }, (_, index) => index + 1);
  const tabStop = value > 0 ? value : 1;

  return (
    <div
      ref={composedRef}
      className={ratingVariants({ size, className })}
      role={readOnly ? "img" : "radiogroup"}
      aria-label={readOnly ? getValueLabel(value, count) : undefined}
      aria-invalid={invalid || undefined}
      aria-disabled={disabled || undefined}
      data-readonly={readOnly ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      {...rest}
    >
      {stars.map((star) =>
        readOnly ? (
          <span
            key={star}
            className="mild-rating__item"
            data-filled={star <= value ? "" : undefined}
            aria-hidden="true"
          >
            <StarIcon />
          </span>
        ) : (
          <span
            key={star}
            role="radio"
            data-value={star}
            aria-label={getItemLabel(star, count)}
            aria-checked={star === value}
            aria-disabled={disabled || undefined}
            tabIndex={interactive && star === tabStop ? 0 : -1}
            className={cn("mild-rating__item")}
            data-filled={star <= value ? "" : undefined}
          >
            <StarIcon />
          </span>
        ),
      )}
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  );
});

Rating.displayName = "Rating";

export { Rating };
