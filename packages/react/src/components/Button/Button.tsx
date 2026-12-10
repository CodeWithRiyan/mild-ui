// packages/react/src/components/Button/Button.tsx
import React, { forwardRef } from "react";
import { getButtonProps, getButtonState, getButtonA11yProps } from "../../utils/button";
import { useButtonGroup } from "../ButtonGroup/ButtonGroup";
import { cn } from "../../utils/cn";
import { ButtonProps } from "./Button.types";
import { getElementRef, assignRef } from "../../utils/refs";

type AsChildProps = {
  className?: string;
  children?: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant: variantProp,
      size: sizeProp,
      colorScheme,
      fullWidth = false,
      loading = false,
      disabled: disabledProp,
      children,
      onClick,
      leftIcon,
      rightIcon,
      className,
      type = "button" as const,
      asChild = false,
      ...rest
    },
    ref,
  ) => {
    // An enclosing <ButtonGroup> supplies defaults; the button's own props still win.
    const group = useButtonGroup();
    const variant = variantProp ?? group.variant ?? "primary";
    const size = sizeProp ?? group.size ?? "md";
    const disabled = disabledProp ?? group.disabled ?? false;

    // Get computed props from core
    const buttonProps = getButtonProps({
      variant,
      size,
      colorScheme,
      fullWidth,
      loading,
      disabled,
      className,
    });

    // Get button state
    const { canClick, isLoading } = getButtonState({ loading, disabled });

    // Get accessibility props
    const a11yProps = getButtonA11yProps({ loading, disabled, type });

    // Handle click events
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (!canClick) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    };

    // Extract type from rest if it exists
    const restWithoutType = rest;

    const renderContent = (label: React.ReactNode) => (
      <>
        {leftIcon && (
          <span className="mild-button__left-icon" aria-hidden="true">
            {leftIcon}
          </span>
        )}

        {/* The label stays in the DOM while loading (the stylesheet fades it under the spinner),
            so the button keeps its accessible name; aria-busy says it is working. */}
        {isLoading && <span className="mild-button__spinner" aria-hidden="true" />}
        <span className="mild-button__content">{label}</span>

        {rightIcon && (
          <span className="mild-button__right-icon" aria-hidden="true">
            {rightIcon}
          </span>
        )}
      </>
    );

    // asChild: the single child element (a link, a router link) becomes the button. It gets the
    // button's classes, state attributes and click guard; `disabled` and `type` are button-only
    // attributes, so a disabled child is marked `aria-disabled` and taken out of the tab order.
    if (asChild && React.isValidElement<AsChildProps>(children)) {
      const child = children;
      const { disabled: _disabled, ...slotProps } = buttonProps;
      const { type: _type, ...slotA11y } = a11yProps;
      const childRef = getElementRef(child);
      return React.cloneElement(
        child,
        {
          ...slotProps,
          ...slotA11y,
          ...restWithoutType,
          ...child.props,
          className: cn(slotProps.className, child.props.className),
          onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
            child.props.onClick?.(event);
            if (!event.defaultPrevented) handleClick(event);
          },
          ref: (element: HTMLButtonElement | null) => {
            assignRef(ref, element);
            assignRef(childRef, element);
          },
        } as React.Attributes,
        renderContent(child.props.children),
      );
    }

    return (
      <button
        ref={ref}
        {...buttonProps}
        {...a11yProps}
        {...restWithoutType}
        type={type}
        onClick={handleClick}
      >
        {renderContent(children)}
      </button>
    );
  },
);

Button.displayName = "Button";
