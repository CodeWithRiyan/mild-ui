"use client";

// packages/react/src/components/Stepper/Stepper.tsx
import * as React from "react";
import { canNavigateTo, clampStep, describeStep, getStepStatus } from "@mild-ui/primitives/stepper";
import type { StepperProps, StepperStatus } from "../../types";
import { useControllableState } from "../../hooks/useControllableState";
import { renderDataState } from "../../internal/dataState";
import { stepperVariants } from "../../utils";
import { CheckIcon, XIcon } from "../icons";

const STATUS_TEXT: Record<StepperStatus, string> = {
  complete: "completed",
  current: "current",
  upcoming: "upcoming",
  error: "error",
};

const defaultStatusText = (status: StepperStatus): string => STATUS_TEXT[status];

function Indicator({ status, index }: { status: StepperStatus; index: number }) {
  return (
    <span className="mild-stepper__indicator" aria-hidden="true">
      {status === "complete" && <CheckIcon />}
      {status === "error" && <XIcon />}
      {(status === "current" || status === "upcoming") && index + 1}
    </span>
  );
}

/**
 * Progress through an ordered list of steps. The list is named by `label`, the current step is
 * marked with `aria-current="step"`, and each step names its state in text (completed, current,
 * upcoming, error) so colour is never the only signal. A polite live region announces the current
 * step when it changes. With `clickable` the reachable steps are buttons; `linear` limits them
 * to the steps already done.
 */
export const Stepper = React.forwardRef<HTMLDivElement, StepperProps>((props, ref) => {
  const {
    steps,
    step: stepProp,
    defaultStep = 0,
    onStepChange,
    orientation = "horizontal",
    size = "md",
    clickable = false,
    linear = false,
    disabled = false,
    label = "Progress",
    getStatusText = defaultStatusText,
    emptyMessage = "No steps",
    loading,
    loadingMessage,
    loadingState,
    error,
    errorMessage,
    retryLabel,
    onRetry,
    errorState,
    emptyState,
    className,
    ...rest
  } = props;
  const [stepState, setStep] = useControllableState(stepProp, defaultStep, onStepChange);
  const current = clampStep(stepState, steps.length);
  const errorSteps = steps.flatMap((item, index) => (item.error ? [index] : []));
  const disabledSteps = steps.flatMap((item, index) => (item.disabled ? [index] : []));

  const state = renderDataState({
    block: "mild-stepper",
    loading,
    loadingMessage,
    loadingState,
    error,
    errorMessage,
    retryLabel,
    onRetry,
    errorState,
    empty: steps.length === 0,
    emptyMessage,
    emptyState,
  });

  return (
    <div
      ref={ref}
      aria-busy={loading || undefined}
      className={stepperVariants({ size, orientation, className })}
      {...rest}
    >
      {state ?? (
        <>
          <ol className="mild-stepper__list" aria-label={label}>
            {steps.map((item, index) => {
              const status = getStepStatus(index, current, errorSteps);
              const reachable =
                !disabled &&
                canNavigateTo(index, current, { count: steps.length, linear, disabledSteps });
              const content = (
                <>
                  <Indicator status={status} index={index} />
                  <span className="mild-stepper__text">
                    <span className="mild-stepper__label">{item.label}</span>
                    {item.description && (
                      <span className="mild-stepper__description">{item.description}</span>
                    )}
                    <span className="mild-stepper__step-status">{getStatusText(status)}</span>
                  </span>
                </>
              );
              return (
                <li
                  key={item.id ?? index}
                  className={`mild-stepper__step mild-stepper__step--${status}`}
                  aria-current={index === current ? "step" : undefined}
                >
                  {clickable ? (
                    <button
                      type="button"
                      className="mild-stepper__trigger"
                      disabled={!reachable}
                      onClick={() => index !== current && setStep(index)}
                    >
                      {content}
                    </button>
                  ) : (
                    <div className="mild-stepper__trigger">{content}</div>
                  )}
                </li>
              );
            })}
          </ol>
          <span aria-live="polite" className="mild-stepper__status">
            {describeStep(current, steps.length, steps[current].label)}
          </span>
        </>
      )}
    </div>
  );
});
Stepper.displayName = "Stepper";
