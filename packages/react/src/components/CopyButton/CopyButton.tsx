"use client";

// packages/react/src/components/CopyButton/CopyButton.tsx
//
// A button that copies a string. Copying and the timed confirmation come from
// `@mild-ui/primitives/copy`; this file renders a Button (or IconButton) and announces the result.
import * as React from "react";
import type { CopyButtonCoreProps } from "../../types";
import { cn } from "../../utils";
import { useCopier } from "../../hooks/useCopier";
import { Button, type ButtonProps } from "../Button";
import { IconButton } from "../IconButton";
import { CheckIcon, CopyIcon, XIcon } from "../icons";

export interface CopyButtonProps
  extends
    CopyButtonCoreProps,
    Omit<
      ButtonProps,
      "value" | "variant" | "size" | "disabled" | "leftIcon" | "rightIcon" | "asChild"
    > {
  /** Visible text. Without it the button shows only the icon and `label` is its name. */
  children?: React.ReactNode;
}

/**
 * Copies `value` to the clipboard on click. The icon turns into a check mark for `resetDelay` ms
 * and a polite live region announces `copiedLabel`; if the browser refuses, `onCopyError` runs and
 * `errorLabel` is announced instead. With `children` it is a text button, without it an icon button
 * named by `label`.
 */
export const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  (
    {
      value,
      label = "Copy",
      copiedLabel = "Copied",
      errorLabel = "Copy failed",
      resetDelay,
      onCopied,
      onCopyError,
      variant = "outline",
      size = "md",
      disabled,
      children,
      className,
      onClick,
      ...rest
    },
    ref,
  ) => {
    const { status, copy } = useCopier({ resetDelay, onCopy: onCopied, onError: onCopyError });
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>): void => {
      onClick?.(event);
      if (!event.defaultPrevented) void copy(value);
    };
    const icon =
      status === "copied" ? <CheckIcon /> : status === "error" ? <XIcon /> : <CopyIcon />;
    const announcement = status === "copied" ? copiedLabel : status === "error" ? errorLabel : "";
    const shared = {
      ref,
      variant,
      disabled,
      "data-status": status,
      className: cn("mild-copy-button", `mild-copy-button--${status}`, className),
      onClick: handleClick,
      ...rest,
    };
    const visibleText = announcement || children;

    return (
      <>
        {children === undefined ? (
          <IconButton {...shared} size={size} label={label} icon={icon} />
        ) : (
          <Button {...shared} size={size} leftIcon={icon}>
            {visibleText}
          </Button>
        )}
        <span role="status" aria-live="polite" className="mild-copy-button__status">
          {announcement}
        </span>
      </>
    );
  },
);
CopyButton.displayName = "CopyButton";
