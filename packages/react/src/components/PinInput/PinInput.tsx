// packages/react/src/components/PinInput/PinInput.tsx
import * as React from "react";
import { createPinInput } from "@mild-ui/primitives/pin-input";
import type { PinInputProps } from "../../types";
import { cn } from "../../utils";
import { inputVariants } from "../../utils/input";
import { pinInputVariants } from "../../utils/number-input";
import { useMachine } from "../../hooks/useMachine";

const DEFAULT_LENGTH = 6;
const CELL_SELECTOR = "input[data-pin-cell]";

function defaultInputLabel(index: number, length: number): string {
  return `Digit ${index + 1} of ${length}`;
}

/**
 * One-time-code field: one cell per character. Typing advances, Backspace steps back, arrow keys
 * move, and a pasted (or autofilled) code is spread over the cells. Every cell carries
 * `autocomplete="one-time-code"`. Behaviour comes from `@mild-ui/primitives/pin-input`. Name the
 * group with `aria-label` or `aria-labelledby`.
 */
const PinInput = React.forwardRef<HTMLDivElement, PinInputProps>((props, ref) => {
  const {
    length = DEFAULT_LENGTH,
    value: valueProp,
    defaultValue = "",
    onValueChange,
    onComplete,
    type = "numeric",
    mask = false,
    size = "md",
    disabled = false,
    invalid = false,
    name,
    placeholder,
    getInputLabel = defaultInputLabel,
    className,
    ...rest
  } = props;

  const isControlled = valueProp !== undefined;
  const [internal, setInternal] = React.useState(defaultValue);
  const value = isControlled ? valueProp : internal;

  const machine = useMachine(
    (element: HTMLDivElement, options) =>
      createPinInput({
        element,
        inputs: Array.from(element.querySelectorAll<HTMLInputElement>(CELL_SELECTOR)),
        ...options,
      }),
    {
      value,
      type,
      mask,
      onChange: (next: string) => {
        if (!isControlled) setInternal(next);
        onValueChange?.(next);
      },
      onComplete: (next: string) => onComplete?.(next),
    },
    (instance, options) => {
      instance.setOptions({ type: options.type, mask: options.mask });
      instance.setValue(options.value);
    },
    [length],
  );

  const composedRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      machine.ref(element);
      if (typeof ref === "function") ref(element);
      else if (ref) ref.current = element;
    },
    [machine, ref],
  );

  const characters = Array.from(value);
  return (
    <div
      ref={composedRef}
      role="group"
      className={pinInputVariants({ size, className })}
      data-disabled={disabled ? "" : undefined}
      {...rest}
    >
      {Array.from({ length }, (_, index) => (
        <input
          key={index}
          data-pin-cell=""
          type={mask ? "password" : "text"}
          inputMode={type === "numeric" ? "numeric" : "text"}
          autoComplete="one-time-code"
          pattern={type === "numeric" ? "[0-9]*" : undefined}
          aria-label={getInputLabel(index, length)}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          placeholder={placeholder}
          defaultValue={characters[index] ?? ""}
          className={cn(
            inputVariants({ size, fullWidth: false, error: invalid, isDisabled: disabled }),
            "mild-pin-input__cell",
          )}
        />
      ))}
      {name && <input type="hidden" name={name} value={value} />}
    </div>
  );
});

PinInput.displayName = "PinInput";

export { PinInput };
