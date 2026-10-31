/**
 * Headless number input (spinbutton) that edits a locale-formatted number.
 *
 * Follows the WAI-ARIA Authoring Practices spinbutton pattern:
 * https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/
 *
 * ArrowUp/ArrowDown change the value by `step`, PageUp/PageDown by `largeStep`, Home/End jump to
 * `min`/`max` when those are set. Typing is filtered through `isDraft`, so characters that cannot
 * be part of a number are rejected. The value is clamped and reformatted when the field is
 * committed (blur or Enter), not on every keystroke, so a half-typed "1," is never rewritten
 * under the caret.
 *
 * Primitives stay isolated from each other, so locale handling is injected: pass `format`,
 * `parse` and `isDraft` (the `@mild-ui/primitives/i18n` helpers fit).
 */

export interface NumberInputConfig {
  min?: number;
  max?: number;
  /** Arrow key increment. Defaults to `1`. */
  step: number;
  /** PageUp/PageDown increment. Defaults to ten steps. */
  largeStep?: number;
  /** Virtual keyboard hint: "decimal" (default) or "numeric" for whole numbers. */
  inputMode: "decimal" | "numeric";
  disabled: boolean;
  readOnly: boolean;
  /** Number to display text. */
  format: (value: number) => string;
  /** Display text to number, or `null` when it is not (yet) one. */
  parse: (text: string) => number | null;
  /** Whether text could still become a number as the user keeps typing. */
  isDraft: (text: string) => boolean;
}

export interface NumberInputOptions extends Partial<NumberInputConfig> {
  /** The text field. Gets `role="spinbutton"` and the `aria-value*` attributes. */
  element: HTMLInputElement;
  /** Initial value, or `null` when empty. */
  value: number | null;
  format: NumberInputConfig["format"];
  parse: NumberInputConfig["parse"];
  isDraft: NumberInputConfig["isDraft"];
  /** Called when the user changes the value (not when `setValue` is called). */
  onChange?: (value: number | null) => void;
}

export interface NumberInputInstance {
  readonly element: HTMLInputElement;
  getValue: () => number | null;
  /** Shows a value without calling `onChange`. Leaves text the user is still typing alone. */
  setValue: (value: number | null) => void;
  setOptions: (options: Partial<NumberInputConfig>) => void;
  /** Steps the value up or down like the arrow keys do, calling `onChange`. */
  stepBy: (direction: 1 | -1) => void;
  /** Removes listeners. Leaves the DOM attributes in place. */
  destroy: () => void;
}

const LARGE_STEP_MULTIPLIER = 10;

function decimalsOf(value: number): number {
  const [, fraction = ""] = String(value).split(".");
  return fraction.length;
}

/** Own properties of `source` that are not `undefined`, so an explicit `undefined` keeps defaults. */
function definedEntries<T extends object>(source: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(source).filter(([, entry]) => entry !== undefined),
  ) as Partial<T>;
}

export function createNumberInput(options: NumberInputOptions): NumberInputInstance {
  const { element, onChange, value: initialValue, ...settings } = options;
  const config: NumberInputConfig = {
    step: 1,
    inputMode: "decimal",
    disabled: false,
    readOnly: false,
    format: options.format,
    parse: options.parse,
    isDraft: options.isDraft,
  };
  Object.assign(config, definedEntries(settings));
  let value = initialValue;
  let lastGoodText = "";
  // True from the first user edit until the field is committed; it protects the typed text from
  // being rewritten by a controlled parent that re-renders mid-edit.
  let editing = false;

  function renderAria(): void {
    element.setAttribute("role", "spinbutton");
    element.setAttribute("inputmode", config.inputMode);
    setOrRemove("aria-valuemin", config.min);
    setOrRemove("aria-valuemax", config.max);
    setOrRemove("aria-valuenow", value ?? undefined);
    if (value === null) element.removeAttribute("aria-valuetext");
    else element.setAttribute("aria-valuetext", config.format(value));
  }

  function setOrRemove(name: string, attribute: number | undefined): void {
    if (attribute === undefined) element.removeAttribute(name);
    else element.setAttribute(name, String(attribute));
  }

  function renderText(): void {
    lastGoodText = value === null ? "" : config.format(value);
    element.value = lastGoodText;
  }

  function render(): void {
    renderAria();
    if (!editing) renderText();
  }

  function clamp(candidate: number): number {
    const lower = config.min ?? -Infinity;
    const upper = config.max ?? Infinity;
    return Math.min(Math.max(candidate, lower), upper);
  }

  function spin(delta: number): void {
    const base = value ?? 0;
    const precision = Math.max(decimalsOf(config.step), decimalsOf(base));
    const next = Number(clamp(base + delta).toFixed(precision));
    // A stepped value is already formatted, so there is no half-typed text to protect.
    editing = false;
    value = next;
    lastGoodText = config.format(next);
    element.value = lastGoodText;
    renderAria();
    onChange?.(next);
  }

  function keyTarget(key: string): "min" | "max" | undefined {
    if (key === "Home" && config.min !== undefined) return "min";
    if (key === "End" && config.max !== undefined) return "max";
    return undefined;
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (config.disabled || config.readOnly || event.altKey || event.ctrlKey || event.metaKey)
      return;
    const large = config.largeStep ?? config.step * LARGE_STEP_MULTIPLIER;
    const deltas: Record<string, number> = {
      ArrowUp: config.step,
      ArrowDown: -config.step,
      PageUp: large,
      PageDown: -large,
    };
    const bound = keyTarget(event.key);
    if (event.key === "Enter") {
      commit();
    } else if (deltas[event.key] !== undefined) {
      event.preventDefault();
      spin(deltas[event.key]!);
    } else if (bound) {
      event.preventDefault();
      spin((bound === "min" ? config.min! : config.max!) - (value ?? 0));
    }
  }

  function handleInput(): void {
    const text = element.value;
    if (config.readOnly || !config.isDraft(text)) {
      element.value = lastGoodText;
      return;
    }
    lastGoodText = text;
    editing = true;
    if (text === "") {
      value = null;
      renderAria();
      onChange?.(null);
      return;
    }
    const parsed = config.parse(text);
    if (parsed === null) return;
    value = parsed;
    renderAria();
    onChange?.(parsed);
  }

  function commit(): void {
    const text = element.value;
    const parsed = text === "" ? null : config.parse(text);
    // A leftover draft such as "-" falls back to the last real value.
    const next = text !== "" && parsed === null ? value : parsed === null ? null : clamp(parsed);
    const changed = next !== value;
    editing = false;
    value = next;
    render();
    if (changed) onChange?.(value);
  }

  element.addEventListener("keydown", handleKeyDown);
  element.addEventListener("input", handleInput);
  element.addEventListener("blur", commit);
  render();

  return {
    element,
    getValue: () => value,
    setValue: (next) => {
      value = next;
      render();
    },
    setOptions: (next) => {
      Object.assign(config, definedEntries(next));
      render();
    },
    stepBy: (direction) => {
      if (!config.disabled && !config.readOnly) spin(direction * config.step);
    },
    destroy: () => {
      element.removeEventListener("keydown", handleKeyDown);
      element.removeEventListener("input", handleInput);
      element.removeEventListener("blur", commit);
    },
  };
}
