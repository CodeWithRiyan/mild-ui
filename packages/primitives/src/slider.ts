/**
 * Headless slider with one or more thumbs (a range slider is two thumbs on the same slider).
 *
 * Follows the WAI-ARIA Authoring Practices slider and multi-thumb slider patterns:
 * https://www.w3.org/WAI/ARIA/apg/patterns/slider/ and
 * https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/
 *
 *   - Every thumb is `role="slider"`, a tab stop, with `aria-valuenow`, `aria-valuetext`,
 *     `aria-valuemin`, `aria-valuemax` and `aria-orientation`. With several thumbs, a thumb's
 *     min and max are its neighbours' values: thumbs never cross.
 *   - Values are clamped to [min, max] and snapped to `step` (counted from `min`).
 *   - Keys: ArrowRight / ArrowUp add one step, ArrowLeft / ArrowDown remove one, PageUp /
 *     PageDown move `largeStep` steps (10), Home / End go to the ends (a thumb's own ends, with
 *     several thumbs).
 *   - Pointer: pressing the slider moves the nearest thumb there and drags it.
 *
 * Thumbs are the `[role="slider"]` descendants of the slider element, in order. The caller
 * renders positions (see `percentOf`) from the values `onChange` reports; `setValues` syncs
 * state the caller owns without calling back.
 */

export type SliderOrientation = "horizontal" | "vertical";

export interface SliderOptions {
  /** The slider element: it contains the track and the thumbs. */
  element: HTMLElement;
  /** One value per thumb. Default `[min]`. */
  values?: number[];
  /** Default `0`. */
  min?: number;
  /** Default `100`. */
  max?: number;
  /** Default `1`. Must be positive. */
  step?: number;
  /** Steps moved by PageUp / PageDown. Default `10`. */
  largeStep?: number;
  /** Smallest distance between two thumbs, in steps. Default `0`. */
  minStepsBetween?: number;
  /** Default `"horizontal"`. */
  orientation?: SliderOrientation;
  disabled?: boolean;
  /** Text for `aria-valuetext`. Default: the number. */
  getValueText?: (value: number, index: number) => string;
  /** Called while the values change (keys, drag). */
  onChange?: (values: number[]) => void;
  /** Called when a change is done: after a key, at the end of a drag. */
  onCommit?: (values: number[]) => void;
}

export interface SliderInstance {
  readonly element: HTMLElement;
  getValues: () => number[];
  /** Sets the values (clamped, snapped, ordered) without calling back. */
  setValues: (values: number[]) => void;
  /** Changes min, max, step, orientation, disabled or the value text (re-renders the ARIA). */
  setOptions: (
    options: Partial<
      Pick<
        SliderOptions,
        | "min"
        | "max"
        | "step"
        | "largeStep"
        | "minStepsBetween"
        | "orientation"
        | "disabled"
        | "getValueText"
      >
    >,
  ) => void;
  /** Removes listeners. Leaves the DOM attributes in place. */
  destroy: () => void;
}

// ---------------------------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------------------------

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Decimal places of a number (`0.25` -> 2), to keep step arithmetic free of float noise. */
function decimals(value: number): number {
  const text = String(value);
  const exponent = text.match(/e-(\d+)$/);
  if (exponent) return Number(exponent[1]);
  return (text.split(".")[1] ?? "").length;
}

/** `value` snapped to the nearest `min + k * step`, clamped to [min, max]. */
export function snapToStep(value: number, min: number, max: number, step: number): number {
  const snapped = Math.round((value - min) / step) * step + min;
  const places = Math.max(decimals(step), decimals(min));
  return clamp(Number(snapped.toFixed(places)), min, max);
}

/** Position of `value` between min and max, in percent (0-100). */
export function percentOf(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return ((clamp(value, min, max) - min) / (max - min)) * 100;
}

/**
 * The value at a pointer position: `ratio` is 0 at the start of the track and 1 at its end
 * (left to right, or bottom to top).
 */
export function valueAtRatio(ratio: number, min: number, max: number, step: number): number {
  return snapToStep(min + clamp(ratio, 0, 1) * (max - min), min, max, step);
}

// ---------------------------------------------------------------------------------------------
// DOM
// ---------------------------------------------------------------------------------------------

export function createSlider(options: SliderOptions): SliderInstance {
  const { element, onChange, onCommit } = options;
  let min = options.min ?? 0;
  let max = options.max ?? 100;
  let step = options.step ?? 1;
  let largeStep = options.largeStep ?? 10;
  let minStepsBetween = options.minStepsBetween ?? 0;
  let orientation: SliderOrientation = options.orientation ?? "horizontal";
  let disabled = options.disabled ?? false;
  let getValueText = options.getValueText ?? ((value: number) => String(value));
  let values = normalize(options.values ?? [min]);
  /** The thumb being dragged. */
  let dragging: number | null = null;

  const thumbs = () => Array.from(element.querySelectorAll<HTMLElement>('[role="slider"]'));
  const gap = () => minStepsBetween * step;

  /** Bounds of thumb `index`: its neighbours (plus the gap), else the slider's ends. */
  function bounds(index: number, of: number[] = values): [number, number] {
    const low = index > 0 ? of[index - 1] + gap() : min;
    const high = index < of.length - 1 ? of[index + 1] - gap() : max;
    return [low, high];
  }

  /** Clamped, snapped and ordered: each value within its neighbours. */
  function normalize(next: number[]): number[] {
    const result = next.map((value) => snapToStep(value, min, max, step));
    for (let index = 1; index < result.length; index++) {
      result[index] = Math.max(result[index], result[index - 1]);
    }
    return result;
  }

  function render(): void {
    thumbs().forEach((thumb, index) => {
      const value = values[index] ?? min;
      const [low, high] = bounds(index);
      thumb.setAttribute("role", "slider");
      thumb.setAttribute("tabindex", disabled ? "-1" : "0");
      thumb.setAttribute("aria-valuemin", String(values.length > 1 ? low : min));
      thumb.setAttribute("aria-valuemax", String(values.length > 1 ? high : max));
      thumb.setAttribute("aria-valuenow", String(value));
      thumb.setAttribute("aria-valuetext", getValueText(value, index));
      thumb.setAttribute("aria-orientation", orientation);
      if (disabled) thumb.setAttribute("aria-disabled", "true");
      else thumb.removeAttribute("aria-disabled");
    });
  }

  /** Moves thumb `index` to `value` (within its bounds); reports a change. */
  function move(index: number, value: number, commit: boolean): void {
    const [low, high] = bounds(index);
    const next = clamp(snapToStep(value, min, max, step), low, high);
    if (next !== values[index]) {
      values = values.map((current, i) => (i === index ? next : current));
      render();
      onChange?.(values);
    }
    if (commit) onCommit?.(values);
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (disabled) return;
    const index = thumbs().indexOf(event.target as HTMLElement);
    if (index === -1) return;
    const value = values[index];
    const [low, high] = bounds(index);
    let next: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        next = value + step;
        break;
      case "ArrowLeft":
      case "ArrowDown":
        next = value - step;
        break;
      case "PageUp":
        next = value + largeStep * step;
        break;
      case "PageDown":
        next = value - largeStep * step;
        break;
      case "Home":
        next = low;
        break;
      case "End":
        next = high;
        break;
      default:
        return;
    }
    event.preventDefault();
    move(index, next, true);
  }

  /** The value under the pointer. */
  function valueAt(event: PointerEvent | MouseEvent): number {
    const rect = element.getBoundingClientRect();
    const ratio =
      orientation === "vertical"
        ? (rect.bottom - event.clientY) / (rect.height || 1)
        : (event.clientX - rect.left) / (rect.width || 1);
    return valueAtRatio(ratio, min, max, step);
  }

  /** The thumb to move for a press at `value`: the nearest; between two equal ones, by side. */
  function nearest(value: number): number {
    let best = 0;
    values.forEach((current, index) => {
      const distance = Math.abs(current - value);
      const bestDistance = Math.abs(values[best] - value);
      if (distance < bestDistance || (distance === bestDistance && value > current)) best = index;
    });
    return best;
  }

  function handlePointerDown(event: PointerEvent): void {
    if (disabled || event.button !== 0) return;
    event.preventDefault();
    const value = valueAt(event);
    const pressed = (event.target as HTMLElement).closest<HTMLElement>('[role="slider"]');
    const thumb = pressed ? thumbs().indexOf(pressed) : -1;
    dragging = thumb !== -1 ? thumb : nearest(value);
    thumbs()[dragging]?.focus();
    element.setPointerCapture?.(event.pointerId);
    if (thumb === -1) move(dragging, value, false);
  }

  function handlePointerMove(event: PointerEvent): void {
    if (dragging === null) return;
    move(dragging, valueAt(event), false);
  }

  function handlePointerUp(event: PointerEvent): void {
    if (dragging === null) return;
    element.releasePointerCapture?.(event.pointerId);
    dragging = null;
    onCommit?.(values);
  }

  element.addEventListener("keydown", handleKeyDown);
  element.addEventListener("pointerdown", handlePointerDown);
  element.addEventListener("pointermove", handlePointerMove);
  element.addEventListener("pointerup", handlePointerUp);
  element.addEventListener("pointercancel", handlePointerUp);
  render();

  return {
    element,
    getValues: () => values,
    setValues: (next) => {
      values = normalize(next);
      render();
    },
    setOptions: (next) => {
      min = next.min ?? min;
      max = next.max ?? max;
      step = next.step ?? step;
      largeStep = next.largeStep ?? largeStep;
      minStepsBetween = next.minStepsBetween ?? minStepsBetween;
      orientation = next.orientation ?? orientation;
      disabled = next.disabled ?? disabled;
      getValueText = next.getValueText ?? getValueText;
      values = normalize(values);
      render();
    },
    destroy: () => {
      element.removeEventListener("keydown", handleKeyDown);
      element.removeEventListener("pointerdown", handlePointerDown);
      element.removeEventListener("pointermove", handlePointerMove);
      element.removeEventListener("pointerup", handlePointerUp);
      element.removeEventListener("pointercancel", handlePointerUp);
    },
  };
}
