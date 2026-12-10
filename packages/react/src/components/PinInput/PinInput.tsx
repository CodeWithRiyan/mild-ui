"use client";

// packages/react/src/components/PinInput/PinInput.tsx
//
// A PIN / one-time-code field: one box per character. Behaviour (typing moves forward,
// Backspace on an empty box moves back, paste and autofill spread the code, one-time-code
// autocomplete, the numeric keyboard) comes from `@mild-ui/primitives/pin-input`; this file
// renders the boxes and maps props. The primitive owns the boxes' text (they are uncontrolled);
// the code is reported through `onValueChange` and, once complete, `onComplete`.
import * as React from "react";
import { createPinInput } from "@mild-ui/primitives/pin-input";
import type { PinInputCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { useIsomorphicLayoutEffect } from "../../hooks/useHydrated";
import { useControllableState } from "../../hooks/useControllableState";
import { assignRef } from "../../utils/refs";

export interface PinInputProps
  extends
    PinInputCoreProps,
    Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** Focus the first empty box on mount. */
  autoFocus?: boolean;
  /** Class names for the inner parts. */
  ui?: { field?: string };
}

/**
 * A code of `length` characters (4), one box each, in a group named by `label`
 * ("Verification code"). Typing fills a box and moves to the next, Backspace on an empty box
 * goes back, pasting (or an autofilled code from a text message) fills the boxes. Controlled
 * through `value` + `onValueChange`, or uncontrolled with `defaultValue`.
 */
export const PinInput = React.forwardRef<HTMLDivElement, PinInputProps>(
  (
    {
      value,
      defaultValue = "",
      onValueChange,
      onComplete,
      length = 4,
      type = "numeric",
      mask = false,
      label = "Verification code",
      placeholder,
      disabled = false,
      invalid = false,
      size = "md",
      name,
      autoFocus = false,
      className,
      ui,
      ...rest
    },
    ref,
  ) => {
    const [current, setCurrent] = useControllableState(value, defaultValue, onValueChange);
    // The first code only: after that the primitive owns the boxes (and their data-filled).
    const [initialChars] = React.useState(() => Array.from(current));
    const noun = type === "numeric" ? "Digit" : "Character";

    const machine = useMachine(
      (element: HTMLDivElement, options) => createPinInput({ element, ...options }),
      {
        value: current,
        type,
        disabled,
        onChange: setCurrent,
        onComplete: (code: string) => onComplete?.(code),
      },
      undefined,
      [length, type],
    );

    useIsomorphicLayoutEffect(() => {
      const instance = machine.instance.current;
      if (!instance) return;
      instance.setDisabled(disabled);
      instance.setValue(current);
    });

    React.useEffect(() => {
      if (autoFocus) machine.instance.current?.focus();
      // Only on mount.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const composedRef = React.useCallback(
      (element: HTMLDivElement | null) => {
        machine.ref(element);
        assignRef(ref, element);
      },
      [machine, ref],
    );

    return (
      <div
        ref={composedRef}
        role="group"
        aria-label={label}
        data-invalid={invalid ? "" : undefined}
        className={cn("mild-pin-input", `mild-pin-input--${size}`, className)}
        {...rest}
      >
        {Array.from({ length }, (_, index) => (
          <input
            // Boxes are positions: never reordered.
            key={index}
            type={mask ? "password" : "text"}
            // The primitive sets these too; rendered for the server markup.
            inputMode={type === "numeric" ? "numeric" : "text"}
            autoComplete="one-time-code"
            aria-label={`${noun} ${index + 1} of ${length}`}
            aria-invalid={invalid || undefined}
            defaultValue={initialChars[index] ?? ""}
            data-filled={initialChars[index] ? "" : undefined}
            placeholder={placeholder}
            disabled={disabled}
            className={cn("mild-pin-input__field", ui?.field)}
          />
        ))}
        {name !== undefined && <input type="hidden" name={name} value={current} />}
      </div>
    );
  },
);
PinInput.displayName = "PinInput";
