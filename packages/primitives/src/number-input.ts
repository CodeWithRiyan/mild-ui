/**
 * Headless number input: a text field with `role="spinbutton"`.
 *
 * Follows the WAI-ARIA Authoring Practices spinbutton pattern:
 * https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/
 *
 *   - The input gets `role="spinbutton"`, `aria-valuenow`, `aria-valuetext` (the formatted
 *     value), `aria-valuemin` / `aria-valuemax` when set, `inputmode="decimal"` and
 *     `autocomplete="off"`.
 *   - ArrowUp / ArrowDown add or remove one `step`, PageUp / PageDown `largeStep` steps (10),
 *     Home / End go to `min` / `max` (when set). Optional increment and decrement buttons do the
 *     same with a click.
 *   - The text is read and written in the `locale` (`./intl`): in id-ID "1.500" is fifteen
 *     hundred and "1,5" is one and a half. It is parsed when the user commits it (Enter, blur,
 *     a step key), clamped to [min, max], and written back formatted; text that is not a number
 *     is put back to the last value. An empty field is `null`.
 *
 * No framework: the primitive owns the input's text (render it uncontrolled) and reports the
 * number through `onChange`; `setValue` syncs state the caller owns without calling back.
 */

import { formatNumber, getNumberFormat, parseNumber, type Locales } from "./intl.js";

export interface NumberInputOptions {
  /** The text input. */
  input: HTMLInputElement;
  /** A button that adds one step. Gets `aria-controls`, `tabindex="-1"` and a label. */
  increment?: HTMLElement | null;
  /** A button that removes one step. */
  decrement?: HTMLElement | null;
  /** Initial value; `null` for an empty field. */
  value?: number | null;
  min?: number;
  max?: number;
  /** Default `1`. */
  step?: number;
  /** Steps moved by PageUp / PageDown. Default `10`. */
  largeStep?: number;
  /** BCP 47 locale(s) for parsing and formatting. Default: the runtime's. */
  locale?: Locales;
  /** `Intl.NumberFormat` options for the displayed text (`style: "currency"`, digits, ...). */
  formatOptions?: Intl.NumberFormatOptions;
  disabled?: boolean;
  readOnly?: boolean;
  /** Called when the value changes (a step, a committed edit). */
  onChange?: (value: number | null) => void;
}

export interface NumberInputInstance {
  readonly input: HTMLInputElement;
  getValue: () => number | null;
  /** Sets the value (and the text, unless the user is editing it) without calling back. */
  setValue: (value: number | null) => void;
  /** Changes the bounds, step, locale, format or state. */
  setOptions: (
    options: Partial<
      Pick<
        NumberInputOptions,
        "min" | "max" | "step" | "largeStep" | "locale" | "formatOptions" | "disabled" | "readOnly"
      >
    >,
  ) => void;
  /** Parses the current text now (as on blur). */
  commit: () => void;
  /** Removes listeners. Leaves the DOM attributes in place. */
  destroy: () => void;
}

let nextId = 0;

const places = (value: number) => (String(value).split(".")[1] ?? "").length;

export function createNumberInput(options: NumberInputOptions): NumberInputInstance {
  const { input, increment = null, decrement = null, onChange } = options;
  let min = options.min;
  let max = options.max;
  let step = options.step ?? 1;
  let largeStep = options.largeStep ?? 10;
  let locale = options.locale;
  let formatOptions = options.formatOptions;
  let disabled = options.disabled ?? false;
  let readOnly = options.readOnly ?? false;
  let value: number | null = options.value ?? null;

  if (!input.id) input.id = `mild-number-input-${++nextId}`;
  input.setAttribute("role", "spinbutton");
  input.setAttribute("inputmode", "decimal");
  input.setAttribute("autocomplete", "off");

  // Without format options, every decimal the user typed is kept.
  const format = (number: number) =>
    formatNumber(number, { ...(formatOptions ?? { maximumFractionDigits: 20 }), locale });

  /**
   * The number in `text`, written the way `format` writes: the locale's separators, and the
   * currency, percent sign or unit of `formatOptions` left out (a percent is divided by 100).
   */
  function parse(text: string): number {
    let cleaned = text;
    const parts = getNumberFormat(locale, formatOptions ?? {}).formatToParts(-1234.5);
    for (const part of parts) {
      const symbol = part.value.trim();
      if (["currency", "percentSign", "unit", "literal"].includes(part.type) && symbol !== "") {
        cleaned = cleaned.split(symbol).join("");
      }
    }
    const number = parseNumber(cleaned, { locale });
    return formatOptions?.style === "percent" ? number / 100 : number;
  }

  function clampValue(number: number): number {
    let next = number;
    if (min !== undefined) next = Math.max(min, next);
    if (max !== undefined) next = Math.min(max, next);
    return next;
  }

  /** The ARIA state, the buttons and (unless told not to) the text. */
  function render(writeText = true): void {
    if (writeText) input.value = value === null ? "" : format(value);
    if (value === null) {
      input.removeAttribute("aria-valuenow");
      input.removeAttribute("aria-valuetext");
    } else {
      input.setAttribute("aria-valuenow", String(value));
      input.setAttribute("aria-valuetext", format(value));
    }
    for (const [name, bound] of [
      ["aria-valuemin", min],
      ["aria-valuemax", max],
    ] as const) {
      if (bound === undefined) input.removeAttribute(name);
      else input.setAttribute(name, String(bound));
    }
    input.disabled = disabled;
    input.readOnly = readOnly;
    const inert = disabled || readOnly;
    setButton(
      increment,
      "Increase",
      inert || (value !== null && max !== undefined && value >= max),
    );
    setButton(
      decrement,
      "Decrease",
      inert || (value !== null && min !== undefined && value <= min),
    );
  }

  function setButton(button: HTMLElement | null, label: string, off: boolean): void {
    if (!button) return;
    button.setAttribute("tabindex", "-1");
    button.setAttribute("aria-controls", input.id);
    if (!button.hasAttribute("aria-label")) button.setAttribute("aria-label", label);
    if (off) button.setAttribute("aria-disabled", "true");
    else button.removeAttribute("aria-disabled");
  }

  function change(next: number | null): void {
    const changed = next !== value;
    value = next;
    render();
    if (changed) onChange?.(value);
  }

  /** Reads the text: a number is clamped and kept, empty is `null`, anything else is undone. */
  function commit(): void {
    const text = input.value.trim();
    if (text === "") return change(null);
    const parsed = parse(text);
    if (Number.isNaN(parsed)) return render();
    change(clampValue(parsed));
  }

  /** Moves by `steps` steps from the committed text's value (or from min / 0 when empty). */
  function stepBy(steps: number): void {
    if (disabled || readOnly) return;
    commit();
    // From an empty field, the first step lands on min (up) or max (down), else on 0.
    if (value === null) return change(clampValue(steps > 0 ? (min ?? 0) : (max ?? 0)));
    const decimals = Math.max(places(step), places(value));
    change(clampValue(Number((value + steps * step).toFixed(decimals))));
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const moves: Record<string, number> = {
      ArrowUp: 1,
      ArrowDown: -1,
      PageUp: largeStep,
      PageDown: -largeStep,
    };
    if (event.key in moves) {
      event.preventDefault();
      stepBy(moves[event.key]);
    } else if (event.key === "Home" && min !== undefined && !readOnly) {
      event.preventDefault();
      change(min);
    } else if (event.key === "End" && max !== undefined && !readOnly) {
      event.preventDefault();
      change(max);
    } else if (event.key === "Enter") {
      commit();
    }
  }

  const handleBlur = () => commit();
  const handleIncrement = () => stepBy(1);
  const handleDecrement = () => stepBy(-1);

  input.addEventListener("keydown", handleKeyDown);
  input.addEventListener("blur", handleBlur);
  increment?.addEventListener("click", handleIncrement);
  decrement?.addEventListener("click", handleDecrement);
  render();

  return {
    input,
    getValue: () => value,
    setValue: (next) => {
      // While the user is editing, only an actual change of value rewrites the text.
      const editing = document.activeElement === input;
      const same = next === value;
      value = next;
      render(!(editing && same));
    },
    setOptions: (next) => {
      if ("min" in next) min = next.min;
      if ("max" in next) max = next.max;
      step = next.step ?? step;
      largeStep = next.largeStep ?? largeStep;
      if ("locale" in next) locale = next.locale;
      if ("formatOptions" in next) formatOptions = next.formatOptions;
      disabled = next.disabled ?? disabled;
      readOnly = next.readOnly ?? readOnly;
      render(document.activeElement !== input);
    },
    commit,
    destroy: () => {
      input.removeEventListener("keydown", handleKeyDown);
      input.removeEventListener("blur", handleBlur);
      increment?.removeEventListener("click", handleIncrement);
      decrement?.removeEventListener("click", handleDecrement);
    },
  };
}
