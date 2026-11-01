/**
 * Colour maths for a picker: hex strings, RGB and HSV, all in whole numbers.
 *
 * RGB channels run 0-255; HSV hue runs 0-360 and saturation and value 0-100. Out-of-range input
 * is clamped, never thrown on. No framework, no dependencies.
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface Hsv {
  h: number;
  s: number;
  v: number;
}

const MAX_CHANNEL = 255;
const HEX_SIX = /^[0-9a-f]{6}$/i;
const HEX_THREE = /^[0-9a-f]{3}$/i;
const HUE_SEXTANT = 60;
const FULL_TURN = 360;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** Reads `#rgb` or `#rrggbb` (the `#` is optional); `null` for anything else. */
export function parseHex(text: string): Rgb | null {
  const digits = text.trim().replace(/^#/, "");
  const full = HEX_THREE.test(digits) ? [...digits].map((digit) => digit + digit).join("") : digits;
  if (!HEX_SIX.test(full)) return null;
  return {
    r: Number.parseInt(full.slice(0, 2), 16),
    g: Number.parseInt(full.slice(2, 4), 16),
    b: Number.parseInt(full.slice(4, 6), 16),
  };
}

const channelHex = (channel: number): string =>
  Math.round(clamp(channel, 0, MAX_CHANNEL))
    .toString(16)
    .padStart(2, "0");

/** `#rrggbb`, lowercase. */
export function rgbToHex({ r, g, b }: Rgb): string {
  return `#${channelHex(r)}${channelHex(g)}${channelHex(b)}`;
}

/** Lowercase `#rrggbb` for any readable hex text, or `null`. */
export function normalizeHex(text: string): string | null {
  const rgb = parseHex(text);
  return rgb ? rgbToHex(rgb) : null;
}

function hueOf(r: number, g: number, b: number, max: number, delta: number): number {
  if (delta === 0) return 0;
  let sextant: number;
  if (max === r) sextant = ((g - b) / delta + 6) % 6;
  else if (max === g) sextant = (b - r) / delta + 2;
  else sextant = (r - g) / delta + 4;
  return Math.round(sextant * HUE_SEXTANT) % FULL_TURN;
}

export function rgbToHsv({ r, g, b }: Rgb): Hsv {
  const red = clamp(r, 0, MAX_CHANNEL) / MAX_CHANNEL;
  const green = clamp(g, 0, MAX_CHANNEL) / MAX_CHANNEL;
  const blue = clamp(b, 0, MAX_CHANNEL) / MAX_CHANNEL;
  const max = Math.max(red, green, blue);
  const delta = max - Math.min(red, green, blue);
  return {
    h: hueOf(red, green, blue, max, delta),
    s: max === 0 ? 0 : Math.round((delta / max) * 100),
    v: Math.round(max * 100),
  };
}

export function hsvToRgb({ h, s, v }: Hsv): Rgb {
  const hue = ((h % FULL_TURN) + FULL_TURN) % FULL_TURN;
  const saturation = clamp(s, 0, 100) / 100;
  const value = clamp(v, 0, 100) / 100;
  const channel = (offset: number): number => {
    const k = (offset + hue / HUE_SEXTANT) % 6;
    const level = value - value * saturation * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(level * MAX_CHANNEL);
  };
  return { r: channel(5), g: channel(3), b: channel(1) };
}

export function hexToHsv(text: string): Hsv | null {
  const rgb = parseHex(text);
  return rgb ? rgbToHsv(rgb) : null;
}

export function hsvToHex(hsv: Hsv): string {
  return rgbToHex(hsvToRgb(hsv));
}
