"use client";

// packages/react/src/components/NumberInput/NumberInput.tsx
//
// A number field: a text input with role="spinbutton". Behaviour (the arrow / Page / Home / End
// keys, the increase and decrease buttons, clamping, reading and writing the text in the locale
// with `@mild-ui/primitives/intl`) comes from `@mild-ui/primitives/number-input`; this file
// renders the field and maps props. The primitive owns the input's text, so the input is
// uncontrolled; the number is reported through `onValueChange`.
import * as React from "react";
import { createNumberInput } from "@mild-ui/primitives/number-input";
import { formatNumber } from "@mild-ui/primitives/intl";
import type { NumberInputCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { ChevronDownIcon, ChevronUpIcon } from "../icons";

export interface NumberInputProps
  extends
    NumberInputCoreProps,
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      "defaultValue" | "value" | "onChange" | "size" | "type" | "min" | "max" | "step"
    > {
  /** Class names for the inner parts. */
  ui?: { root?: string; button?: string };
}

/**
 * A number field (`role="spinbutton"`): ArrowUp / ArrowDown change it by `step`, PageUp /
 * PageDown by ten steps, Home / End go to `min` / `max`; the buttons step too. The text is read
 * and written in `locale` (in "id-ID", "1.500" is fifteen hundred), clamped, and formatted with
 * `formatOptions` when the field is left. `value` is a number or `null` (empty). Other props go
 * to the input (`aria-label`, `placeholder`, `id`, ...).
 */
export const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      value,
      defaultValue = null,
      onValueChange,
      min,
      max,
      step = 1,
      largeStep = 10,
      locale,
      formatOptions,
      disabled = false,
      readOnly = false,
      invalid = false,
      size = "md",
      hideStepper = false,
      name,
      className,
      ui,
      ...rest
    },
    ref,
  ) => {
    const [current, setCurrent] = useControllableState<number | null>(
      value,
      defaultValue,
      onValueChange,
    );
    // Bound to the wrapper, whose ref is set after its children's: the input and the buttons
    // are all there when the primitive starts.
    const machine = useMachine(
      (root: HTMLDivElement, options) =>
        createNumberInput({
          input: root.querySelector<HTMLInputElement>(".mild-number-input__field")!,
          increment: root.querySelector<HTMLElement>("[data-increment]"),
          decrement: root.querySelector<HTMLElement>("[data-decrement]"),
          ...options,
        }),
      {
        value: current,
        min,
        max,
        step,
        largeStep,
        locale,
        formatOptions,
        disabled,
        readOnly,
        onChange: setCurrent,
      },
      undefined,
      [hideStepper],
    );

    useIsomorphicLayoutEffect(() => {
      const instance = machine.instance.current;
      if (!instance) return;
      instance.setOptions({ min, max, step, largeStep, locale, formatOptions, disabled, readOnly });
      instance.setValue(current);
    });

    const text =
      current === null
        ? ""
        : formatNumber(current, { ...(formatOptions ?? { maximumFractionDigits: 20 }), locale });
    const atMax = current !== null && max !== undefined && current >= max;
    const atMin = current !== null && min !== undefined && current <= min;

    return (
      <div
        ref={machine.ref}
        className={cn("mild-number-input", `mild-number-input--${size}`, ui?.root)}
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
      >
        <input
          ref={ref}
          type="text"
          // The primitive keeps these up to date; rendered too for the server markup.
          role="spinbutton"
          inputMode="decimal"
          autoComplete="off"
          defaultValue={text}
          aria-valuenow={current ?? undefined}
          aria-valuetext={current === null ? undefined : text}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          readOnly={readOnly}
          className={cn("mild-number-input__field", className)}
          {...rest}
        />
        {!hideStepper && (
          <div className="mild-number-input__stepper">
            <button
              type="button"
              data-increment=""
              tabIndex={-1}
              aria-label="Increase"
              aria-disabled={disabled || readOnly || atMax || undefined}
              className={cn("mild-number-input__button", ui?.button)}
            >
              <ChevronUpIcon />
            </button>
            <button
              type="button"
              data-decrement=""
              tabIndex={-1}
              aria-label="Decrease"
              aria-disabled={disabled || readOnly || atMin || undefined}
              className={cn("mild-number-input__button", ui?.button)}
            >
              <ChevronDownIcon />
            </button>
          </div>
        )}
        {name !== undefined && <input type="hidden" name={name} value={current ?? ""} />}
      </div>
    );
  },
);
NumberInput.displayName = "NumberInput";
