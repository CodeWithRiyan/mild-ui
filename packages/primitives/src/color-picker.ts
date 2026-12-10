/**
 * Colour picking: conversions between hex, RGB and HSV, and the two-dimensional slider of a
 * colour picker (saturation across, value, i.e. brightness, up).
 *
 * `createColorArea` drives one element as a 2D slider. There is no WAI-ARIA pattern for two
 * dimensions; like the common practice it is a `role="slider"` (`aria-roledescription="2D
 * slider"`) whose `aria-valuetext` says both values ("Saturation 40%, Brightness 80%") and whose
 * `aria-valuenow` is the saturation:
 *
 *   - ArrowLeft / ArrowRight change the saturation by 1 (Shift: 10), ArrowUp / ArrowDown the
 *     brightness by 1 (Shift: 10); PageUp / PageDown the brightness by 10; Home / End set the
 *     saturation to 0 / 100.
 *   - Pressing the area picks the point under the pointer; dragging follows it.
 *
 * The hue is a plain slider (`./slider`, 0-360) and the hex a text field: the caller composes
 * them. The caller renders the thumb from the value it gets through `onChange`.
 */

export interface RGB {
  r: number;
  g: number;
  b: number;
}

/** Hue 0-360, saturation and value 0-100. */
export interface HSV {
  h: number;
  s: number;
  v: number;
}

/** "#3366cc", "3366CC", "#36c" -> RGB, or `null` when it is not a hex colour. */
export function parseHex(text: string): RGB | null {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim());
  if (!match) return null;
  const digits =
    match[1].length === 3 ? [...match[1]].map((digit) => digit + digit).join("") : match[1];
  const channel = (index: number) => Number.parseInt(digits.slice(index, index + 2), 16);
  return { r: channel(0), g: channel(2), b: channel(4) };
}

/** RGB -> "#3366cc" (lower case, six digits). */
export function toHex({ r, g, b }: RGB): string {
  const channel = (value: number) =>
    Math.round(Math.min(255, Math.max(0, value)))
      .toString(16)
      .padStart(2, "0");
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

export function rgbToHsv({ r, g, b }: RGB): HSV {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const delta = max - Math.min(red, green, blue);
  let h = 0;
  if (delta !== 0) {
    if (max === red) h = ((green - blue) / delta) % 6;
    else if (max === green) h = (blue - red) / delta + 2;
    else h = (red - green) / delta + 4;
  }
  return {
    h: (h * 60 + 360) % 360,
    s: max === 0 ? 0 : (delta / max) * 100,
    v: max * 100,
  };
}

export function hsvToRgb({ h, s, v }: HSV): RGB {
  const saturation = s / 100;
  const value = v / 100;
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return value - value * saturation * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return { r: f(5) * 255, g: f(3) * 255, b: f(1) * 255 };
}

export const hexToHsv = (hex: string): HSV | null => {
  const rgb = parseHex(hex);
  return rgb ? rgbToHsv(rgb) : null;
};

export const hsvToHex = (hsv: HSV): string => toHex(hsvToRgb(hsv));

export interface ColorAreaValue {
  /** Saturation, 0-100. */
  s: number;
  /** Value (brightness), 0-100. */
  v: number;
}

export interface ColorAreaOptions {
  element: HTMLElement;
  value?: ColorAreaValue;
  disabled?: boolean;
  /** The area's name. Default `"Saturation and brightness"`. */
  label?: string;
  onChange?: (value: ColorAreaValue) => void;
}

export interface ColorAreaInstance {
  readonly element: HTMLElement;
  getValue: () => ColorAreaValue;
  setValue: (value: ColorAreaValue) => void;
  setDisabled: (disabled: boolean) => void;
  destroy: () => void;
}

const clamp = (value: number) => Math.min(100, Math.max(0, value));

/** "Saturation 40%, Brightness 80%" */
export const colorAreaText = ({ s, v }: ColorAreaValue) =>
  `Saturation ${Math.round(s)}%, Brightness ${Math.round(v)}%`;

export function createColorArea(options: ColorAreaOptions): ColorAreaInstance {
  const { element, onChange } = options;
  let value: ColorAreaValue = options.value ?? { s: 0, v: 100 };
  let disabled = options.disabled ?? false;
  let dragging: number | null = null;

  function render(): void {
    element.setAttribute("role", "slider");
    element.setAttribute("aria-roledescription", "2D slider");
    element.setAttribute("aria-label", options.label ?? "Saturation and brightness");
    element.setAttribute("aria-valuemin", "0");
    element.setAttribute("aria-valuemax", "100");
    element.setAttribute("aria-valuenow", String(Math.round(value.s)));
    element.setAttribute("aria-valuetext", colorAreaText(value));
    element.setAttribute("tabindex", disabled ? "-1" : "0");
    if (disabled) element.setAttribute("aria-disabled", "true");
    else element.removeAttribute("aria-disabled");
  }

  function set(next: ColorAreaValue): void {
    const settled = { s: clamp(next.s), v: clamp(next.v) };
    if (settled.s === value.s && settled.v === value.v) return;
    value = settled;
    render();
    onChange?.(value);
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (disabled) return;
    const step = event.shiftKey ? 10 : 1;
    const { s, v } = value;
    const moves: Record<string, ColorAreaValue> = {
      ArrowLeft: { s: s - step, v },
      ArrowRight: { s: s + step, v },
      ArrowUp: { s, v: v + step },
      ArrowDown: { s, v: v - step },
      PageUp: { s, v: v + 10 },
      PageDown: { s, v: v - 10 },
      Home: { s: 0, v },
      End: { s: 100, v },
    };
    const next = moves[event.key];
    if (!next) return;
    event.preventDefault();
    set(next);
  }

  function pointAt(event: PointerEvent): void {
    const box = element.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return;
    set({
      s: ((event.clientX - box.left) / box.width) * 100,
      v: 100 - ((event.clientY - box.top) / box.height) * 100,
    });
  }

  function handlePointerDown(event: PointerEvent): void {
    if (disabled || event.button !== 0) return;
    event.preventDefault();
    element.focus();
    dragging = event.pointerId;
    element.setPointerCapture?.(event.pointerId);
    pointAt(event);
  }

  function handlePointerMove(event: PointerEvent): void {
    if (dragging === event.pointerId) pointAt(event);
  }

  function handlePointerUp(event: PointerEvent): void {
    if (dragging !== event.pointerId) return;
    dragging = null;
    element.releasePointerCapture?.(event.pointerId);
  }

  element.addEventListener("keydown", handleKeyDown);
  element.addEventListener("pointerdown", handlePointerDown);
  element.addEventListener("pointermove", handlePointerMove);
  element.addEventListener("pointerup", handlePointerUp);
  element.addEventListener("pointercancel", handlePointerUp);
  render();

  return {
    element,
    getValue: () => value,
    setValue: (next) => {
      value = { s: clamp(next.s), v: clamp(next.v) };
      render();
    },
    setDisabled: (next) => {
      disabled = next;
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
