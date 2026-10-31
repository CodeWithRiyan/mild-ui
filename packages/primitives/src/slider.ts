/**
 * Headless slider with one or more thumbs (single value or range).
 *
 * Follows the WAI-ARIA Authoring Practices slider and multi-thumb slider patterns:
 * https://www.w3.org/WAI/ARIA/apg/patterns/slider/
 * https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/
 *
 * Each thumb is a focusable `role="slider"`. Arrow keys move by `step`, PageUp/PageDown by
 * `largeStep`, Home/End jump to the bounds. A thumb never passes its neighbour, so the neighbour
 * is the thumb's `aria-valuemin`/`aria-valuemax`. Pressing or dragging on the track moves the
 * nearest thumb.
 *
 * No framework, no dependencies: it drives DOM you already rendered. Painting (thumb position,
 * filled range) is the caller's job, from the values it gets back.
 */

export type SliderOrientation = "horizontal" | "vertical";
export type SliderDirection = "ltr" | "rtl";

export interface SliderConfig {
  /** Lowest value. Defaults to `0`. */
  min: number;
  /** Highest value. Defaults to `100`. */
  max: number;
  /** Arrow key increment, and the grid values snap to. Defaults to `1`. */
  step: number;
  /** PageUp/PageDown increment. Defaults to a tenth of the range, at least one step. */
  largeStep?: number;
  orientation: SliderOrientation;
  /** Text direction; it flips the horizontal arrows and the pointer axis. */
  dir: SliderDirection;
  /** Thumbs leave the tab order and ignore input. */
  disabled: boolean;
}

export interface SliderOptions extends Partial<SliderConfig> {
  /** Track element. Pointer presses on it move the nearest thumb. */
  element: HTMLElement;
  /** One element per value, in value order. They get `role="slider"` and the `aria-value*` set. */
  thumbs: HTMLElement[];
  /** Initial values, one per thumb. */
  values: number[];
  /** Called when the user changes a value (not when `setValues` is called). */
  onChange?: (values: number[]) => void;
  /** Called when a drag or key press settles on its final values. */
  onChangeEnd?: (values: number[]) => void;
}

export interface SliderInstance {
  readonly element: HTMLElement;
  getValues: () => number[];
  /** Sets the values without calling `onChange`. */
  setValues: (values: number[]) => void;
  /** Changes range, step, orientation, direction or disabled state, re-clamping the values. */
  setOptions: (options: Partial<SliderConfig>) => void;
  /** Removes listeners. Leaves the DOM attributes in place. */
  destroy: () => void;
}

const DEFAULT_CONFIG: SliderConfig = {
  min: 0,
  max: 100,
  step: 1,
  orientation: "horizontal",
  dir: "ltr",
  disabled: false,
};
const LARGE_STEP_DIVISOR = 10;
const PRIMARY_BUTTON = 0;

function decimalsOf(value: number): number {
  const [, fraction = ""] = String(value).split(".");
  return fraction.length;
}

function clamp(value: number, lower: number, upper: number): number {
  return Math.min(Math.max(value, lower), upper);
}

export function createSlider(options: SliderOptions): SliderInstance {
  const { element, thumbs, values: initial, onChange, onChangeEnd, ...settings } = options;
  const config: SliderConfig = { ...DEFAULT_CONFIG };
  Object.assign(config, definedEntries(settings));
  let values = initial.slice();
  let activeThumb = -1;
  const doc = element.ownerDocument;

  const step = (): number => (config.step > 0 ? config.step : 1);
  const largeStep = (): number =>
    config.largeStep ?? Math.max(step(), (config.max - config.min) / LARGE_STEP_DIVISOR);

  function snap(raw: number): number {
    const precision = Math.max(decimalsOf(step()), decimalsOf(config.min));
    const snapped = config.min + Math.round((raw - config.min) / step()) * step();
    return Number(clamp(snapped, config.min, config.max).toFixed(precision));
  }

  const lowerBound = (index: number): number => (index > 0 ? values[index - 1]! : config.min);
  const upperBound = (index: number): number =>
    index < values.length - 1 ? values[index + 1]! : config.max;

  function render(): void {
    thumbs.forEach((thumb, index) => {
      thumb.setAttribute("role", "slider");
      thumb.setAttribute("tabindex", config.disabled ? "-1" : "0");
      thumb.setAttribute("aria-valuemin", String(lowerBound(index)));
      thumb.setAttribute("aria-valuemax", String(upperBound(index)));
      thumb.setAttribute("aria-valuenow", String(values[index]));
      thumb.setAttribute("aria-orientation", config.orientation);
      if (config.disabled) thumb.setAttribute("aria-disabled", "true");
      else thumb.removeAttribute("aria-disabled");
    });
  }

  function normalize(): void {
    // Clamping against the previous neighbour keeps the values ordered.
    const next: number[] = [];
    values.forEach((value, index) => {
      next[index] = clamp(snap(value), index > 0 ? next[index - 1]! : config.min, config.max);
    });
    values = next;
  }

  /** Moves a thumb and returns the resulting values. */
  function moveThumb(index: number, raw: number): number[] {
    const next = clamp(snap(raw), lowerBound(index), upperBound(index));
    if (next === values[index]) return values.slice();
    values = values.map((value, position) => (position === index ? next : value));
    render();
    const changed = values.slice();
    onChange?.(changed);
    return changed;
  }

  function valueAt(event: MouseEvent): number {
    const rect = element.getBoundingClientRect();
    const vertical = config.orientation === "vertical";
    const size = vertical ? rect.height : rect.width;
    if (!(size > 0)) return config.min;
    let ratio = vertical
      ? (rect.bottom - event.clientY) / size
      : (event.clientX - rect.left) / size;
    if (!vertical && config.dir === "rtl") ratio = 1 - ratio;
    return config.min + clamp(ratio, 0, 1) * (config.max - config.min);
  }

  function nearestThumb(raw: number): number {
    let best = 0;
    values.forEach((value, index) => {
      const distance = Math.abs(value - raw);
      const bestDistance = Math.abs(values[best]! - raw);
      // On a tie (coincident thumbs) the side the press landed on wins.
      if (distance < bestDistance || (distance === bestDistance && raw > value)) best = index;
    });
    return best;
  }

  function keyDelta(key: string): number | undefined {
    const flipped = config.orientation === "horizontal" && config.dir === "rtl";
    const forward = flipped ? "ArrowLeft" : "ArrowRight";
    const backward = flipped ? "ArrowRight" : "ArrowLeft";
    if (key === forward || key === "ArrowUp") return step();
    if (key === backward || key === "ArrowDown") return -step();
    if (key === "PageUp") return largeStep();
    if (key === "PageDown") return -largeStep();
    return undefined;
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const index = thumbs.indexOf(event.currentTarget as HTMLElement);
    if (config.disabled || index < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    const delta = keyDelta(event.key);
    let target: number;
    if (delta !== undefined) target = values[index]! + delta;
    else if (event.key === "Home") target = lowerBound(index);
    else if (event.key === "End") target = upperBound(index);
    else return;
    event.preventDefault();
    // Taken from the move, not re-read: a controlled parent may reset the values in onChange.
    const moved = moveThumb(index, target);
    onChangeEnd?.(moved);
  }

  function handleMove(event: MouseEvent): void {
    moveThumb(activeThumb, valueAt(event));
  }

  function stopDragging(): void {
    if (activeThumb < 0) return;
    activeThumb = -1;
    doc.removeEventListener("pointermove", handleMove);
    doc.removeEventListener("pointerup", handleUp);
    doc.removeEventListener("pointercancel", handleUp);
  }

  function handleUp(): void {
    stopDragging();
    onChangeEnd?.(values.slice());
  }

  function handlePointerDown(event: MouseEvent): void {
    if (config.disabled || event.button !== PRIMARY_BUTTON) return;
    const raw = valueAt(event);
    const pressed = thumbs.findIndex((thumb) => thumb.contains(event.target as Node));
    activeThumb = pressed >= 0 ? pressed : nearestThumb(raw);
    // Stops text selection while dragging; focus is moved by hand because of it.
    event.preventDefault();
    thumbs[activeThumb]?.focus();
    if (pressed < 0) moveThumb(activeThumb, raw);
    doc.addEventListener("pointermove", handleMove);
    doc.addEventListener("pointerup", handleUp);
    doc.addEventListener("pointercancel", handleUp);
  }

  thumbs.forEach((thumb) => thumb.addEventListener("keydown", handleKeyDown));
  element.addEventListener("pointerdown", handlePointerDown);
  normalize();
  render();

  return {
    element,
    getValues: () => values.slice(),
    setValues: (next) => {
      values = next.slice();
      normalize();
      render();
    },
    setOptions: (next) => {
      Object.assign(config, definedEntries(next));
      normalize();
      render();
    },
    destroy: () => {
      stopDragging();
      thumbs.forEach((thumb) => thumb.removeEventListener("keydown", handleKeyDown));
      element.removeEventListener("pointerdown", handlePointerDown);
    },
  };
}

/** Own properties of `source` that are not `undefined`, so an explicit `undefined` keeps defaults. */
function definedEntries<T extends object>(source: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(source).filter(([, entry]) => entry !== undefined),
  ) as Partial<T>;
}
