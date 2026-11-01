/**
 * Headless stepper model: which step is done, which is current, and which can be reached.
 *
 * A stepper is a labelled ordered list of steps. The current one is marked with
 * `aria-current="step"`; there is no dedicated ARIA pattern, so it builds on lists and buttons:
 * https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/
 *
 * Pure functions, zero-based indexes. The frameworks keep the current step and render the list.
 */

export type StepStatus = "complete" | "current" | "upcoming" | "error";

export interface NavigationRules {
  count: number;
  /** Only completed steps and the current one can be reached. */
  linear?: boolean;
  disabledSteps?: readonly number[];
}

/** `step` as a whole number inside `0..count-1`. */
export function clampStep(step: number, count: number): number {
  if (count <= 0 || !Number.isFinite(step)) return 0;
  return Math.min(count - 1, Math.max(0, Math.floor(step)));
}

export function getStepStatus(
  index: number,
  current: number,
  errorSteps: readonly number[] = [],
): StepStatus {
  if (errorSteps.includes(index)) return "error";
  if (index < current) return "complete";
  return index === current ? "current" : "upcoming";
}

export function canNavigateTo(target: number, current: number, rules: NavigationRules): boolean {
  if (!Number.isInteger(target) || target < 0 || target >= rules.count) return false;
  if (rules.disabledSteps?.includes(target)) return false;
  return !rules.linear || target <= current;
}

/** The text a screen reader hears for a step, for the live region and the step name. */
export function describeStep(index: number, count: number, label: string): string {
  return `Step ${index + 1} of ${count}: ${label}`;
}
