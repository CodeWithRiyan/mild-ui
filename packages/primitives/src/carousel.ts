/**
 * Headless carousel model: slide stepping, autoplay rules and indicator keys.
 *
 * Follows the carousel pattern, including the rotation controls it requires: a pause button, and
 * rotation that stops on hover, on keyboard focus and when the person asks for less motion:
 * https://www.w3.org/WAI/ARIA/apg/patterns/carousel/
 *
 * Pure functions, zero-based indexes. The frameworks keep the index and the timer.
 */

/** Time a slide stays before autoplay moves on, in milliseconds. */
export const DEFAULT_INTERVAL = 5000;

/** `index` as a whole number inside `0..count-1`. */
export function clampIndex(index: number, count: number): number {
  if (count <= 0 || !Number.isFinite(index)) return 0;
  return Math.min(count - 1, Math.max(0, Math.floor(index)));
}

export function nextIndex(index: number, count: number, loop: boolean): number {
  if (count <= 0) return 0;
  if (index + 1 < count) return index + 1;
  return loop ? 0 : count - 1;
}

export function previousIndex(index: number, count: number, loop: boolean): number {
  if (count <= 0) return 0;
  if (index > 0) return index - 1;
  return loop ? count - 1 : 0;
}

export interface AutoplayState {
  autoplay: boolean;
  count: number;
  /** The pause button is on. */
  paused?: boolean;
  hovered?: boolean;
  /** Keyboard focus is inside the carousel. */
  focused?: boolean;
  reducedMotion?: boolean;
}

export function shouldAutoplay(state: AutoplayState): boolean {
  if (!state.autoplay || state.count < 2) return false;
  return !(state.paused || state.hovered || state.focused || state.reducedMotion);
}

/** True when the person asked the system for less motion. False where it cannot be asked. */
export function prefersReducedMotion(): boolean {
  if (typeof globalThis.matchMedia !== "function") return false;
  return globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The indicator an Arrow, Home or End key moves to (the tabs pattern), or null for other keys. */
export function indicatorTarget(
  key: string,
  index: number,
  count: number,
  rtl = false,
): number | null {
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  const forward = rtl ? "ArrowLeft" : "ArrowRight";
  const backward = rtl ? "ArrowRight" : "ArrowLeft";
  if (key === forward) return nextIndex(index, count, true);
  if (key === backward) return previousIndex(index, count, true);
  return null;
}

/** Name of a slide: its position, such as "2 of 5". */
export function describeSlide(index: number, count: number): string {
  return `${index + 1} of ${count}`;
}
