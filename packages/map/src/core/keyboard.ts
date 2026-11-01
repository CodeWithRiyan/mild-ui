/** Pixels the map pans per arrow key press. */
export const KEYBOARD_PAN_STEP = 80;
/** Pixels per press while Shift is held. */
export const KEYBOARD_PAN_STEP_LARGE = 240;

export type KeyboardAction =
  { type: "pan"; dx: number; dy: number } | { type: "zoom"; direction: "in" | "out" };

const ZOOM_IN_KEYS = new Set(["+", "="]);
const ZOOM_OUT_KEYS = new Set(["-", "_"]);

/** Maps a key press to a camera action, or `null` when the key means nothing to a map. */
export function keyboardAction(key: string, shiftKey: boolean): KeyboardAction | null {
  const step = shiftKey ? KEYBOARD_PAN_STEP_LARGE : KEYBOARD_PAN_STEP;
  if (key === "ArrowLeft") return { type: "pan", dx: -step, dy: 0 };
  if (key === "ArrowRight") return { type: "pan", dx: step, dy: 0 };
  if (key === "ArrowUp") return { type: "pan", dx: 0, dy: -step };
  if (key === "ArrowDown") return { type: "pan", dx: 0, dy: step };
  if (ZOOM_IN_KEYS.has(key)) return { type: "zoom", direction: "in" };
  if (ZOOM_OUT_KEYS.has(key)) return { type: "zoom", direction: "out" };
  return null;
}
