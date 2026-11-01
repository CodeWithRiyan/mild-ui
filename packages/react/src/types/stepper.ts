// Stepper component types
import type * as React from "react";
import type { DataStateProps } from "./data-state";

/** Where a step stands relative to the current one. */
export type StepperStatus = "complete" | "current" | "upcoming" | "error";

export interface StepperStep {
  /** Stable key. Default: the position. */
  id?: string;
  label: string;
  /** Secondary line under the label. */
  description?: string;
  /** Marks the step as failed; the state shows next to the label and in the status word. */
  error?: boolean;
  /** Blocks navigation to this step when `clickable`. */
  disabled?: boolean;
}

export interface StepperProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onChange">, DataStateProps {
  steps: StepperStep[];
  /** Controlled current step, starting at 0. */
  step?: number;
  /** Initial step when uncontrolled. Default `0`. */
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  /** Default `"horizontal"`. */
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md" | "lg";
  /** Makes each reachable step a button. Default `false`: the steps are plain, read-only text. */
  clickable?: boolean;
  /** With `clickable`, only completed steps and the current one can be reached. */
  linear?: boolean;
  /** Blocks every step button. */
  disabled?: boolean;
  /** Accessible name of the list. Default `"Progress"`. */
  label?: string;
  /** The status word read after each step name. Default: completed, current, upcoming, error. */
  getStatusText?: (status: StepperStatus) => string;
  /** Default `"No steps"`. */
  emptyMessage?: string;
}
