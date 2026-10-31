// packages/react/src/components/NumberInput/NumberInput.tsx
import * as React from "react";
import { formatNumber, isNumberDraft, parseNumber } from "@mild-ui/primitives/i18n";
import { createNumberInput } from "@mild-ui/primitives/number-input";
import type { NumberInputProps } from "../../types";
import { inputVariants } from "../../utils/input";
import { cn } from "../../utils";
import { numberInputVariants } from "../../utils/number-input";
import { useMachine } from "../../hooks/useMachine";
import { ArrowDownIcon, ArrowUpIcon } from "../icons";

const DEFAULT_LOCALE = "en-US";

/**
 * Locale-aware number field: a `role="spinbutton"` text input that rejects non-numeric typing,
 * steps with the arrow keys (and PageUp/PageDown, Home/End) and shows the value formatted for
 * `locale` ("1,234.5" in en-US, "1.234,5" in id-ID). Behaviour comes from
 * `@mild-ui/primitives/number-input`; formatting and parsing from `@mild-ui/primitives/i18n`.
 * The value is clamped to `min`/`max` and reformatted when the field loses focus.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/
 */
const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>((props, ref) => {
  const {
    value: valueProp,
    defaultValue = null,
    onValueChange,
    min,
    max,
    step = 1,
    largeStep,
    locale = DEFAULT_LOCALE,
    formatOptions,
    allowDecimal = true,
    size = "md",
    invalid = false,
    disabled = false,
    readOnly = false,
    showControls = true,
    incrementLabel = "Increase",
    decrementLabel = "Decrease",
    name,
    className,
    wrapperClassName,
    ...rest
  } = props;

  const isControlled = valueProp !== undefined;
  const [internal, setInternal] = React.useState<number | null>(defaultValue);
  const value = isControlled ? valueProp : internal;

  // Recreating these only when the locale or options change keeps the primitive from
  // rewriting the text the user is typing on every render.
  const optionsKey = JSON.stringify(formatOptions ?? null);
  const text = React.useMemo(
    () => ({
      format: (number: number) => formatNumber(number, locale, formatOptions),
      parse: (typed: string) => parseNumber(typed, locale),
      isDraft: (typed: string) =>
        isNumberDraft(typed, locale, { allowDecimal, allowNegative: min === undefined || min < 0 }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- formatOptions is tracked by value in optionsKey
    [locale, optionsKey, allowDecimal, min],
  );

  const settings = {
    min,
    max,
    step,
    largeStep,
    disabled,
    readOnly,
    inputMode: allowDecimal ? ("decimal" as const) : ("numeric" as const),
    ...text,
  };

  const machine = useMachine(
    (element: HTMLInputElement, options) => createNumberInput({ element, ...options }),
    {
      value,
      ...settings,
      onChange: (next: number | null) => {
        if (!isControlled) setInternal(next);
        onValueChange?.(next);
      },
    },
    (instance, options) => {
      const { value: nextValue, onChange: _onChange, ...nextSettings } = options;
      instance.setOptions(nextSettings);
      instance.setValue(nextValue);
    },
  );

  const composedRef = React.useCallback(
    (element: HTMLInputElement | null) => {
      machine.ref(element);
      if (typeof ref === "function") ref(element);
      else if (ref) ref.current = element;
    },
    [machine, ref],
  );

  const stepper = (direction: 1 | -1, label: string, atLimit: boolean): React.ReactNode => (
    <button
      type="button"
      tabIndex={-1}
      className="mild-number-input__button"
      aria-label={label}
      disabled={disabled || readOnly || atLimit}
      // Keeps focus (and the caret) in the field when the button is pressed.
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => machine.instance.current?.stepBy(direction)}
    >
      {direction === 1 ? <ArrowUpIcon /> : <ArrowDownIcon />}
    </button>
  );

  return (
    <div className={numberInputVariants({ showControls, className: wrapperClassName })}>
      <input
        ref={composedRef}
        type="text"
        role="spinbutton"
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value ?? undefined}
        defaultValue={value === null ? "" : text.format(value)}
        className={cn(
          inputVariants({ size, error: invalid, isDisabled: disabled, isReadOnly: readOnly }),
          "mild-number-input__field",
          className,
        )}
        {...rest}
      />
      {showControls && (
        <div className="mild-number-input__controls">
          {stepper(1, incrementLabel, max !== undefined && (value ?? 0) >= max)}
          {stepper(-1, decrementLabel, min !== undefined && (value ?? 0) <= min)}
        </div>
      )}
      {name && <input type="hidden" name={name} value={value ?? ""} />}
    </div>
  );
});

NumberInput.displayName = "NumberInput";

export { NumberInput };
