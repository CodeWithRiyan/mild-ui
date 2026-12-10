"use client";

// packages/react/src/components/CopyButton/CopyButton.tsx
//
// A button that copies text. Copying (navigator.clipboard.writeText, and a clear error when the
// clipboard is missing or blocked) comes from `@mild-ui/primitives/clipboard`; this file renders
// the button and the polite live region that says "Copied", or what went wrong.
import * as React from "react";
import {
  createCopyButton,
  type ClipboardError,
  type CopyStatus,
} from "@mild-ui/primitives/clipboard";
import type { CopyButtonCoreProps } from "../../types";
import { cn } from "../../utils";
import { useMachine } from "../../hooks/useMachine";
import { assignRef } from "../../utils/refs";
import { CheckIcon, CopyIcon } from "../icons";

export interface CopyButtonProps
  extends
    CopyButtonCoreProps,
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "onCopy" | "onError"> {
  /** Class names for the inner parts. */
  ui?: { root?: string; status?: string };
}

/**
 * Copies `value` to the clipboard when pressed. A polite live region (`role="status"`) then
 * says "Copied" for `resetAfter` ms; if the clipboard is not available (an http page) or the
 * browser blocks it, it says so and how to copy by hand, and stays until the next try. Other
 * props go to the button.
 */
export const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  (
    {
      value,
      label = "Copy",
      copiedLabel = "Copied",
      resetAfter = 2000,
      onCopy,
      onError,
      size = "md",
      className,
      ui,
      children,
      ...rest
    },
    ref,
  ) => {
    const [status, setStatus] = React.useState<CopyStatus>("idle");
    const [error, setError] = React.useState<ClipboardError | null>(null);

    const machine = useMachine(
      (button: HTMLButtonElement, options) => createCopyButton({ button, ...options }),
      {
        getText: () => value,
        resetAfter,
        onStatusChange: (next: CopyStatus, failure: ClipboardError | null) => {
          setStatus(next);
          setError(failure);
          if (next === "copied") onCopy?.(value);
          if (next === "error" && failure) onError?.(failure);
        },
      },
      undefined,
      [resetAfter],
    );

    const composedRef = React.useCallback(
      (element: HTMLButtonElement | null) => {
        machine.ref(element);
        assignRef(ref, element);
      },
      [machine, ref],
    );

    return (
      <span className={cn("mild-copy-button", `mild-copy-button--${size}`, ui?.root)}>
        <button
          ref={composedRef}
          type="button"
          data-state={status}
          className={cn("mild-copy-button__button", className)}
          {...rest}
        >
          {status === "copied" ? <CheckIcon /> : <CopyIcon />}
          <span className="mild-copy-button__label">{children ?? label}</span>
        </button>
        <span
          role="status"
          aria-live="polite"
          data-state={status}
          className={cn("mild-copy-button__status", ui?.status)}
        >
          {status === "copied" ? copiedLabel : status === "error" ? error?.message : ""}
        </span>
      </span>
    );
  },
);
CopyButton.displayName = "CopyButton";
