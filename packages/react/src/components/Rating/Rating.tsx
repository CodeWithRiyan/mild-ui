"use client";

// packages/react/src/components/Rating/Rating.tsx
//
// A rating: a radio group of stars. Behaviour (one tab stop, arrow keys that move and check,
// Space) comes from `@mild-ui/primitives/radio-group`; this file renders the stars and maps
// props. Read-only, it is an image of the stars instead (`role="img"`), not a control.
import * as React from "react";
import { createRadioGroup } from "@mild-ui/primitives/radio-group";
import type { RatingCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { assignRef } from "../../utils/refs";
import { StarIcon } from "../icons";

export interface RatingProps
  extends RatingCoreProps, Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** The name of a star. Default: "1 star", "2 stars", ... */
  getStarLabel?: (value: number) => string;
}

const starLabel = (value: number) => (value === 1 ? "1 star" : `${value} stars`);

/**
 * A rating out of `max` stars (5). A radio group: Tab reaches the checked star (or the first),
 * the arrow keys move and check, Space checks the focused star. `readOnly` shows the value as
 * an image ("Rated 3 out of 5"). Controlled through `value` + `onValueChange`, or uncontrolled
 * with `defaultValue`.
 */
export const Rating = React.forwardRef<HTMLDivElement, RatingProps>(
  (
    {
      value,
      defaultValue = 0,
      onValueChange,
      max = 5,
      label = "Rating",
      readOnly = false,
      disabled = false,
      size = "md",
      name,
      getStarLabel = starLabel,
      className,
      ...rest
    },
    ref,
  ) => {
    const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange);
    const [hovered, setHovered] = React.useState<number | null>(null);
    const shown = hovered ?? current;
    const stars = Array.from({ length: max }, (_, index) => index + 1);

    const machine = useMachine(
      (element: HTMLDivElement, options) => createRadioGroup({ element, ...options }),
      {
        value: current > 0 ? String(current) : null,
        onChange: (next: string) => setCurrent(Number(next)),
      },
    );

    useIsomorphicLayoutEffect(() => {
      const instance = machine.instance.current;
      if (!instance) return;
      instance.refresh();
      instance.setValue(current > 0 ? String(current) : null);
    });

    const composedRef = React.useCallback(
      (element: HTMLDivElement | null) => {
        if (!readOnly) machine.ref(element);
        assignRef(ref, element);
      },
      [machine, ref, readOnly],
    );

    const classes = cn(
      "mild-rating",
      `mild-rating--${size}`,
      readOnly && "mild-rating--readonly",
      className,
    );

    if (readOnly) {
      return (
        <div
          ref={composedRef}
          role="img"
          aria-label={`Rated ${current} out of ${max}`}
          className={classes}
          {...rest}
        >
          {stars.map((star) => (
            <span
              key={star}
              className="mild-rating__star"
              data-filled={star <= current ? "" : undefined}
            >
              <StarIcon />
            </span>
          ))}
        </div>
      );
    }

    return (
      // The group's keyboard handling is the primitive's.
      // eslint-disable-next-line jsx-a11y/interactive-supports-focus
      <div
        ref={composedRef}
        role="radiogroup"
        aria-label={label}
        aria-disabled={disabled || undefined}
        className={classes}
        onMouseLeave={() => setHovered(null)}
        {...rest}
      >
        {stars.map((star) => (
          <button
            key={star}
            type="button"
            // The primitive sets aria-checked and tabindex; rendered too for the server markup.
            role="radio"
            aria-checked={star === current}
            tabIndex={star === (current || 1) ? 0 : -1}
            aria-label={getStarLabel(star)}
            data-value={String(star)}
            data-filled={star <= shown ? "" : undefined}
            data-highlighted={hovered !== null && star <= hovered ? "" : undefined}
            disabled={disabled}
            className="mild-rating__star"
            onMouseEnter={() => setHovered(star)}
          >
            <StarIcon />
          </button>
        ))}
        {name !== undefined && <input type="hidden" name={name} value={current} />}
      </div>
    );
  },
);
Rating.displayName = "Rating";
