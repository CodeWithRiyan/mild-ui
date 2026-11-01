import { hexToHsv, hsvToHex, type Hsv } from "@mild-ui/primitives/color";
import type { ColorPickerLabels } from "../types";

export const DEFAULT_COLOR = "#000000";

const SPECTRUM_STOPS = 6;
const HUE_STEP = 60;

/** CSS gradient across every hue, for the hue slider's track. */
export const HUE_SPECTRUM = `linear-gradient(to right, ${Array.from(
  { length: SPECTRUM_STOPS + 1 },
  (_, index) => hsvToHex({ h: index * HUE_STEP, s: 100, v: 100 }),
).join(", ")})`;

export const DEFAULT_COLOR_LABELS: ColorPickerLabels = {
  hue: "Hue",
  saturation: "Saturation",
  brightness: "Brightness",
  hex: "Hex colour",
  swatches: "Preset colours",
  dialog: "Choose a colour",
};

/**
 * HSV for a hex value, keeping `previous` while it still describes the same colour: whole-number
 * HSV drops the hue of greys, so dragging saturation to zero and back would lose it.
 */
export function resolveHsv(hex: string, previous: Hsv | null): Hsv {
  if (previous && hsvToHex(previous) === hex) return previous;
  return hexToHsv(hex) ?? previous ?? { h: 0, s: 0, v: 0 };
}
